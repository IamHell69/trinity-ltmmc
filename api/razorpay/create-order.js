import {
  createRazorpayOrder,
  getEnvConfig,
  readJsonBody,
  setNoStoreHeaders,
  supabaseRest,
  supabaseRpc,
} from '../_lib/backend.mjs';

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { hasSupabase, hasRazorpay, razorpayKeyId } = getEnvConfig();

  if (!hasSupabase || !hasRazorpay) {
    return res.status(503).json({
      ok: false,
      code: 'BACKEND_KEYS_MISSING',
      error:
        'Live Razorpay checkout & Supabase database keys are not configured yet on this deployment.',
      missing: {
        supabase: !hasSupabase,
        razorpay: !hasRazorpay,
      },
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body' });
  }

  const fullName = String(body.fullName || '').trim();
  const college = String(body.college || '').trim();
  const cohort = String(body.cohort || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const phone = String(body.phone || '').trim();
  const trackCodes = Array.isArray(body.trackCodes)
    ? [...new Set(body.trackCodes.map((c) => String(c).trim()).filter(Boolean))].sort()
    : [];

  if (!fullName || !college || !cohort || !email || !phone || trackCodes.length === 0) {
    return res.status(400).json({
      ok: false,
      error: 'Please fill name, college, batch, email, phone, and select at least one track.',
    });
  }

  try {
    // 1. Live quote & atomic capacity check against Supabase per-event tables
    const quote = await supabaseRpc('quote_tracks_for_checkout', { p_codes: trackCodes });

    if (!quote?.ok) {
      if (quote?.reason === 'capacity_exceeded') {
        return res.status(409).json({
          ok: false,
          code: 'EVENT_FILLED',
          fullCodes: quote.full_codes || [],
          items: quote.items || [],
          error: `Event is filled (${(quote.full_codes || []).join(', ')}). Seats have reached capacity.`,
        });
      }
      return res.status(400).json({
        ok: false,
        error: quote?.error || 'Unable to verify selected event seats.',
      });
    }

    const totalPaise = Number(quote.total_paise);
    if (!Number.isFinite(totalPaise) || totalPaise <= 0) {
      return res.status(400).json({ ok: false, error: 'Computed fee is invalid.' });
    }

    // 2. Create official Razorpay Order
    const receipt = `trn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const order = await createRazorpayOrder({
      amountPaise: totalPaise,
      currency: 'INR',
      receipt,
      notes: {
        full_name: fullName.slice(0, 80),
        college: college.slice(0, 80),
        cohort: cohort.slice(0, 40),
        email: email.slice(0, 80),
        phone: phone.slice(0, 24),
        tracks: trackCodes.join(',').slice(0, 200),
      },
    });

    // 3. Log 'created' checkout attempt in payment_attempts audit table
    //    Confirmed rows ONLY go to event/workshop tables AFTER payment succeeds.
    await supabaseRest('payment_attempts', {
      method: 'POST',
      prefer: 'return=minimal',
      body: {
        razorpay_order_id: order.id,
        status: 'created',
        full_name: fullName,
        college,
        cohort,
        email,
        phone,
        track_codes: trackCodes,
        amount_paise: totalPaise,
        currency: 'INR',
      },
    });

    return res.status(200).json({
      ok: true,
      keyId: razorpayKeyId,
      orderId: order.id,
      amount: totalPaise,
      currency: 'INR',
      items: quote.items || [],
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to initiate Razorpay checkout.',
    });
  }
}
