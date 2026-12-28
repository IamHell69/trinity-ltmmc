-- ============================================================================
-- TRINITY 2027 (LTMMC & LTMGH, Sion) — Supabase PostgreSQL Schema
-- Dynamic Pricing & Seat Caps · 18 Dedicated Event/Workshop Tables · Audit Log
-- Run this once in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Central dynamic configuration for every Event & Workshop.
--    Change price_paise (default 15000 = INR 150) or seat_cap (default 100)
--    here anytime in Supabase Studio — changes apply immediately without redeploying.
CREATE TABLE IF NOT EXISTS public.catalog_items (
  code TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('event', 'workshop')),
  title TEXT NOT NULL,
  table_name TEXT NOT NULL UNIQUE,
  price_paise INTEGER NOT NULL DEFAULT 15000 CHECK (price_paise >= 0),
  seat_cap INTEGER NOT NULL DEFAULT 100 CHECK (seat_cap >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (kind, slug)
);

INSERT INTO public.catalog_items (code, slug, kind, title, table_name, price_paise, seat_cap)
VALUES
  ('EVT-01', 'symposium', 'event', 'Symposium', 'reg_evt_01_symposium', 15000, 100),
  ('EVT-02', 'syntax', 'event', 'Syntax — Research Quiz', 'reg_evt_02_syntax', 15000, 100),
  ('EVT-03', 'glenmark-panel-discussion', 'event', 'Glenmark Panel Discussion', 'reg_evt_03_glenmark_panel_discussion', 15000, 100),
  ('EVT-04', 'incepto', 'event', 'Incepto — Pre & Para-Clinical Quiz', 'reg_evt_04_incepto', 15000, 100),
  ('EVT-05', 'genxys', 'event', 'Genxys — Doctor–Student Debate', 'reg_evt_05_genxys', 15000, 100),
  ('EVT-06', 'mun', 'event', 'MUN — Model United Nations', 'reg_evt_06_mun', 15000, 100),
  ('EVT-07', 'diagknows', 'event', 'Diagknows — Clinical Quiz', 'reg_evt_07_diagknows', 15000, 100),
  ('EVT-08', 'paper-presentation', 'event', 'Paper Presentation (UG & PG)', 'reg_evt_08_paper_presentation', 15000, 100),
  ('EVT-09', 'poster-presentation', 'event', 'Poster Presentation (UG & PG)', 'reg_evt_09_poster_presentation', 15000, 100),
  ('EVT-10', 'case-presentation', 'event', 'Case Presentation (UG & PG)', 'reg_evt_10_case_presentation', 15000, 100),
  ('EVT-11', 'medinova', 'event', 'Medinova', 'reg_evt_11_medinova', 15000, 100),
  ('EVT-12', 'medical-escape-room', 'event', 'The Medical Escape Room', 'reg_evt_12_medical_escape_room', 15000, 100),
  ('WRK-01', 'code-red-atls', 'workshop', 'Code Red: ATLS Trauma Triage', 'reg_wrk_01_code_red_atls', 15000, 100),
  ('WRK-02', 'microsurgical-suturing', 'workshop', 'Microsurgical Knot & Suturing Lab', 'reg_wrk_02_microsurgical_suturing', 15000, 100),
  ('WRK-03', 'ecg-arrhythmia-mastery', 'workshop', '12-Lead ECG & Arrhythmia Mastery', 'reg_wrk_03_ecg_arrhythmia_mastery', 15000, 100),
  ('WRK-04', 'efast-ultrasound', 'workshop', 'eFAST & Bedside Ultrasound', 'reg_wrk_04_efast_ultrasound', 15000, 100),
  ('WRK-05', 'medical-escape-room', 'workshop', 'The Medical Escape Room (Workshop)', 'reg_wrk_05_medical_escape_room', 15000, 100),
  ('WRK-06', 'abstract-prep-clinic', 'workshop', 'Abstract, Paper & Symposium Prep Clinic', 'reg_wrk_06_abstract_prep_clinic', 15000, 100)
ON CONFLICT (code) DO NOTHING;

-- 2. Payment Attempts & Failure Audit Table
--    Captures EVERY checkout attempt (created, paid, failed, cancelled, capacity_rejected).
--    Unsuccessful/cancelled attempts remain logged here and NEVER enter the event/workshop tables.
CREATE TABLE IF NOT EXISTS public.payment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  razorpay_order_id TEXT UNIQUE NOT NULL,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'paid', 'failed', 'cancelled', 'capacity_rejected')),
  full_name TEXT NOT NULL,
  college TEXT NOT NULL,
  cohort TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  track_codes TEXT[] NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  failure_code TEXT,
  failure_description TEXT,
  failure_reason TEXT,
  failure_source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_attempts_status ON public.payment_attempts (status);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_email ON public.payment_attempts (email);

