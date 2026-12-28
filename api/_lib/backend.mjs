import crypto from 'node:crypto';

export const DEFAULT_PRICE_PAISE = 15000; // INR 150
export const DEFAULT_SEAT_CAP = 100;

export const DEFAULT_CATALOG = [
  { code: 'EVT-01', slug: 'symposium', kind: 'event', title: 'Symposium' },
  { code: 'EVT-02', slug: 'syntax', kind: 'event', title: 'Syntax — Research Quiz' },
  { code: 'EVT-03', slug: 'glenmark-panel-discussion', kind: 'event', title: 'Glenmark Panel Discussion' },
  { code: 'EVT-04', slug: 'incepto', kind: 'event', title: 'Incepto — Pre & Para-Clinical Quiz' },
  { code: 'EVT-05', slug: 'genxys', kind: 'event', title: 'Genxys — Doctor–Student Debate' },
  { code: 'EVT-06', slug: 'mun', kind: 'event', title: 'MUN — Model United Nations' },
  { code: 'EVT-07', slug: 'diagknows', kind: 'event', title: 'Diagknows — Clinical Quiz' },
  { code: 'EVT-08', slug: 'paper-presentation', kind: 'event', title: 'Paper Presentation (UG & PG)' },
  { code: 'EVT-09', slug: 'poster-presentation', kind: 'event', title: 'Poster Presentation (UG & PG)' },
  { code: 'EVT-10', slug: 'case-presentation', kind: 'event', title: 'Case Presentation (UG & PG)' },
  { code: 'EVT-11', slug: 'medinova', kind: 'event', title: 'Medinova' },
  { code: 'EVT-12', slug: 'medical-escape-room', kind: 'event', title: 'The Medical Escape Room' },
  { code: 'WRK-01', slug: 'code-red-atls', kind: 'workshop', title: 'Code Red: ATLS Trauma Triage' },
  { code: 'WRK-02', slug: 'microsurgical-suturing', kind: 'workshop', title: 'Microsurgical Knot & Suturing Lab' },
  { code: 'WRK-03', slug: 'ecg-arrhythmia-mastery', kind: 'workshop', title: '12-Lead ECG & Arrhythmia Mastery' },
  { code: 'WRK-04', slug: 'efast-ultrasound', kind: 'workshop', title: 'eFAST & Bedside Ultrasound' },
  { code: 'WRK-05', slug: 'medical-escape-room', kind: 'workshop', title: 'The Medical Escape Room (Workshop)' },
  { code: 'WRK-06', slug: 'abstract-prep-clinic', kind: 'workshop', title: 'Abstract, Paper & Symposium Prep Clinic' },
];

export function getEnvConfig() {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const supabaseServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const razorpayWebhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();

  return {
    supabaseUrl,
    supabaseServiceKey,
    razorpayKeyId,
    razorpayKeySecret,
    razorpayWebhookSecret,
    hasSupabase: Boolean(supabaseUrl && supabaseServiceKey),
    hasRazorpay: Boolean(razorpayKeyId && razorpayKeySecret),
  };
}

export function setNoStoreHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
}

export async function supabaseRpc(fnName, params = {}) {
  const { supabaseUrl, supabaseServiceKey, hasSupabase } = getEnvConfig();
  if (!hasSupabase) {
    throw new Error('Supabase environment credentials are not configured');
  }

  const resp = await fetch(`${supabaseUrl}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseServiceKey,
      Authorization: `Bearer ${supabaseServiceKey}`,
    },
    body: JSON.stringify(params),
  });

  const text = await resp.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!resp.ok) {
    const msg = typeof data === 'object' && data?.message ? data.message : `Supabase RPC ${fnName} failed (${resp.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function supabaseRest(path, { method = 'GET', body, prefer } = {}) {
  const { supabaseUrl, supabaseServiceKey, hasSupabase } = getEnvConfig();
  if (!hasSupabase) {
    throw new Error('Supabase environment credentials are not configured');
  }

  const headers = {
    'Content-Type': 'application/json',
    apikey: supabaseServiceKey,
    Authorization: `Bearer ${supabaseServiceKey}`,
  };
  if (prefer) headers.Prefer = prefer;

  const resp = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await resp.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!resp.ok) {
    const msg = typeof data === 'object' && data?.message ? data.message : `Supabase REST failed (${resp.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function createRazorpayOrder({ amountPaise, currency = 'INR', receipt, notes }) {
  const { razorpayKeyId, razorpayKeySecret, hasRazorpay } = getEnvConfig();
  if (!hasRazorpay) {
    throw new Error('Razorpay API credentials are not configured');
  }

  const auth = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
  const resp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency,
      receipt,
      notes,
    }),
  });

  const data = await resp.json();
  if (!resp.ok) {
    const errMsg = data?.error?.description || data?.error?.reason || 'Razorpay order creation failed';
    throw new Error(errMsg);
  }

  return data;
}

export function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function verifyWebhookSignature({ rawBody, signatureHeader, secret }) {
  if (!rawBody || !signatureHeader || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signatureHeader), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export async function readRawBodyString(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length > 0) return Buffer.concat(chunks).toString('utf8');
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body);
  return '';
}
