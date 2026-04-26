import type { ReactNode } from "react";

/**
 * Pure SVG luxury icons for feature cards — gold gradient, glow,
 * crafted to feel like the reference mockup (Quran book, prayer beads,
 * compass/Kaaba, calendar, tasbeeh counter, praying hands).
 */

function GoldDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="oklch(0.95 0.16 90)" />
        <stop offset="50%" stopColor="oklch(0.82 0.15 80)" />
        <stop offset="100%" stopColor="oklch(0.55 0.12 60)" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="oklch(0.82 0.14 85 / 0.4)" />
        <stop offset="100%" stopColor="oklch(0.82 0.14 85 / 0)" />
      </radialGradient>
      <filter id={`${id}-shadow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
    </defs>
  );
}

function IconShell({ id, children }: { id: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 gold-glow">
      <GoldDefs id={id} />
      <circle cx="40" cy="40" r="38" fill={`url(#${id}-glow)`} />
      {children}
    </svg>
  );
}

export function QuranIcon() {
  const id = "quran-icon";
  return (
    <IconShell id={id}>
      {/* Stand */}
      <path d="M22 56 L40 50 L58 56 L40 62 Z" fill={`url(#${id}-gold)`} opacity="0.6" />
      <path d="M28 56 L28 64 L40 67 L52 64 L52 56" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.5" />
      {/* Open book */}
      <path
        d="M18 30 Q40 22 62 30 L62 52 Q40 46 18 52 Z"
        fill={`url(#${id}-gold)`}
        opacity="0.9"
      />
      <path d="M40 26 L40 49" stroke="oklch(0.18 0.025 165)" strokeWidth="1.5" />
      {/* Calligraphy lines */}
      <path d="M24 35 L36 34" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
      <path d="M24 39 L36 38" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
      <path d="M24 43 L34 42" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
      <path d="M44 34 L56 35" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
      <path d="M44 38 L56 39" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
      <path d="M46 42 L56 43" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.6" />
    </IconShell>
  );
}

export function TasbeehIcon() {
  const id = "tasbeeh-icon";
  return (
    <IconShell id={id}>
      {/* Beads ring */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = 40 + Math.cos(a) * 18;
        const y = 36 + Math.sin(a) * 18;
        return <circle key={i} cx={x} cy={y} r="3" fill={`url(#${id}-gold)`} />;
      })}
      {/* Tassel */}
      <circle cx="40" cy="58" r="3.5" fill={`url(#${id}-gold)`} />
      <path d="M40 61 L38 70 M40 61 L40 71 M40 61 L42 70" stroke={`url(#${id}-gold)`} strokeWidth="1.2" strokeLinecap="round" />
    </IconShell>
  );
}

export function QiblaIcon() {
  const id = "qibla-icon";
  return (
    <IconShell id={id}>
      {/* Outer compass ring */}
      <circle cx="40" cy="40" r="22" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="1.5" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const x1 = 40 + Math.cos(a) * 22;
        const y1 = 40 + Math.sin(a) * 22;
        const x2 = 40 + Math.cos(a) * 26;
        const y2 = 40 + Math.sin(a) * 26;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={`url(#${id}-gold)`} strokeWidth="1.2" />;
      })}
      {/* Kaaba in center */}
      <rect x="33" y="34" width="14" height="14" fill={`url(#${id}-gold)`} />
      <rect x="33" y="38" width="14" height="2" fill="oklch(0.18 0.025 165)" />
      {/* Needle */}
      <path d="M40 22 L36 40 L40 36 L44 40 Z" fill={`url(#${id}-gold)`} />
    </IconShell>
  );
}

export function CalendarIcon() {
  const id = "cal-icon";
  return (
    <IconShell id={id}>
      <rect x="20" y="22" width="40" height="38" rx="3" fill={`url(#${id}-gold)`} opacity="0.9" />
      <rect x="20" y="22" width="40" height="9" rx="3" fill="oklch(0.55 0.12 60)" />
      <rect x="26" y="18" width="3" height="9" rx="1" fill={`url(#${id}-gold)`} />
      <rect x="51" y="18" width="3" height="9" rx="1" fill={`url(#${id}-gold)`} />
      {/* Grid */}
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, c) => (
          <rect
            key={`${r}-${c}`}
            x={24 + c * 6.5}
            y={35 + r * 6}
            width="4"
            height="4"
            rx="0.6"
            fill="oklch(0.18 0.025 165)"
            opacity="0.5"
          />
        ))
      )}
    </IconShell>
  );
}

export function AthkarIcon() {
  const id = "athkar-icon";
  return (
    <IconShell id={id}>
      {/* Lantern */}
      <rect x="32" y="20" width="16" height="3" fill={`url(#${id}-gold)`} />
      <path d="M28 24 L52 24 L48 56 L32 56 Z" fill={`url(#${id}-gold)`} opacity="0.85" />
      {/* Decorative cuts */}
      <path d="M34 30 L46 30 M34 38 L46 38 M34 46 L46 46" stroke="oklch(0.18 0.025 165)" strokeWidth="0.8" opacity="0.5" />
      {/* Crescent inside */}
      <path d="M38 38 a4 4 0 1 0 4 4 a3 3 0 1 1 -4 -4" fill="oklch(0.95 0.16 90)" />
      <rect x="34" y="56" width="12" height="4" fill={`url(#${id}-gold)`} />
      <circle cx="40" cy="62" r="2" fill={`url(#${id}-gold)`} />
    </IconShell>
  );
}

export function DuaaIcon() {
  const id = "duaa-icon";
  return (
    <IconShell id={id}>
      {/* Praying hands */}
      <path d="M28 56 Q26 38 32 28 Q34 26 36 28 Q38 38 38 56 Z" fill={`url(#${id}-gold)`} />
      <path d="M52 56 Q54 38 48 28 Q46 26 44 28 Q42 38 42 56 Z" fill={`url(#${id}-gold)`} />
      <path d="M38 32 L42 32" stroke="oklch(0.18 0.025 165)" strokeWidth="1" opacity="0.4" />
      {/* Light rays above */}
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={i}
          x1={40}
          y1={20}
          x2={40 + (i - 2) * 6}
          y2={10}
          stroke={`url(#${id}-gold)`}
          strokeWidth="0.8"
          opacity={0.7}
        />
      ))}
    </IconShell>
  );
}

export function NasheedIcon() {
  const id = "nash-icon";
  return (
    <IconShell id={id}>
      {/* Note */}
      <circle cx="32" cy="52" r="6" fill={`url(#${id}-gold)`} />
      <path d="M38 52 L38 22 L58 18 L58 30" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="32" r="6" fill={`url(#${id}-gold)`} />
      {/* Sound waves */}
      <path d="M22 30 Q18 40 22 50" stroke={`url(#${id}-gold)`} strokeWidth="1" fill="none" opacity="0.5" />
    </IconShell>
  );
}