-- 3. Create 18 Dedicated Confirmed-Registration Tables (12 Events + 6 Workshops)
--    Rows are inserted into these tables ONLY when payment succeeds & passes verification.
DO $$
DECLARE
  rec RECORD;
BEGIN
  FOR rec IN SELECT table_name FROM public.catalog_items LOOP
    EXECUTE format(
      $ddl$
      CREATE TABLE IF NOT EXISTS public.%I (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name TEXT NOT NULL,
        college TEXT NOT NULL,
        cohort TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        amount_paise INTEGER NOT NULL CHECK (amount_paise >= 0),
        currency TEXT NOT NULL DEFAULT 'INR',
        razorpay_order_id TEXT NOT NULL UNIQUE,
        razorpay_payment_id TEXT NOT NULL,
        payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status = 'paid'),
        registered_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
      ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;
      $ddl$,
      rec.table_name,
      rec.table_name
    );
  END LOOP;
END $$;

-- Lock down catalog_items & payment_attempts via RLS (service_role bypasses RLS securely)
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;

-- 4. RPC: Read real-time seat availability, cap, and price for every Event & Workshop
CREATE OR REPLACE FUNCTION public.get_trinity_availability()
RETURNS TABLE (
  code TEXT,
  slug TEXT,
  kind TEXT,
  title TEXT,
  price_paise INTEGER,
  seat_cap INTEGER,
  confirmed_count INTEGER,
  remaining_seats INTEGER,
  is_full BOOLEAN,
  is_active BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec RECORD;
  cnt INTEGER;
BEGIN
  FOR rec IN
    SELECT c.code, c.slug, c.kind, c.title, c.table_name, c.price_paise, c.seat_cap, c.is_active
    FROM public.catalog_items c
    ORDER BY c.kind, c.code
  LOOP
    EXECUTE format('SELECT COUNT(*)::int FROM public.%I', rec.table_name) INTO cnt;
    code := rec.code;
    slug := rec.slug;
    kind := rec.kind;
    title := rec.title;
    price_paise := rec.price_paise;
    seat_cap := rec.seat_cap;
    confirmed_count := cnt;
    remaining_seats := GREATEST(0, rec.seat_cap - cnt);
    is_full := (cnt >= rec.seat_cap) OR (NOT rec.is_active);
    is_active := rec.is_active;
    RETURN NEXT;
  END LOOP;
END;
$$;

-- 5. RPC: Quote & verify seat capacity before opening Razorpay Checkout
CREATE OR REPLACE FUNCTION public.quote_tracks_for_checkout(p_codes TEXT[])
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec RECORD;
  cnt INTEGER;
  total_paise INTEGER := 0;
  full_codes TEXT[] := '{}';
  items JSONB := '[]'::jsonb;
  requested_count INTEGER;
  found_count INTEGER := 0;
BEGIN
  requested_count := COALESCE(array_length(p_codes, 1), 0);
  IF requested_count = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'No tracks selected');
  END IF;

  FOR rec IN
    SELECT c.code, c.title, c.table_name, c.price_paise, c.seat_cap, c.is_active
    FROM public.catalog_items c
    WHERE c.code = ANY(p_codes)
    ORDER BY c.code
  LOOP
    found_count := found_count + 1;
    EXECUTE format('SELECT COUNT(*)::int FROM public.%I', rec.table_name) INTO cnt;
    IF NOT rec.is_active OR cnt >= rec.seat_cap THEN
      full_codes := array_append(full_codes, rec.code);
    END IF;
    total_paise := total_paise + rec.price_paise;
    items := items || jsonb_build_array(
      jsonb_build_object(
        'code', rec.code,
        'title', rec.title,
        'price_paise', rec.price_paise,
        'seat_cap', rec.seat_cap,
        'confirmed_count', cnt,
        'remaining_seats', GREATEST(0, rec.seat_cap - cnt),
        'is_full', (NOT rec.is_active OR cnt >= rec.seat_cap)
      )
    );
  END LOOP;

  IF found_count <> requested_count THEN
    RETURN jsonb_build_object('ok', false, 'error', 'One or more selected track codes are invalid');
  END IF;

  IF array_length(full_codes, 1) > 0 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'capacity_exceeded',
      'full_codes', to_jsonb(full_codes),
      'items', items
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'total_paise', total_paise,
    'items', items
  );
