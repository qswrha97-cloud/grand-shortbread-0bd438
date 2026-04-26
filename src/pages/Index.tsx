import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Bell, BookOpen, CalendarDays, Check, ChevronDown, Compass, Heart, Loader2, MapPin, Menu, Moon, Music, Pause, Play, RotateCcw, Search, Settings, Share2, Sun } from "lucide-react";
import athkar from "@/data/athkar.json";
import surahs from "@/data/surahs.json";
import nasheeds from "@/data/nasheeds.json";
import { PageShell } from "@/components/PageShell";
import { LuxuryClock } from "@/components/LuxuryClock";
import { PrayerTimeline } from "@/components/PrayerTimeline";
import quranIcon from "@/assets/gold-icon-quran.png";
import athkarIcon from "@/assets/gold-icon-athkar.png";
import calendarIcon from "@/assets/gold-icon-calendar.png";
import qiblaIcon from "@/assets/gold-icon-qibla.png";
import tasbeehIcon from "@/assets/gold-icon-tasbeeh.png";
import duaaIcon from "@/assets/gold-icon-duaa.png";
import { usePrayerTimes } from "@/lib/prayer";
import { fetchSurahWithTafsir, stripLeadingBasmala, type SurahWithTafsir } from "@/lib/quran";
import { getGregorianDate, getHijriDate, getUpcomingHijriDays, HIJRI_MONTHS } from "@/lib/hijri";

type AthkarType = "morning" | "evening";
type Reciter = { id: string; name: string; server: string };
type Nasheed = { id: string; title: string; artist: string; url: string };
type ThemeId = "emerald" | "royal" | "midnight" | "classic";

const appThemes: Array<{ id: ThemeId; name: string; description: string; swatches: string[] }> = [
  { id: "emerald", name: "الزمردي الداكن", description: "الأقرب للصورة المرجعية", swatches: ["hsl(158 52% 6%)", "hsl(151 58% 26%)", "hsl(43 86% 61%)"] },
  { id: "royal", name: "الفاخر الملكي", description: "أخضر أعمق وذهب أقوى", swatches: ["hsl(166 62% 5%)", "hsl(164 52% 9%)", "hsl(41 92% 58%)"] },
  { id: "midnight", name: "ليل المدينة", description: "داكن بلمسة زرقاء هادئة", swatches: ["hsl(202 50% 5%)", "hsl(174 50% 24%)", "hsl(42 84% 60%)"] },
  { id: "classic", name: "الكلاسيكي الذهبي", description: "دفء تراثي راقٍ", swatches: ["hsl(42 26% 8%)", "hsl(134 34% 22%)", "hsl(40 88% 60%)"] },
];

const reciters: Reciter[] = [
  { id: "afasy", name: "مشاري العفاسي", server: "https://server8.mp3quran.net/afs/" },
  { id: "abdulbasit", name: "عبد الباسط عبد الصمد", server: "https://server7.mp3quran.net/basit/" },
  { id: "sudais", name: "عبد الرحمن السديس", server: "https://server11.mp3quran.net/sds/" },
  { id: "minshawi", name: "محمد صديق المنشاوي", server: "https://server10.mp3quran.net/minsh/" },
];

const quranAudioUrl = (reciter: Reciter, surahNumber: number) => `${reciter.server}${String(surahNumber).padStart(3, "0")}.mp3`;

function Shell({ children }: { children: React.ReactNode }) {
  return <PageShell>{children}</PageShell>;
}

function BackHeader({ title }: { title: string }) {
  return (
    <header className="mb-5 flex items-center gap-3">
      <Link to="/" className="glass rounded-full p-2" aria-label="العودة"><ArrowRight className="h-5 w-5 text-gold" /></Link>
      <h1 className="flex-1 text-xl font-bold text-gradient-gold">{title}</h1>
    </header>
  );
}

