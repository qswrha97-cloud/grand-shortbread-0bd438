import { useEffect, type ReactNode } from "react";
import { Bell, Heart, Home, Music, Settings } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { AmbientBackground } from "./AmbientBackground";

const items = [
  { to: "/settings", label: "الإعدادات", icon: Settings },
  { to: "/notifications", label: "الإشعارات", icon: Bell, badge: 3 },
  { to: "/", label: "الرئيسية", icon: Home, center: true },
  { to: "/favorites", label: "المفضلة", icon: Heart },
  { to: "/nasheed", label: "الأناشيد", icon: Music },
];

export function PageShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const home = pathname === "/";
  useEffect(() => {
    document.documentElement.dataset.theme = localStorage.getItem("ummat-iqra:theme") || "emerald";
  }, []);
  return (
    <main className={`relative text-foreground ${home ? "h-[100svh] overflow-hidden pb-20" : "min-h-screen pb-24"}`}>
      <AmbientBackground />
      <div className={`relative z-10 mx-auto max-w-md ${home ? "h-[calc(100svh-5rem)] overflow-hidden px-2.5 pt-2" : "px-4 pt-6"}`}>{children}</div>
      <nav className="fixed inset-x-0 bottom-0 z-50" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="absolute inset-x-0 bottom-0 h-20 glass-deep border-t border-primary/20" />
        <ul className="relative mx-auto flex max-w-md items-end justify-around px-1.5 py-1.5">
          {items.map(({ to, label, icon: Icon, center, badge }) => {
            const active = center ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
            if (center) {
              return (
                <li key={to} className="-mt-5 text-center">
                  <Link to={to} className="press real-card relative flex h-16 w-16 items-center justify-center rounded-2xl border-primary/50 shadow-gold-lg pulse-gold" aria-label={label}>
                    <Home className="h-8 w-8 text-gold-bright" />
                  </Link>
                  <div className="mt-1 text-[9px] font-bold text-gold">{label}</div>
                </li>
              );
            }
            return (
              <li key={to}>
                <Link to={to} className={`press relative flex flex-col items-center gap-0.5 rounded-xl px-1.5 py-1.5 transition-all ${active ? "text-gold-bright" : "text-gold/80"}`}>
                  <Icon className="h-4.5 w-4.5" />
                  {badge && <span className="absolute right-0 top-0 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gradient-gold text-[9px] font-black text-primary-foreground">{badge}</span>}
                  <span className="text-[9px] font-medium leading-none">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </main>
  );
}

export function SmallBottomAction() {
  return <Heart className="h-4 w-4" />;
}
