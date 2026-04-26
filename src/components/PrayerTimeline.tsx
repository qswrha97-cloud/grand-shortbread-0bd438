import { CloudSun, Hourglass, MapPin, Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useEffect, useState } from "react";
import type { PrayerKey } from "@/lib/prayer";
import type { PrayerTimes } from "adhan";

const items: Array<{ key: PrayerKey; label: string; Icon: typeof Sun }> = [
  { key: "fajr", label: "الفجر", Icon: Moon },
  { key: "sunrise", label: "الشروق", Icon: Sunrise },
  { key: "dhuhr", label: "الظهر", Icon: Sun },
  { key: "asr", label: "العصر", Icon: CloudSun },
  { key: "maghrib", label: "المغرب", Icon: Sunset },
  { key: "isha", label: "العشاء", Icon: Moon },
];

function formatTime(date: Date | null) {
  if (!date) return "--:--";
  return date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", hour12: true }).replace(" ص", "").replace(" م", "");
}

function countdown(target: Date | null) {
  if (!target) return "--:--:--";
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return "00:00:00";
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function PrayerTimeline({ times, next, city, loading }: { times: PrayerTimes | null; next: { name: string; time: Date } | null; city: string; loading: boolean }) {
  const [, refresh] = useState(0);
  useEffect(() => { const id = setInterval(() => refresh((value) => value + 1), 1000); return () => clearInterval(id); }, []);
  return (
    <section className="glass-deep mb-2 rounded-2xl p-2 shadow-deep animate-fade-up stagger-2">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1 text-[10px] font-bold text-gold"><MapPin className="h-3 w-3" />{loading ? "..." : city}</div>
        <h2 className="font-display text-sm font-black tracking-wider text-foreground drop-shadow-[0_3px_12px_hsl(0_0%_0%/0.7)]">مواقيت الصلاة</h2>
      </div>
      <div className="mb-1.5 grid grid-cols-6 gap-1">
        {items.map(({ key, label, Icon }) => {
          const time = times ? (times[key] as Date) : null;
          const active = next?.name === label;
          return <div key={key} className={`press flex min-w-0 flex-col items-center gap-0.5 rounded-xl px-0.5 py-1 ${active ? "bg-emerald-deep/70 ring-1 ring-primary shadow-gold pulse-gold" : "bg-background/20"}`}><span className={`text-[9px] font-black leading-none ${active ? "text-gold-bright" : "text-foreground/90"}`}>{label}</span><span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-deep/55 shadow-[inset_0_1px_0_hsl(var(--gold-bright)/0.18)]"><Icon className="h-4 w-4 text-gold-bright" strokeWidth={1.8} /></span><span className="font-mono text-[9px] font-black leading-none text-foreground tabular-nums">{formatTime(time)}</span></div>;
        })}
      </div>
      <div className="flex items-center justify-between rounded-xl border border-primary/35 bg-emerald-deep/55 px-2 py-1.5 shadow-[inset_0_1px_0_hsl(var(--gold-bright)/0.14)]">
        <div className="flex items-center gap-1.5 text-[10px]"><span className="font-black text-foreground">الصلاة القادمة</span><span className="h-4 w-px bg-primary/35" /><span className="font-bold text-gold-bright">{next?.name ?? "—"}</span></div>
        <div className="flex items-center gap-1"><span className="font-mono text-xs font-black tracking-wider text-gold-bright tabular-nums">{countdown(next?.time ?? null)}</span><Hourglass className="h-3.5 w-3.5 text-gold" /></div>
      </div>
    </section>
  );
}
