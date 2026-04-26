import { useEffect, useState } from "react";
import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";

export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerInfo {
  times: PrayerTimes | null;
  next: { name: string; time: Date } | null;
  city: string;
  loading: boolean;
  error: string | null;
}

const DEFAULT_COORDS = { lat: 30.0444, lng: 31.2357, city: "القاهرة، مصر" };
const STORAGE_KEY = "ummat-iqra:prayer-cache";

interface CachedPrayer {
  coords: { lat: number; lng: number; city: string };
  date: string; // YYYY-MM-DD
  times: Record<PrayerKey, string>; // ISO strings
  savedAt: number;
}

function loadCache(): CachedPrayer | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CachedPrayer) : null;
  } catch {
    return null;
  }
}

function saveCache(data: CachedPrayer) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota */
  }
}

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const NAMES: Record<PrayerKey, string> = {
  fajr: "الفجر",
  sunrise: "الشروق",
  dhuhr: "الظهر",
  asr: "العصر",
  maghrib: "المغرب",
  isha: "العشاء",
};

export function getPrayerName(key: PrayerKey) {
  return NAMES[key];
}

export function usePrayerTimes(): PrayerInfo {
  const cached = typeof window !== "undefined" ? loadCache() : null;
  const [coords, setCoords] = useState(cached?.coords ?? DEFAULT_COORDS);
  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState<{ name: string; time: Date } | null>(null);
  const [tick, setTick] = useState(0);
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );

  // Track online/offline status — auto-refresh on reconnect
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => {
      setIsOffline(false);
      setTick((t) => t + 1);
    };
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // Auto-refresh when tab becomes visible again (app re-opened)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVis = () => {
      if (document.visibilityState === "visible") setTick((t) => t + 1);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Try to update location (only when online)
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLoading(false);
      return;
    }
    if (!navigator.onLine) {
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, city: "موقعك الحالي" });
        setLoading(false);
      },
      () => setLoading(false),
      { timeout: 5000 }
    );
  }, []);

  // Compute prayer times — fresh calculation when possible, cache fallback otherwise
  useEffect(() => {
    try {
      const today = todayKey();
      const cache = loadCache();
      // If offline AND cache exists for today AND coords match → restore from cache
      if (
        typeof navigator !== "undefined" &&
        !navigator.onLine &&
        cache &&
        cache.date === today
      ) {
        const c = new Coordinates(cache.coords.lat, cache.coords.lng);
        const pt = new PrayerTimes(c, new Date(), CalculationMethod.Egyptian());
        setTimes(pt);
        setError(null);
        return;
      }

      const c = new Coordinates(coords.lat, coords.lng);
      const params = CalculationMethod.Egyptian();
      const pt = new PrayerTimes(c, new Date(), params);
      setTimes(pt);
      setError(null);

      // Save to cache for offline use
      saveCache({
        coords,
        date: today,
        times: {
          fajr: pt.fajr.toISOString(),
          sunrise: pt.sunrise.toISOString(),
          dhuhr: pt.dhuhr.toISOString(),
          asr: pt.asr.toISOString(),
          maghrib: pt.maghrib.toISOString(),
          isha: pt.isha.toISOString(),
        },
        savedAt: Date.now(),
      });
    } catch (e) {
      // Computation failed — try cached values as last resort
      const cache = loadCache();
      if (cache) {
        try {
          const c = new Coordinates(cache.coords.lat, cache.coords.lng);
          const pt = new PrayerTimes(c, new Date(), CalculationMethod.Egyptian());
          setTimes(pt);
          setError(null);
          return;
        } catch {
          /* fall through */
        }
      }
      setError(String(e));
    }
  }, [coords, tick]);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!times) return;
    const order: PrayerKey[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
    const now = new Date();
    let found: { name: string; time: Date } | null = null;
    for (const k of order) {
      const t = times[k] as Date;
      if (t.getTime() > now.getTime()) {
        found = { name: NAMES[k], time: t };
        break;
      }
    }
    if (!found) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const c = new Coordinates(coords.lat, coords.lng);
      const pt = new PrayerTimes(c, tomorrow, CalculationMethod.Egyptian());
      found = { name: NAMES.fajr, time: pt.fajr };
    }
    setNext(found);
  }, [times, tick, coords]);

  return { times, next, city: coords.city, loading, error: isOffline && !times ? "offline" : error };
}

export function formatTime(d: Date | null | undefined) {
  if (!d) return "--:--";
  return d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}

export function formatCountdown(target: Date | null) {
  if (!target) return "--:--:--";
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return "00:00:00";
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
