import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, ShieldAlert, X } from 'lucide-react';
import { formatInrFromPaise, refreshAvailability, useAvailability } from '../hooks/useAvailability';

export interface RegistrationOption {
  code: string;
  title: string;
  meta: string;
}

interface RegistrationDrawerProps {
  open: boolean;
  onClose: () => void;
  world: 'arena' | 'atlas';
  options: RegistrationOption[];
  initialCode?: string;
}

interface ConfirmedReceipt {
  orderId: string;
  paymentId: string;
  amountPaise: number;
  trackCodes: string[];
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedResponse {
  error?: {
    code?: string;
    description?: string;
    source?: string;
    reason?: string;
    metadata?: {
      order_id?: string;
      payment_id?: string;
    };
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: 'payment.failed', cb: (resp: RazorpayFailedResponse) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return razorpayScriptPromise;
}

async function logPaymentFailure(payload: {
  orderId: string;
  status: 'failed' | 'cancelled';
  paymentId?: string;
  failureCode?: string;
  failureDescription?: string;
  failureReason?: string;
  failureSource?: string;
}) {
  try {
    await fetch('/api/razorpay/record-failure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking audit best effort
  }
}

export function RegistrationDrawer({
  open,
  onClose,
  world,
  options,
  initialCode,
}: RegistrationDrawerProps) {
  const { configured, razorpayReady, byCode } = useAvailability();

  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    initialCode ? [initialCode] : options[0] ? [options[0].code] : []
  );
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [cohort, setCohort] = useState('UG MBBS');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  // Sync open state, refresh latest seat counts, and exclude full tracks cleanly
  useEffect(() => {
    if (!open) return;
    setErrorBanner(null);
    setReceipt(null);
    void refreshAvailability(true).then((snap) => {
      setSelectedCodes((prev) => {
        const candidate = initialCode
          ? prev.includes(initialCode)
            ? prev
            : [initialCode, ...prev]
          : prev;
        const availableOnly = candidate.filter((code) => !snap.byCode[code]?.is_full);
        if (initialCode && snap.byCode[initialCode]?.is_full) {
          setErrorBanner(
            `${initialCode} is filled (all ${snap.byCode[initialCode].seat_cap} seats claimed). Choose another available track below.`
          );
        }
        if (availableOnly.length > 0) return availableOnly;
        const fallback = options.find((o) => !snap.byCode[o.code]?.is_full);
        return fallback ? [fallback.code] : [];
      });
    });
  }, [open, initialCode, options]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      prevFocusedRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.dispatchEvent(new CustomEvent('trinity:overlay-lock', { detail: { locked: true } }));
      window.setTimeout(() => closeBtnRef.current?.focus(), 0);

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !submitting) {
          onClose();
          return;
        }
        if (e.key === 'Tab' && drawerRef.current) {
          const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };

      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = prevOverflow;
        window.dispatchEvent(new CustomEvent('trinity:overlay-lock', { detail: { locked: false } }));
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      prevFocusedRef.current?.focus?.();
    }
    return undefined;
  }, [open, onClose, submitting]);

  const totalPaise = useMemo(() => {
    return selectedCodes.reduce((sum, code) => {
      const info = byCode[code];
      return sum + (info ? info.price_paise : 15000);
    }, 0);
  }, [selectedCodes, byCode]);

  const allOptionsFull = useMemo(
    () => options.length > 0 && options.every((opt) => byCode[opt.code]?.is_full),
    [options, byCode]
  );

  if (!open) return null;

  const toggleCode = (code: string) => {
    if (byCode[code]?.is_full) return;
    setErrorBanner(null);
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!fullName.trim() || !college.trim() || !email.trim() || !phone.trim()) {
      setErrorBanner('Please complete all delegate fields before proceeding to payment.');
      return;
    }

    const activeCodes = selectedCodes.filter((c) => !byCode[c]?.is_full);
    if (activeCodes.length === 0) {
      setErrorBanner('Please select at least one available event or workshop.');
      return;
    }

    setSubmitting(true);

    try {
      const createResp = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          college: college.trim(),
          cohort,
          email: email.trim(),
          phone: phone.trim(),
          trackCodes: activeCodes,
        }),
      });

      const createData = await createResp.json().catch(() => ({}));

      if (!createResp.ok || !createData?.ok) {
        if (createResp.status === 409 || createData?.code === 'EVENT_FILLED') {
          await refreshAvailability(true);
          const fullSet = new Set<string>(createData.fullCodes || []);
          setSelectedCodes((prev) => prev.filter((c) => !fullSet.has(c)));
        }
        setErrorBanner(
          createData?.error || 'Could not initialize payment order. Please try again.'
        );
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        await logPaymentFailure({
          orderId: createData.orderId,
          status: 'failed',
          failureCode: 'SCRIPT_LOAD_FAILED',
          failureDescription: 'Razorpay Checkout SDK could not be loaded in browser.',
          failureSource: 'client',
        });
        setErrorBanner('Unable to load Razorpay Checkout. Check your internet connection and retry.');
        setSubmitting(false);
        return;
      }

      let settled = false;

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'TRINITY 2027 · LTMMC Sion',
        description: `Registration (${activeCodes.join(', ')})`,
        order_id: createData.orderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        notes: {
          college: college.trim(),
          cohort,
          tracks: activeCodes.join(', '),
        },
        theme: {
          color: world === 'arena' ? '#233FE8' : '#173C36',
        },
        modal: {
          ondismiss: () => {
            if (settled) return;
            settled = true;
            void logPaymentFailure({
              orderId: createData.orderId,
              status: 'cancelled',
              failureCode: 'CHECKOUT_DISMISSED',
              failureDescription: 'Delegate closed Razorpay modal before completing payment.',
              failureSource: 'checkout_modal',
            });
            setErrorBanner(
              'Payment window closed before completion. No seat was reserved — retry anytime.'
            );
            setSubmitting(false);
          },
        },
        handler: async (response: RazorpayHandlerResponse) => {
          settled = true;
          try {
            const verifyResp = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyResp.json().catch(() => ({}));

            if (!verifyResp.ok || !verifyData?.ok) {
              setErrorBanner(
                verifyData?.error ||
                  'Payment signature verification failed. Please contact TRINITY desk with your Payment ID.'
              );
              await refreshAvailability(true);
              setSubmitting(false);
              return;
            }

            await refreshAvailability(true);
            setReceipt({
              orderId: verifyData.orderId,
              paymentId: verifyData.paymentId,
              amountPaise: Number(verifyData.amountPaise ?? createData.amount),
              trackCodes: Array.isArray(verifyData.trackCodes) ? verifyData.trackCodes : activeCodes,
            });
          } catch {
            setErrorBanner(
              'Payment may have processed, but confirmation timed out. Webhook verification will update shortly.'
            );
          } finally {
            setSubmitting(false);
          }
        },
      });

      rzp.on('payment.failed', (failedResp: RazorpayFailedResponse) => {
        if (settled) return;
        settled = true;
        const err = failedResp?.error || {};
        void logPaymentFailure({
          orderId: err.metadata?.order_id || createData.orderId,
          status: 'failed',
          paymentId: err.metadata?.payment_id,
          failureCode: err.code || 'PAYMENT_FAILED',
          failureDescription: err.description || 'Payment failed inside Razorpay.',
          failureReason: err.reason,
          failureSource: err.source || 'razorpay_sdk',
        });
        setErrorBanner(
          err.description
            ? `Payment failed: ${err.description}. Your failed attempt was logged — no seat was booked.`
            : 'Payment unsuccessful. No seat was booked — you can retry with another method.'
        );
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setErrorBanner('Network error communicating with registration backend.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`reg-backdrop reg-backdrop--${world}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <aside ref={drawerRef} className={`reg-drawer reg-drawer--${world}`}>
        <div className="reg-drawer__header">
          <div>
            <div className="reg-drawer__badge">
              {configured && razorpayReady ? 'LIVE RAZORPAY CHECKOUT' : 'CHECKOUT SETUP READY'}
            </div>
            <h2 id="reg-drawer-title" className="reg-drawer__title">
              Delegate Registration
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="reg-drawer__close"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close registration drawer"
          >
            <X size={18} />
          </button>
        </div>

        {!configured || !razorpayReady ? (
          <div className="reg-drawer__notice">
            <ShieldAlert size={16} />
            <span>
              Per-event tables, seat caps (100/track), and Razorpay checkout APIs are wired. Add Supabase &amp; Razorpay API keys in Vercel to process live ₹150 payments.
            </span>
          </div>
        ) : null}

        {errorBanner && (
          <div className="reg-status-alert" role="alert">
            <AlertTriangle size={16} />
            <span>{errorBanner}</span>
          </div>
        )}

        {receipt ? (
          <div className="reg-drawer__preview-done">
            <CheckCircle2 size={28} />
            <h3>Registration Confirmed</h3>
            <p>
              <strong>{fullName}</strong> ({cohort} · {college}) is officially registered for{' '}
              <strong>{receipt.trackCodes.join(', ')}</strong>.
            </p>
            <dl className="reg-receipt-meta">
              <div>
                <dt>Amount Paid</dt>
                <dd>{formatInrFromPaise(receipt.amountPaise)}</dd>
              </div>
              <div>
                <dt>Payment ID</dt>
                <dd>{receipt.paymentId}</dd>
              </div>
              <div>
                <dt>Order ID</dt>
                <dd>{receipt.orderId}</dd>
              </div>
            </dl>
            <p className="reg-drawer__subnote">
              Your confirmed entry has been saved to each selected event/workshop database table for <strong>{email}</strong>.
            </p>
            <button
              type="button"
              className="reg-drawer__submit"
              onClick={() => {
                setReceipt(null);
                onClose();
              }}
            >
              Done
            </button>
          </div>
        ) : (
          <form className="reg-drawer__form" onSubmit={handleCheckout}>
            <div className="reg-field">
              <label className="reg-label">
                Select Tracks ({selectedCodes.length} chosen · Tap to toggle)
              </label>
              <div className="reg-chips">
                {options.map((opt) => {
                  const info = byCode[opt.code];
                  const isFull = Boolean(info?.is_full);
                  const active = selectedCodes.includes(opt.code) && !isFull;
                  const priceLabel = formatInrFromPaise(info?.price_paise ?? 15000);
                  const seatLabel = isFull
                    ? 'FILLED'
                    : `${info?.remaining_seats ?? 100}/${info?.seat_cap ?? 100} left`;

                  return (
                    <button
                      key={opt.code}
                      type="button"
                      disabled={isFull}
                      aria-disabled={isFull}
                      className={`reg-chip ${active ? 'reg-chip--active' : ''} ${
                        isFull ? 'reg-chip--full' : ''
                      }`}
                      onClick={() => toggleCode(opt.code)}
                    >
                      <span className="reg-chip__head">
                        <strong>{opt.code}</strong>
                        <span>{priceLabel}</span>
                      </span>
                      <span className="reg-chip__title">{opt.title}</span>
                      <span className="reg-chip__seats">{seatLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="reg-field">
              <label htmlFor="reg-name" className="reg-label">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. / Student Full Name"
                className="reg-input"
              />
            </div>

            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-college" className="reg-label">
                  Medical College / Institution
                </label>
                <input
                  id="reg-college"
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. LTMMC, Sion"
                  className="reg-input"
                />
              </div>

              <div className="reg-field">
                <label htmlFor="reg-cohort" className="reg-label">
                  Category / Batch
                </label>
                <select
                  id="reg-cohort"
                  value={cohort}
                  onChange={(e) => setCohort(e.target.value)}
                  className="reg-input"
                >
                  <option value="UG MBBS">UG MBBS (2022–2026)</option>
                  <option value="Intern (2021 Batch)">Intern (2021 Batch)</option>
                  <option value="Post-Intern">Post-Intern</option>
                  <option value="PG Resident">PG Resident</option>
                </select>
              </div>
            </div>

            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-email" className="reg-label">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="delegate@college.edu"
                  className="reg-input"
                />
              </div>

              <div className="reg-field">
                <label htmlFor="reg-phone" className="reg-label">
                  Mobile (WhatsApp)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="reg-input"
                />
              </div>
            </div>

            <div className="reg-drawer__footer">
              <div className="reg-fee-placeholder">
                <span>Total Registration Fee ({selectedCodes.length} track{selectedCodes.length === 1 ? '' : 's'})</span>
                <strong>{formatInrFromPaise(totalPaise)}</strong>
              </div>
              <button
                type="submit"
                className="reg-drawer__submit"
                disabled={submitting || allOptionsFull || selectedCodes.length === 0}
              >
                <CreditCard size={16} aria-hidden="true" />
                <span>
                  {allOptionsFull
                    ? 'All Events Filled'
                    : submitting
                      ? 'Preparing Razorpay...'
                      : `Pay ${formatInrFromPaise(totalPaise)} via Razorpay`}
                </span>
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
