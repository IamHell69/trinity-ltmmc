import {
  DEFAULT_CATALOG,
  DEFAULT_PRICE_PAISE,
  DEFAULT_SEAT_CAP,
  getEnvConfig,
  setNoStoreHeaders,
  supabaseRpc,
} from './_lib/backend.mjs';

export default async function handler(req, res) {
  setNoStoreHeaders(res);

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { hasSupabase, hasRazorpay } = getEnvConfig();

  if (!hasSupabase) {
    const items = DEFAULT_CATALOG.map((item) => ({
      ...item,
      price_paise: DEFAULT_PRICE_PAISE,
      seat_cap: DEFAULT_SEAT_CAP,
      confirmed_count: 0,
      remaining_seats: DEFAULT_SEAT_CAP,
      is_full: false,
      is_active: true,
    }));

    return res.status(200).json({
      ok: true,
      configured: false,
      razorpayReady: hasRazorpay,
      items,
    });
  }

  try {
    const rows = await supabaseRpc('get_trinity_availability', {});
    return res.status(200).json({
      ok: true,
      configured: true,
      razorpayReady: hasRazorpay,
      items: Array.isArray(rows) ? rows : [],
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      configured: true,
      razorpayReady: hasRazorpay,
      error: err instanceof Error ? err.message : 'Failed to load seat availability',
    });
  }
}