END;
$$;

-- 6. RPC: Atomic payment confirmation into per-event / per-workshop tables ONLY on paid success
CREATE OR REPLACE FUNCTION public.confirm_paid_registration(
  p_order_id TEXT,
  p_payment_id TEXT,
  p_signature TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  attempt public.payment_attempts%ROWTYPE;
  rec RECORD;
  cnt INTEGER;
  full_codes TEXT[] := '{}';
BEGIN
  SELECT * INTO attempt
  FROM public.payment_attempts
  WHERE razorpay_order_id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Order not found');
  END IF;

  -- Idempotent return if already confirmed by client verify or webhook
  IF attempt.status = 'paid' THEN
    RETURN jsonb_build_object(
      'ok', true,
      'already_confirmed', true,
      'track_codes', to_jsonb(attempt.track_codes),
      'amount_paise', attempt.amount_paise,
      'payment_id', attempt.razorpay_payment_id
    );
  END IF;

  -- Lock catalog rows in deterministic order to prevent overbooking past seat_cap
  FOR rec IN
    SELECT c.code, c.table_name, c.price_paise, c.seat_cap, c.is_active
    FROM public.catalog_items c
    WHERE c.code = ANY(attempt.track_codes)
    ORDER BY c.code
    FOR UPDATE
  LOOP
    EXECUTE format('SELECT COUNT(*)::int FROM public.%I', rec.table_name) INTO cnt;
    IF NOT rec.is_active OR cnt >= rec.seat_cap THEN
      full_codes := array_append(full_codes, rec.code);
    END IF;
  END LOOP;

  IF array_length(full_codes, 1) > 0 THEN
    UPDATE public.payment_attempts
    SET status = 'capacity_rejected',
        razorpay_payment_id = COALESCE(p_payment_id, razorpay_payment_id),
        razorpay_signature = COALESCE(p_signature, razorpay_signature),
        failure_code = 'SEAT_CAP_REACHED',
        failure_description = 'Seat capacity reached before capture confirmation for: ' || array_to_string(full_codes, ', '),
        updated_at = now()
    WHERE razorpay_order_id = p_order_id;

    RETURN jsonb_build_object(
      'ok', false,
      'reason', 'capacity_exceeded',
      'full_codes', to_jsonb(full_codes)
    );
  END IF;

  -- Insert paid registration into each selected Event/Workshop dedicated table
  FOR rec IN
    SELECT c.code, c.table_name, c.price_paise
    FROM public.catalog_items c
    WHERE c.code = ANY(attempt.track_codes)
    ORDER BY c.code
  LOOP
    EXECUTE format(
      $ins$
      INSERT INTO public.%I (
        full_name, college, cohort, email, phone,
        amount_paise, currency, razorpay_order_id, razorpay_payment_id, payment_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'paid')
      ON CONFLICT (razorpay_order_id) DO NOTHING
      $ins$,
      rec.table_name
    )
    USING
      attempt.full_name,
      attempt.college,
      attempt.cohort,
      attempt.email,
      attempt.phone,
      rec.price_paise,
      attempt.currency,
      attempt.razorpay_order_id,
      p_payment_id;
  END LOOP;

  UPDATE public.payment_attempts
  SET status = 'paid',
      razorpay_payment_id = p_payment_id,
      razorpay_signature = COALESCE(p_signature, razorpay_signature),
      failure_code = NULL,
      failure_description = NULL,
      failure_reason = NULL,
      failure_source = NULL,
      updated_at = now()
  WHERE razorpay_order_id = p_order_id;

  RETURN jsonb_build_object(
    'ok', true,
    'already_confirmed', false,
    'track_codes', to_jsonb(attempt.track_codes),
    'amount_paise', attempt.amount_paise,
    'payment_id', p_payment_id
  );
END;
$$;

-- Restrict RPC execution strictly to server-side service_role (block browser anon/authenticated callers)
REVOKE ALL ON FUNCTION public.get_trinity_availability() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_trinity_availability() TO service_role;

REVOKE ALL ON FUNCTION public.quote_tracks_for_checkout(TEXT[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quote_tracks_for_checkout(TEXT[]) TO service_role;

REVOKE ALL ON FUNCTION public.confirm_paid_registration(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_paid_registration(TEXT, TEXT, TEXT) TO service_role;
