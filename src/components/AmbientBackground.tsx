import { useEffect, useMemo, useState } from "react";
import { getTimeOfDay } from "@/lib/time-of-day";
import mosqueBackground from "@/assets/realistic-mosque-background.jpg";

export function AmbientBackground() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const stars = useMemo(() => Array.from({ length: 45 }).map((_, id) => ({ id, x: Math.random() * 100, y: Math.random() * 45, r: Math.random() * 1.1 + 0.3, delay: Math.random() * 3, dur: 2 + Math.random() * 3 })), []);
  const time = mounted ? getTimeOfDay() : "night";
  const overlay = time === "dawn"
    ? "linear-gradient(180deg, hsl(42 68% 16% / .14), hsl(154 62% 5% / .38))"
    : time === "day"
      ? "linear-gradient(180deg, hsl(156 46% 16% / .16), hsl(154 62% 5% / .34))"
      : time === "dusk"
        ? "linear-gradient(180deg, hsl(35 68% 16% / .16), hsl(154 62% 5% / .4))"
        : "linear-gradient(180deg, hsl(156 58% 5% / .22), hsl(154 64% 3% / .52))";

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-cover bg-center contrast-125 saturate-150 brightness-110" style={{ backgroundImage: `url(${mosqueBackground})` }} />
      <div className="absolute inset-0" style={{ background: overlay }} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="ambientGold" cx="76%" cy="20%" r="45%"><stop offset="0%" stopColor="hsl(var(--gold) / .16)" /><stop offset="100%" stopColor="hsl(var(--gold) / 0)" /></radialGradient>
          <radialGradient id="ambientEmerald" cx="18%" cy="62%" r="50%"><stop offset="0%" stopColor="hsl(var(--emerald) / .12)" /><stop offset="100%" stopColor="hsl(var(--emerald) / 0)" /></radialGradient>
        </defs>
        <rect width="100" height="100" fill="url(#ambientGold)" />
        <rect width="100" height="100" fill="url(#ambientEmerald)" />
        {(time === "night" || time === "dawn") && stars.map((star) => <circle key={star.id} cx={star.x} cy={star.y} r={star.r} fill="white" opacity=".55" style={{ animation: `twinkle ${star.dur}s ease-in-out ${star.delay}s infinite` }} />)}
      </svg>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 42%, hsl(166 60% 3% / .34) 100%)" }} />
    </div>
  );
}
