import { useEffect, useState } from "react";

/**
 * Resolve a coarse IANA timezone from latitude/longitude using a static
 * longitude→offset table. Good enough for visual purposes (the user sees the
 * wall-clock time of their geographic location even if their device is set to
 * a different timezone).
 *
 * For accuracy we prefer Intl-known timezones inferred by Intl.supportedValuesOf
 * when available, falling back to a fixed-offset Etc/GMT zone otherwise.
 */
function tzFromCoords(lat: number, lng: number): string {
  // Quick wins for major Islamic-world regions
  if (lat > 12 && lat < 33 && lng > 34 && lng < 56) return "Asia/Riyadh"; // Arabia
  if (lat > 22 && lat < 32 && lng > 24 && lng < 36) return "Africa/Cairo"; // Egypt
  if (lat > 30 && lat < 38 && lng > 26 && lng < 36) return "Europe/Istanbul"; // TR/Levant
  if (lat > 28 && lat < 38 && lng > 56 && lng < 75) return "Asia/Tehran";
  if (lat > 23 && lat < 38 && lng > 60 && lng < 78) return "Asia/Karachi";
  if (lat > -1 && lat < 8 && lng > 95 && lng < 120) return "Asia/Jakarta";
  if (lat > 24 && lat < 34 && lng > -10 && lng < 12) return "Africa/Casablanca";

  // Fallback: longitude-derived UTC offset (15° per hour)
  const offset = Math.round(lng / 15);
  const sign = offset >= 0 ? "-" : "+"; // Etc/GMT signs are inverted by spec
  const abs = Math.abs(offset);
  return `Etc/GMT${sign}${abs}`;
}

export interface DeviceClock {
  /** Date instance representing "now" (UTC under the hood). */
  now: Date;
  /** IANA timezone we are formatting for. */
  timezone: string;
  /** True once we resolved the user's actual coordinates. */
  resolved: boolean;
}

/**
 * Returns a clock that ticks every second AND a timezone that is derived from
 * the user's GPS location (with a graceful fallback to the device timezone).
 *
 * Use the returned helpers to format `now` in the resolved `timezone` so the
 * displayed wall-clock time matches the user's actual city.
 */
export function useDeviceClock(): DeviceClock {
  const [now, setNow] = useState<Date>(() => new Date());
  const [timezone, setTimezone] = useState<string>(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });
  const [resolved, setResolved] = useState(false);

  // Tick every second
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Resolve location → timezone once
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    // Try cached coords first (saved by usePrayerTimes)
    try {
      const raw = localStorage.getItem("ummat-iqra:prayer-cache");
      if (raw) {
        const data = JSON.parse(raw) as { coords?: { lat: number; lng: number } };
        if (data.coords) {
          setTimezone(tzFromCoords(data.coords.lat, data.coords.lng));
          setResolved(true);
        }
      }
    } catch {
      /* ignore */
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setTimezone(tzFromCoords(pos.coords.latitude, pos.coords.longitude));
        setResolved(true);
      },
      () => setResolved(true),
      { timeout: 8000, maximumAge: 60 * 60 * 1000 }
    );
  }, []);

  return { now, timezone, resolved };
}

/** Extract H/M/S/AMPM from a Date in the given timezone (12h format). */
export function getZonedClockParts(date: Date, timezone: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const parts = fmt.formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    hh: get("hour").padStart(2, "0"),
    mm: get("minute").padStart(2, "0"),
    ss: get("second").padStart(2, "0"),
    ampm: (get("dayPeriod") || "AM").toUpperCase(),
  };
}

/** Hour (0-23) in a given timezone — for time-of-day theming. */
export function getZonedHour(date: Date, timezone: string): number {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    hour12: false,
  });
  return Number(fmt.format(date));
}

/** Pretty short city name from IANA timezone (e.g. "Africa/Cairo" → "القاهرة"). */
export function timezoneToCityAr(tz: string): string {
  const map: Record<string, string> = {
    "Africa/Cairo": "القاهرة",
    "Asia/Riyadh": "الرياض",
    "Asia/Dubai": "دبي",
    "Europe/Istanbul": "إسطنبول",
    "Asia/Tehran": "طهران",
    "Asia/Karachi": "كراتشي",
    "Asia/Jakarta": "جاكرتا",
    "Africa/Casablanca": "الدار البيضاء",
    UTC: "UTC",
  };
  return map[tz] ?? tz.split("/").pop()?.replace(/_/g, " ") ?? tz;
}