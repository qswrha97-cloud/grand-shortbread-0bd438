import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { getGreeting, getHijriDate } from "@/lib/hijri";
import { getTimeOfDay } from "@/lib/time-of-day";
import { getZonedClockParts, getZonedHour, useDeviceClock } from "@/lib/device-clock";

export function LuxuryClock() {
  const { now, timezone, resolved } = useDeviceClock();
  const hour = getZonedHour(now, timezone);
  const proxy = new Date(now);
  proxy.setHours(hour, now.getMinutes(), now.getSeconds(), 0);
  const hijri = getHijriDate(now);
  const greeting = getGreeting(proxy);
  const time = getTimeOfDay(proxy);
  const { hh, mm, ampm } = getZonedClockParts(now, timezone);
  const secAngle = (now.getSeconds() + now.getMilliseconds() / 1000) * 6;
  const Icon = time === "dawn" ? Sunrise : time === "day" ? Sun : time === "dusk" ? Sunset : Moon;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[clamp(210px,48svh,248px)] animate-scale-in drop-shadow-[0_30px_38px_hsl(0_0%_0%/0.68)]">
      <svg viewBox="0 0 340 340" className="absolute inset-0 h-full w-full" style={{ animation: "spin 120s linear infinite" }}>
        <defs><linearGradient id="clockGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="hsl(var(--gold-bright))" /><stop offset="50%" stopColor="hsl(var(--gold))" /><stop offset="100%" stopColor="hsl(34 82% 42%)" /></linearGradient></defs>
        <g transform="translate(170 170)">
          {Array.from({ length: 32 }).map((_, i) => { const a = (i / 32) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 164} ${Math.sin(a) * 164} L${Math.cos(a + Math.PI / 32) * 132} ${Math.sin(a + Math.PI / 32) * 132} L${Math.cos(a + Math.PI / 16) * 164} ${Math.sin(a + Math.PI / 16) * 164}`} fill="none" stroke="url(#clockGold)" strokeWidth="0.65" opacity="0.55" />; })}
          <circle r="160" fill="none" stroke="url(#clockGold)" strokeWidth="2.8" opacity="0.92" />
          <circle r="146" fill="none" stroke="url(#clockGold)" strokeWidth="1" opacity="0.7" />
          <circle r="124" fill="none" stroke="url(#clockGold)" strokeWidth="0.6" opacity="0.42" />
        </g>
      </svg>
      <div className="absolute inset-[12%] rounded-full real-clock-face" />
      <svg viewBox="0 0 340 340" className="absolute inset-0 h-full w-full">
        {Array.from({ length: 60 }).map((_, i) => <line key={i} x1="170" y1="40" x2="170" y2={i % 5 === 0 ? 52 : 47} stroke="hsl(var(--gold-bright))" strokeWidth={i % 5 === 0 ? 2.2 : 1} strokeLinecap="round" opacity={i % 5 === 0 ? 0.95 : 0.55} style={{ transformOrigin: "170px 170px", transform: `rotate(${i * 6}deg)` }} />)}
        <line x1="170" y1="20" x2="170" y2="38" stroke="hsl(var(--gold-bright))" strokeWidth="3" strokeLinecap="round" style={{ transformOrigin: "170px 170px", transform: `rotate(${secAngle}deg)` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="mb-0.5 text-[11px] font-black text-foreground drop-shadow-[0_2px_8px_hsl(0_0%_0%/0.75)]">{hijri.weekday}</div>
        <div className="mb-1 font-quran text-xs font-bold text-gold-bright">{hijri.formatted}</div>
        <div className="font-mono text-5xl font-black tracking-wide text-gradient-gold tabular-nums drop-shadow-[0_4px_18px_hsl(var(--gold)/0.62)]">{hh}:{mm}</div>
        <div className="mt-0.5 text-[11px] font-bold text-gold-bright">{ampm}</div>
        <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-gold-bright"><Icon className="h-3.5 w-3.5" />{greeting.text}</div>
        <div className="text-[9px] font-bold text-foreground/85">تقبل الله طاعتك</div>
      </div>
    </div>
  );
}
