import {
  getEnvConfig,
  readJsonBody,
  setNoStoreHeaders,
  supabaseRest,
  supabaseRpc,
  verifyRazorpaySignature,
} from '../_lib/backend.mjs';

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { hasSupabase, hasRazorpay, razorpayKeySecret } = getEnvConfig();
  if (!hasSupabase || !hasRazorpay) {
    return res.status(503).json({ ok: false, error: 'Payment verification backend is not configured.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const orderId = String(body.razorpay_order_id || '').trim();
  const paymentId = String(body.razorpay_payment_id || '').trim();
  const signature = String(body.razorpay_signature || '').trim();

  if (!orderId || !paymentId || !signature) {
    return res.status(400).json({ ok: false, error: 'Missing Razorpay verification parameters.' });
  }

  const valid = verifyRazorpaySignature({
    orderId,
    paymentId,
    signature,
    secret: razorpayKeySecret,
  });

  if (!valid) {
    try {
      await supabaseRest(
        `payment_attempts?razorpay_order_id=eq.${encodeURIComponent(orderId)}&status=neq.paid`,
        {
          method: 'PATCH',
          prefer: 'return=minimal',
          body: {
            status: 'failed',
            razorpay_payment_id: paymentId,
            failure_code: 'SIGNATURE_MISMATCH',
            failure_description: 'Razorpay HMAC-SHA256 signature verification failed.',
            failure_source: 'server_verify',
            updated_at: new Date().toISOString(),
          },
        }
      );
    } catch {
      // Do not mask signature error
    }

    return res.status(400).json({ ok: false, error: 'Payment signature verification failed.' });
  }

  try {
    const result = await supabaseRpc('confirm_paid_registration', {
      p_order_id: orderId,
      p_payment_id: paymentId,
      p_signature: signature,
    });

    if (!result?.ok) {
      if (result?.reason === 'capacity_exceeded') {
        return res.status(409).json({
          ok: false,
          code: 'EVENT_FILLED',
          fullCodes: result.full_codes || [],
          error:
            'The last seat filled during checkout. Payment has been logged for refund review and was not booked into a full batch.',
        });
      }
      return res.status(400).json({ ok: false, error: result?.error || 'Confirmation failed.' });
    }

    return res.status(200).json({
      ok: true,
      alreadyConfirmed: Boolean(result.already_confirmed),
      orderId,
      paymentId: result.payment_id || paymentId,
      trackCodes: result.track_codes || [],
      amountPaise: result.amount_paise,
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to confirm paid registration.',
    });
  }
}
