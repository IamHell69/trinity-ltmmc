import {
  getEnvConfig,
  readRawBodyString,
  setNoStoreHeaders,
  supabaseRest,
  supabaseRpc,
  verifyWebhookSignature,
} from '../_lib/backend.mjs';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { hasSupabase, razorpayWebhookSecret } = getEnvConfig();
  if (!hasSupabase || !razorpayWebhookSecret) {
    return res.status(503).json({ ok: false, error: 'Webhook verification is not configured.' });
  }

  const rawBody = await readRawBodyString(req);
  const sig = req.headers['x-razorpay-signature'];

  if (!verifyWebhookSignature({ rawBody, signatureHeader: sig, secret: razorpayWebhookSecret })) {
    return res.status(400).json({ ok: false, error: 'Invalid webhook signature' });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ ok: false, error: 'Malformed webhook payload' });
  }

  const event = payload?.event;
  const paymentEntity = payload?.payload?.payment?.entity;
  const orderId = paymentEntity?.order_id || payload?.payload?.order?.entity?.id;
  const paymentId = paymentEntity?.id;

  if (!orderId) {
    return res.status(200).json({ ok: true, ignored: true });
  }

  try {
    if (event === 'payment.captured' || event === 'order.paid') {
      await supabaseRpc('confirm_paid_registration', {
        p_order_id: orderId,
        p_payment_id: paymentId || 'webhook_captured',
        p_signature: String(sig || ''),
      });
    } else if (event === 'payment.failed') {
      await supabaseRest(
        `payment_attempts?razorpay_order_id=eq.${encodeURIComponent(orderId)}&status=neq.paid`,
        {
          method: 'PATCH',
          prefer: 'return=minimal',
          body: {
            status: 'failed',
            razorpay_payment_id: paymentId || null,
            failure_code: paymentEntity?.error_code || 'PAYMENT_FAILED',
            failure_description: paymentEntity?.error_description || 'Payment failed in Razorpay webhook.',
            failure_reason: paymentEntity?.error_reason || null,
            failure_source: paymentEntity?.error_source || 'webhook',
            updated_at: new Date().toISOString(),
          },
        }
      );
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Webhook processing failed',
    });
  }
}
