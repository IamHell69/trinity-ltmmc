import {
  getEnvConfig,
  readJsonBody,
  setNoStoreHeaders,
  supabaseRest,
} from '../_lib/backend.mjs';

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { hasSupabase } = getEnvConfig();
  if (!hasSupabase) {
    return res.status(200).json({ ok: true, recorded: false });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const orderId = String(body.orderId || '').trim();
  const status = body.status === 'cancelled' ? 'cancelled' : 'failed';

  if (!orderId) {
    return res.status(400).json({ ok: false, error: 'Missing orderId' });
  }

  try {
    await supabaseRest(
      `payment_attempts?razorpay_order_id=eq.${encodeURIComponent(orderId)}&status=neq.paid`,
      {
        method: 'PATCH',
        prefer: 'return=minimal',
        body: {
          status,
          razorpay_payment_id: body.paymentId ? String(body.paymentId) : null,
          failure_code: body.failureCode ? String(body.failureCode) : null,
          failure_description: body.failureDescription ? String(body.failureDescription) : null,
          failure_reason: body.failureReason ? String(body.failureReason) : null,
          failure_source: body.failureSource ? String(body.failureSource) : 'checkout_modal',
          updated_at: new Date().toISOString(),
        },
      }
    );

    return res.status(200).json({ ok: true, recorded: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to record failed payment attempt.',
    });
  }
}