export default function Index() {
  const hijri = getHijriDate();
  const { times, next, city, loading } = usePrayerTimes();
  return (
    <Shell>
      <header className="mb-1.5 animate-fade-up">
        <div className="mb-1 flex items-center justify-between">
          <button className="glass-deep flex h-9 w-9 items-center justify-center rounded-full border-primary/30 text-gold-bright shadow-gold" aria-label="القائمة"><Menu className="h-5 w-5" /></button>
          <div className="text-center">
            <h1 className="font-display text-3xl font-extrabold leading-none text-gradient-gold drop-shadow-[0_5px_16px_hsl(0_0%_0%/0.72)]">أُمَّة اقرأ</h1>
            <p className="text-[11px] font-bold leading-tight text-gold-bright">نور الإيمان في قلبك</p>
          </div>
          <Link to="/notifications" className="glass-deep relative flex h-9 w-9 items-center justify-center rounded-full border-primary/30 text-gold-bright shadow-gold" aria-label="الإشعارات"><Bell className="h-5 w-5" /><span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gradient-gold text-[9px] font-black text-primary-foreground">3</span></Link>
        </div>
        <div className="flex items-center justify-center gap-1.5 text-[9px] font-bold leading-none text-gold/80"><Moon className="h-3 w-3 text-gold-bright" />{hijri.weekday} · {hijri.formatted}</div>
      </header>

      <section className="mb-1.5"><LuxuryClock /></section>
      <PrayerTimeline times={times} next={next} city={city} loading={loading} />

      <section className="grid grid-cols-3 gap-1.5">
        <Feature to="/quran" title="القرآن الكريم" subtitle="اقرأ واستمع وتدبّر" icon={quranIcon} />
        <Feature to="/qibla" title="القبلة" subtitle="اعرف اتجاه القبلة" icon={qiblaIcon} />
        <Feature to="/athkar/morning" title="الأذكار" subtitle="أذكار الصباح والمساء" icon={athkarIcon} />
        <Feature to="/calendar" title="التقويم الهجري" subtitle="التاريخ والمناسبات" icon={calendarIcon} />
        <Feature to="/tasbeeh" title="السبحة" subtitle="سبّح بكل سهولة" icon={tasbeehIcon} />
        <Feature to="/duaa" title="دعاء اليوم" subtitle="دعاء لكل يوم" icon={duaaIcon} />
      </section>
    </Shell>
  );
}

function Feature({ to, title, subtitle, icon }: { to: string; title: string; subtitle: string; icon: string }) {
  return (
    <Link to={to} className="group press hover-lift real-card relative flex h-[86px] flex-col items-center overflow-hidden rounded-xl p-1 text-center animate-fade-up">
      <div className="absolute inset-x-3 top-2 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      <div className="absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100"><div className="absolute inset-0 bg-radial-gold opacity-70" /></div>
      <div className="relative z-10 mb-0.5 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-deep/30 shadow-[inset_0_1px_0_hsl(var(--gold-bright)/0.22),0_16px_32px_-18px_hsl(0_0%_0%/0.9)]">
        <img src={icon} alt="" loading="lazy" width={1024} height={1024} className="h-12 w-12 scale-125 object-contain mix-blend-screen brightness-125 contrast-125 drop-shadow-[0_0_18px_hsl(var(--gold)/0.65)] transition-transform duration-300 group-hover:scale-[1.34]" />
      </div>
      <h2 className="relative z-10 max-w-full font-display text-[11px] font-black leading-tight text-gradient-gold drop-shadow-[0_2px_8px_hsl(0_0%_0%/0.75)]">{title}</h2>
      <p className="relative z-10 line-clamp-1 max-w-full text-[8px] font-bold leading-tight text-foreground/85">{subtitle}</p>
    </Link>
  );
}

