import { useEffect, useRef, useState } from 'react';
import { X, CheckCircle2, ShieldAlert } from 'lucide-react';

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

/**
 * Preview-Mode Registration Drawer compatible with future Razorpay,
 * seat capacity checks, variable fee tiers, multi-selection & email confirmation.
 * Does NOT fabricate prices, seat numbers, or fake confirmation passes.
 */
export function RegistrationDrawer({
  open,
  onClose,
  world,
  options,
  initialCode,
}: RegistrationDrawerProps) {
  const [selectedCodes, setSelectedCodes] = useState<string[]>(() =>
    initialCode ? [initialCode] : options[0] ? [options[0].code] : []
  );
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [cohort, setCohort] = useState('UG MBBS');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submittedPreview, setSubmittedPreview] = useState(false);

  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && initialCode) {
      setSelectedCodes((prev) => (prev.includes(initialCode) ? prev : [initialCode, ...prev]));
    }
    if (open) {
      setSubmittedPreview(false);
    }
  }, [open, initialCode]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      prevFocusedRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      window.dispatchEvent(new CustomEvent('trinity:overlay-lock', { detail: { locked: true } }));
      window.setTimeout(() => closeBtnRef.current?.focus(), 0);

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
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
  }, [open, onClose]);

  if (!open) return null;

  const toggleCode = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !college.trim() || !email.trim() || selectedCodes.length === 0) return;
    setSubmittedPreview(true);
  };

  return (
    <div
      className={`reg-backdrop reg-backdrop--${world}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside ref={drawerRef} className={`reg-drawer reg-drawer--${world}`}>
        <div className="reg-drawer__header">
          <div>
            <div className="reg-drawer__badge">PREVIEW MODE · BACKEND PENDING</div>
            <h2 id="reg-drawer-title" className="reg-drawer__title">
              Delegate Registration
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="reg-drawer__close"
            onClick={onClose}
            aria-label="Close registration drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="reg-drawer__notice">
          <ShieldAlert size={16} />
          <span>
            Registration fees, live seat quotas, and Razorpay checkout will activate once official backend confirmation opens. No payment is collected here.
          </span>
        </div>

        {submittedPreview ? (
          <div className="reg-drawer__preview-done">
            <CheckCircle2 size={28} />
            <h3>Registration Draft Prepared (Preview Only)</h3>
            <p>
              <strong>{fullName}</strong> ({cohort} · {college}) selected{' '}
              <strong>{selectedCodes.length}</strong> entry track(s):{' '}
              {selectedCodes.join(', ')}.
            </p>
            <p className="reg-drawer__subnote">
              Backend submission and email confirmation for <strong>{email}</strong> are pending final portal activation. No pass or seat reservation has been issued.
            </p>
            <button
              type="button"
              className="reg-drawer__submit"
              onClick={() => setSubmittedPreview(false)}
            >
              Edit Draft
            </button>
          </div>
        ) : (
          <form className="reg-drawer__form" onSubmit={handleSubmit}>
            <div className="reg-field">
              <label className="reg-label">Select Tracks ({selectedCodes.length} chosen)</label>
              <div className="reg-chips">
                {options.map((opt) => {
                  const active = selectedCodes.includes(opt.code);
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      className={`reg-chip ${active ? 'reg-chip--active' : ''}`}
                      onClick={() => toggleCode(opt.code)}
                    >
                      <span>{opt.code}</span>
                      <span>{opt.title}</span>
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
                <span>Fee &amp; Seat Verification</span>
                <strong>Pending Official Tariff</strong>
              </div>
              <button
                type="submit"
                className="reg-drawer__submit"
                disabled={selectedCodes.length === 0}
              >
                Preview Registration Draft
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
