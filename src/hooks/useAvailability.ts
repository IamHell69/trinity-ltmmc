import { useCallback, useEffect, useState } from 'react';
import { EVENTS_DATA, WORKSHOPS_DATA } from '../data/trinityData';

export interface TrackAvailability {
  code: string;
  slug: string;
  kind: 'event' | 'workshop';
  title: string;
  price_paise: number;
  seat_cap: number;
  confirmed_count: number;
  remaining_seats: number;
  is_full: boolean;
  is_active: boolean;
}

export interface AvailabilitySnapshot {
  loading: boolean;
  configured: boolean;
  razorpayReady: boolean;
  byCode: Record<string, TrackAvailability>;
}

const DEFAULT_PRICE_PAISE = 15000;
const DEFAULT_SEAT_CAP = 100;

function buildDefaultMap(): Record<string, TrackAvailability> {
  const map: Record<string, TrackAvailability> = {};
  for (const ev of EVENTS_DATA) {
    map[ev.code] = {
      code: ev.code,
      slug: ev.slug,
      kind: 'event',
      title: ev.title,
      price_paise: DEFAULT_PRICE_PAISE,
      seat_cap: DEFAULT_SEAT_CAP,
      confirmed_count: 0,
      remaining_seats: DEFAULT_SEAT_CAP,
      is_full: false,
      is_active: true,
    };
  }
  for (const w of WORKSHOPS_DATA) {
    map[w.code] = {
      code: w.code,
      slug: w.slug,
      kind: 'workshop',
      title: w.title,
      price_paise: DEFAULT_PRICE_PAISE,
      seat_cap: DEFAULT_SEAT_CAP,
      confirmed_count: 0,
      remaining_seats: DEFAULT_SEAT_CAP,
      is_full: false,
      is_active: true,
    };
  }
  return map;
}

let cachedSnapshot: AvailabilitySnapshot = {
  loading: true,
  configured: false,
  razorpayReady: false,
  byCode: buildDefaultMap(),
};

let inflightPromise: Promise<AvailabilitySnapshot> | null = null;
const listeners = new Set<(snap: AvailabilitySnapshot) => void>();

function notifyListeners(next: AvailabilitySnapshot) {
  cachedSnapshot = next;
  listeners.forEach((cb) => cb(next));
}

export async function refreshAvailability(force = false): Promise<AvailabilitySnapshot> {
  if (inflightPromise && !force) return inflightPromise;

  inflightPromise = (async () => {
    try {
      const resp = await fetch('/api/availability', { cache: 'no-store' });
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok || !contentType.includes('application/json')) {
        const next: AvailabilitySnapshot = {
          ...cachedSnapshot,
          loading: false,
        };
        notifyListeners(next);
        return next;
      }

      const data = await resp.json();
      const map = buildDefaultMap();
      if (Array.isArray(data?.items)) {
        for (const row of data.items as TrackAvailability[]) {
          if (row && row.code) {
            map[row.code] = {
              ...row,
              price_paise: Number(row.price_paise ?? DEFAULT_PRICE_PAISE),
              seat_cap: Number(row.seat_cap ?? DEFAULT_SEAT_CAP),
              confirmed_count: Number(row.confirmed_count ?? 0),
              remaining_seats: Number(
                row.remaining_seats ?? Math.max(0, Number(row.seat_cap ?? DEFAULT_SEAT_CAP) - Number(row.confirmed_count ?? 0))
              ),
              is_full: Boolean(row.is_full),
              is_active: row.is_active !== false,
            };
          }
        }
      }

      const next: AvailabilitySnapshot = {
        loading: false,
        configured: Boolean(data?.configured),
        razorpayReady: Boolean(data?.razorpayReady),
        byCode: map,
      };
      notifyListeners(next);
      return next;
    } catch {
      const next: AvailabilitySnapshot = {
        ...cachedSnapshot,
        loading: false,
      };
      notifyListeners(next);
      return next;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function formatInrFromPaise(paise: number): string {
  const rupees = paise / 100;
  return Number.isInteger(rupees)
    ? `₹${rupees.toLocaleString('en-IN')}`
    : `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function useAvailability() {
  const [snapshot, setSnapshot] = useState<AvailabilitySnapshot>(cachedSnapshot);

  useEffect(() => {
    const handler = (snap: AvailabilitySnapshot) => setSnapshot(snap);
    listeners.add(handler);
    if (cachedSnapshot.loading) {
      void refreshAvailability(false);
    }
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const refresh = useCallback(() => refreshAvailability(true), []);

  return {
    ...snapshot,
    refresh,
  };
}