export function QuranIndex() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => surahs.filter((s) => s.name.includes(query) || s.englishName.toLowerCase().includes(query.toLowerCase()) || String(s.number) === query.trim()), [query]);
  return (
    <Shell>
      <BackHeader title="القرآن الكريم" />
      <label className="glass mb-4 flex items-center gap-2 rounded-xl px-4 py-3">
        <Search className="h-4 w-4 text-gold" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground" placeholder="ابحث باسم السورة أو رقمها" />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        {filtered.map((surah) => (
          <Link key={surah.number} to={`/quran/${surah.number}`} className="glass flex items-center gap-3 rounded-lg p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/15 text-sm font-bold text-gold">{surah.number}</span>
            <span className="flex-1"><span className="block font-quran text-xl">{surah.name}</span><span className="text-xs text-muted-foreground">{surah.numberOfAyahs} آية · {surah.revelationType === "Meccan" ? "مكية" : "مدنية"}</span></span>
          </Link>
        ))}
      </div>
    </Shell>
  );
}

export function SurahPage() {
  const { number = "1" } = useParams();
  const surahNumber = Number(number);
  const meta = surahs.find((surah) => surah.number === surahNumber);
  const [data, setData] = useState<SurahWithTafsir | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTafsir, setShowTafsir] = useState(true);
  const [openTafsir, setOpenTafsir] = useState<Set<number>>(new Set());
  const [reciter, setReciter] = useState(reciters[0]);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetchSurahWithTafsir(surahNumber).then((payload) => alive && setData(payload)).catch(() => alive && setError("تعذّر تحميل السورة. تأكد من الاتصال بالإنترنت." )).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [surahNumber]);

  const tafsirMap = useMemo(() => new Map(data?.tafsir.map((item) => [item.numberInSurah, item.text]) ?? []), [data]);
  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); setPlaying(false); return; }
    try { await audio.play(); setPlaying(true); } catch { setError("تعذّر تشغيل التلاوة، جرّب قارئاً آخر"); }
  };

  if (!meta) return <Shell><BackHeader title="السورة غير موجودة" /></Shell>;

  return (
    <Shell>
      <BackHeader title={meta.name} />
      <section className="glass mb-4 rounded-xl p-5 text-center">
        <h1 className="font-quran text-4xl text-gradient-gold">{meta.name}</h1>
        <p className="mt-2 text-xs text-muted-foreground">{meta.numberOfAyahs} آية · {meta.revelationType === "Meccan" ? "مكية" : "مدنية"}</p>
      </section>
      <section className="glass mb-4 flex flex-wrap items-center gap-2 rounded-xl p-3">
        <button onClick={toggleAudio} className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-gold text-primary-foreground" aria-label={playing ? "إيقاف" : "تشغيل"}>{playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
        <select value={reciter.id} onChange={(event) => setReciter(reciters.find((item) => item.id === event.target.value) ?? reciters[0])} className="min-w-0 flex-1 rounded-md border border-border bg-secondary px-3 py-2 text-sm">
          {reciters.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button onClick={() => setShowTafsir((value) => !value)} className="rounded-md bg-primary/15 px-3 py-2 text-xs font-bold text-gold">تفسير</button>
        <audio ref={audioRef} src={quranAudioUrl(reciter, surahNumber)} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} />
      </section>
      {loading && <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gold" /></div>}
      {error && <p className="py-6 text-center text-sm text-destructive">{error}</p>}
      {data && (
        <div className="space-y-3">
          {surahNumber !== 1 && surahNumber !== 9 && <div className="py-3 text-center font-quran text-2xl text-gradient-gold">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>}
          {data.surah.ayahs.map((ayah) => {
            const tafsir = tafsirMap.get(ayah.numberInSurah);
            const open = openTafsir.has(ayah.numberInSurah);
            return (
              <article key={ayah.number} className="glass rounded-xl p-4">
                <p className="text-right font-quran text-2xl leading-[2.5] text-foreground">{stripLeadingBasmala(ayah.text, surahNumber, ayah.numberInSurah)} <span className="mx-1 inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-primary/60 px-2 text-sm text-gold">{ayah.numberInSurah}</span></p>
                {showTafsir && tafsir && <div className="mt-3 border-t border-border pt-3"><button onClick={() => setOpenTafsir((prev) => { const next = new Set(prev); next.has(ayah.numberInSurah) ? next.delete(ayah.numberInSurah) : next.add(ayah.numberInSurah); return next; })} className="flex items-center gap-1 text-xs font-bold text-gold"><ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />التفسير الميسّر</button>{open && <p className="mt-2 text-sm leading-7 text-muted-foreground">{tafsir}</p>}</div>}
              </article>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

export function AthkarPage() {
  const { type = "morning" } = useParams();
  const athkarType: AthkarType = type === "evening" ? "evening" : "morning";
  const list = athkar[athkarType];
  const [counts, setCounts] = useState(() => list.map(() => 0));
  useEffect(() => setCounts(list.map(() => 0)), [list]);
  return (
    <Shell>
      <header className="mb-5 flex items-center gap-3">
        <Link to="/" className="glass rounded-full p-2"><ArrowRight className="h-5 w-5 text-gold" /></Link>
        <h1 className="flex-1 text-xl font-bold text-gradient-gold">{athkarType === "morning" ? "أذكار الصباح" : "أذكار المساء"}</h1>
        <Link to={`/athkar/${athkarType === "morning" ? "evening" : "morning"}`} className="rounded-md bg-primary/15 px-3 py-2 text-xs font-bold text-gold">{athkarType === "morning" ? "المساء" : "الصباح"}</Link>
        <button onClick={() => setCounts(list.map(() => 0))} className="glass rounded-full p-2" aria-label="إعادة"><RotateCcw className="h-5 w-5 text-gold" /></button>
      </header>
      <ul className="space-y-3">
        {list.map((zikr, index) => {
          const done = counts[index] >= zikr.count;
          return <li key={`${zikr.text}-${index}`} onClick={() => setCounts((prev) => prev.map((value, i) => i === index ? Math.min(value + 1, zikr.count) : value))} className={`glass cursor-pointer rounded-xl p-4 ${done ? "opacity-65" : ""}`}><p className="font-quran text-xl leading-10">{zikr.text}</p>{zikr.fadl && <p className="mt-2 border-r-2 border-primary pr-3 text-xs leading-6 text-muted-foreground">{zikr.fadl}</p>}<div className="mt-3 flex items-center justify-between text-sm"><span className="text-muted-foreground">اضغط للعدّ</span><span className="flex items-center gap-2 font-bold text-gold">{done && <Check className="h-4 w-4" />}{counts[index]} / {zikr.count}</span></div></li>;
        })}
      </ul>
    </Shell>
  );
}

export function HijriCalendarPage() {
  const today = getHijriDate();
  const days = getUpcomingHijriDays(35);
  return (
    <Shell>
      <BackHeader title="التقويم الهجري" />
      <section className="glass mb-5 rounded-xl p-6 text-center shadow-gold">
        <p className="text-sm text-gold">{today.weekday}</p>
        <div className="mt-2 text-7xl font-bold text-gradient-gold">{today.day}</div>
        <h1 className="mt-2 text-xl font-bold text-gold-bright">{today.monthName} {today.year} هـ</h1>
        <p className="mt-2 text-xs text-muted-foreground">{getGregorianDate()}</p>
        {today.event && <p className="mt-3 rounded-md bg-primary/15 px-3 py-2 text-sm font-bold text-gold">{today.event}</p>}
      </section>
      <section className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {HIJRI_MONTHS.map((month, index) => <span key={month} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${today.month === index + 1 ? "bg-gradient-gold text-primary-foreground" : "glass text-muted-foreground"}`}>{month}</span>)}
      </section>
      <section className="space-y-2">
        {days.map(({ offset, hijri, gregorian }) => <div key={offset} className={`glass flex items-center gap-3 rounded-lg p-3 ${offset === 0 ? "border-primary" : ""}`}><span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-lg font-bold text-gold">{hijri.day}</span><span className="flex-1"><span className="block text-sm font-bold">{hijri.event ?? hijri.monthName}</span><span className="text-xs text-muted-foreground">{gregorian} · {hijri.formatted}</span></span></div>)}
      </section>
    </Shell>
  );
}


const KAABA = { lat: 21.4225, lng: 39.8262 };
const tasbeehPhrases = [
  { ar: "سُبْحَانَ اللَّه", target: 33 },
  { ar: "الْحَمْدُ لِلَّه", target: 33 },
  { ar: "اللَّهُ أَكْبَر", target: 34 },
  { ar: "لَا إِلَهَ إِلَّا اللَّه", target: 100 },
  { ar: "أَسْتَغْفِرُ اللَّه", target: 100 },
];
const duaList = [
  { text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", ref: "البقرة: 201" },
  { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى", ref: "رواه مسلم" },
  { text: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", ref: "دعاء مأثور" },
  { text: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ", ref: "رواه أبو داود" },
  { text: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً", ref: "آل عمران: 8" },
];

function qiblaBearing(lat: number, lng: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const toDeg = (value: number) => (value * 180) / Math.PI;
  const lat1 = toRad(lat);
  const lat2 = toRad(KAABA.lat);
  const deltaLng = toRad(KAABA.lng - lng);
  const y = Math.sin(deltaLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function distanceToKaaba(lat: number, lng: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(KAABA.lat - lat);
  const dLng = toRad(KAABA.lng - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function QiblaPage() {
  const [bearing, setBearing] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("الموقع غير مدعوم في هذا الجهاز");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setBearing(qiblaBearing(latitude, longitude));
        setDistance(distanceToKaaba(latitude, longitude));
      },
      () => setError("لم نتمكن من تحديد موقعك"),
      { timeout: 8000 }
    );
  }, []);

  return (
    <Shell>
      <BackHeader title="اتجاه القبلة" />
      {error && <p className="glass mb-4 rounded-xl p-4 text-center text-sm text-destructive">{error}</p>}
      <section className="glass flex flex-col items-center rounded-xl p-6 text-center">
        <div className="relative mb-5 flex h-72 w-72 items-center justify-center rounded-full border border-primary/50 bg-primary/5 shadow-gold">
          <div className="absolute inset-4 rounded-full border border-border" />
          <div className="absolute text-xs font-bold text-gold" style={{ top: 14 }}>شمال</div>
          <div className="absolute text-xs font-bold text-gold" style={{ bottom: 14 }}>جنوب</div>
          <div className="absolute text-xs font-bold text-gold" style={{ right: 16 }}>شرق</div>
          <div className="absolute text-xs font-bold text-gold" style={{ left: 16 }}>غرب</div>
          <div className="h-32 w-2 origin-bottom rounded-full bg-gradient-gold" style={{ transform: `rotate(${bearing ?? 0}deg) translateY(-34px)` }} />
          <Compass className="absolute h-10 w-10 text-gold" />
        </div>
        <div className="text-4xl font-bold text-gradient-gold">{bearing != null ? `${Math.round(bearing)}°` : "—"}</div>
        <p className="mt-2 text-sm text-muted-foreground">{distance != null ? `${distance.toLocaleString("ar-EG")} كم إلى مكة المكرمة` : "اسمح بتحديد الموقع لحساب الاتجاه"}</p>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="h-4 w-4 text-gold" />ضع الجهاز مسطحًا وابتعد عن المعادن لقراءة أدق.</p>
      </section>
    </Shell>
  );
}

export function TasbeehPage() {
  const [count, setCount] = useState(() => Number(localStorage.getItem("tasbeeh:count") ?? 0));
  const [total, setTotal] = useState(() => Number(localStorage.getItem("tasbeeh:total") ?? 0));
  const [phraseIndex, setPhraseIndex] = useState(() => Number(localStorage.getItem("tasbeeh:phrase") ?? 0));
  const phrase = tasbeehPhrases[phraseIndex] ?? tasbeehPhrases[0];
  const progress = Math.min((count / phrase.target) * 100, 100);

  useEffect(() => {
    localStorage.setItem("tasbeeh:count", String(count));
    localStorage.setItem("tasbeeh:total", String(total));
    localStorage.setItem("tasbeeh:phrase", String(phraseIndex));
  }, [count, total, phraseIndex]);

  const tap = () => {
    setCount((value) => value + 1);
    setTotal((value) => value + 1);
    if (localStorage.getItem("ummat-iqra:vibrate") !== "0" && navigator.vibrate) navigator.vibrate(12);
  };

  return (
    <Shell>
      <BackHeader title="السبحة" />
      <section className="glass mb-5 flex items-center justify-between gap-3 rounded-xl p-4">
        <button onClick={() => { setPhraseIndex((value) => (value + tasbeehPhrases.length - 1) % tasbeehPhrases.length); setCount(0); }} className="rounded-full bg-primary/15 p-2 text-gold"><ArrowRight className="h-5 w-5" /></button>
        <div className="text-center"><div className="font-quran text-2xl text-gradient-gold">{phrase.ar}</div><p className="text-xs text-muted-foreground">هدف: {phrase.target} مرة</p></div>
        <button onClick={() => { setPhraseIndex((value) => (value + 1) % tasbeehPhrases.length); setCount(0); }} className="rounded-full bg-primary/15 p-2 text-gold"><ChevronDown className="h-5 w-5" /></button>
      </section>
      <button onClick={tap} className="mx-auto mb-6 flex aspect-square w-72 max-w-full flex-col items-center justify-center rounded-full bg-gradient-gold text-primary-foreground shadow-gold transition active:scale-95">
        <span className="text-7xl font-bold tabular-nums">{count}</span>
        <span className="mt-2 text-xs font-bold">اضغط للتسبيح</span>
      </button>
      <div className="glass mb-4 overflow-hidden rounded-full"><div className="h-2 bg-gradient-gold" style={{ width: `${progress}%` }} /></div>
      <section className="grid grid-cols-2 gap-3"><div className="glass rounded-xl p-4 text-center"><p className="text-xs text-muted-foreground">المجموع الكلي</p><p className="mt-1 text-2xl font-bold text-gold">{total.toLocaleString("ar-EG")}</p></div><button onClick={() => setCount(0)} className="glass flex items-center justify-center gap-2 rounded-xl p-4 font-bold"><RotateCcw className="h-4 w-4 text-gold" />تصفير العدّاد</button></section>
    </Shell>
  );
}

export function DuaaPage() {
  const todayDuaa = duaList[new Date().getDate() % duaList.length];
  const [liked, setLiked] = useState(false);
  useEffect(() => setLiked(localStorage.getItem("ummat-iqra:fav-duaa") === todayDuaa.text), [todayDuaa.text]);
  const share = async () => {
    const text = `${todayDuaa.text}\n${todayDuaa.ref}`;
    if (navigator.share) await navigator.share({ title: "دعاء اليوم", text });
    else await navigator.clipboard?.writeText(text);
  };
  const toggleFavorite = () => {
    const next = !liked;
    setLiked(next);
    if (next) localStorage.setItem("ummat-iqra:fav-duaa", todayDuaa.text);
    else localStorage.removeItem("ummat-iqra:fav-duaa");
  };
  return (
    <Shell>
      <BackHeader title="دعاء اليوم" />
      <section className="glass rounded-xl p-6 text-center shadow-gold">
        <p className="mb-4 text-xs font-bold text-gold">{todayDuaa.ref}</p>
        <h1 className="font-quran text-3xl leading-[2.2] text-foreground">{todayDuaa.text}</h1>
        <div className="mt-6 flex justify-center gap-3"><button onClick={toggleFavorite} className="rounded-full bg-primary/15 p-3 text-gold"><Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} /></button><button onClick={share} className="rounded-full bg-primary/15 p-3 text-gold"><Share2 className="h-5 w-5" /></button></div>
      </section>
    </Shell>
  );
}

export function FavoritesPage() {
  const favorite = localStorage.getItem("ummat-iqra:fav-duaa");
  const item = duaList.find((duaa) => duaa.text === favorite);
  return (
    <Shell>
      <BackHeader title="الأدعية المفضلة" />
      {item ? <section className="glass rounded-xl p-6 text-center shadow-gold"><p className="mb-4 text-xs font-bold text-gold">{item.ref}</p><h1 className="font-quran text-3xl leading-[2.2] text-foreground">{item.text}</h1></section> : <section className="glass rounded-xl p-6 text-center"><Heart className="mx-auto mb-3 h-10 w-10 text-gold" /><h1 className="font-bold text-gold-bright">لا توجد أدعية مفضلة</h1><p className="mt-2 text-sm text-muted-foreground">أضف دعاءً من صفحة دعاء اليوم ليظهر هنا فقط.</p></section>}
    </Shell>
  );
}

export function NotificationsPage() {
  const notifications = ["حان وقت وردك اليومي من القرآن", "لا تنسَ أذكار المساء", "اقترب موعد الصلاة القادمة"];
  return (
    <Shell>
      <BackHeader title="الإشعارات" />
      <section className="space-y-3">{notifications.map((item, index) => <article key={item} className="glass flex items-center gap-3 rounded-xl p-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-gold"><Bell className="h-5 w-5" /></span><div className="flex-1"><h2 className="font-bold text-foreground">{item}</h2><p className="text-xs text-muted-foreground">{index + 1} إشعار جديد</p></div></article>)}</section>
    </Shell>
  );
}

export function NasheedPage() {
  const [current, setCurrent] = useState<Nasheed | null>(null);
  return (
    <Shell>
      <BackHeader title="الأناشيد" />
      <div className="space-y-3">
        {(nasheeds as Nasheed[]).map((item) => <article key={item.id} className="glass rounded-xl p-4"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-gold"><Music className="h-5 w-5" /></div><div className="flex-1"><h2 className="font-bold">{item.title}</h2><p className="text-xs text-muted-foreground">{item.artist}</p></div><button onClick={() => setCurrent(item)} className="rounded-full bg-gradient-gold p-3 text-primary-foreground"><Play className="h-4 w-4" /></button></div>{current?.id === item.id && <audio className="mt-4 w-full" src={item.url} controls autoPlay />}</article>)}
      </div>
    </Shell>
  );
}

export function SettingsPage() {
  const [vibrate, setVibrate] = useState(() => localStorage.getItem("ummat-iqra:vibrate") !== "0");
  const [theme, setTheme] = useState<ThemeId>(() => (localStorage.getItem("ummat-iqra:theme") as ThemeId) || "emerald");
  useEffect(() => localStorage.setItem("ummat-iqra:vibrate", vibrate ? "1" : "0"), [vibrate]);
  useEffect(() => {
    localStorage.setItem("ummat-iqra:theme", theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <Shell>
      <BackHeader title="الإعدادات" />
      <section className="space-y-3">
        <div className="glass rounded-xl p-4">
          <h2 className="mb-3 font-bold text-gold">الثيمات</h2>
          <div className="grid grid-cols-2 gap-3">
            {appThemes.map((item) => (
              <button key={item.id} onClick={() => setTheme(item.id)} className={`real-card rounded-xl p-3 text-right transition ${theme === item.id ? "ring-2 ring-primary" : ""}`}>
                <div className="mb-3 flex gap-1.5">{item.swatches.map((color) => <span key={color} className="h-5 w-5 rounded-full border border-primary/30" style={{ background: color }} />)}</div>
                <span className="block text-sm font-black text-gold-bright">{item.name}</span>
                <span className="mt-1 block text-[11px] font-bold text-foreground/75">{item.description}</span>
              </button>
            ))}
          </div>
        </div>
        <label className="glass flex items-center justify-between rounded-xl p-4"><span><span className="block font-bold">الاهتزاز</span><span className="text-xs text-muted-foreground">تفعيل الاهتزاز في السبحة والتنبيهات</span></span><input type="checkbox" checked={vibrate} onChange={(event) => setVibrate(event.target.checked)} className="h-5 w-5 accent-primary" /></label>
        <div className="glass rounded-xl p-4"><h2 className="font-bold text-gold">أُمَّة اقرأ</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">تطبيق إسلامي شامل: القرآن، الأذكار، القبلة، السبحة، الأناشيد، الدعاء، والتقويم الهجري.</p></div>
      </section>
    </Shell>
  );
}
