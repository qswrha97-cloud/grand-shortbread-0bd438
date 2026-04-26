const HIJRI_MONTHS = ["محرّم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوّال", "ذو القعدة", "ذو الحجّة"];
const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const EVENT_MAP: Record<string, string> = {
  "1-1": "رأس السنة الهجرية",
  "1-10": "يوم عاشوراء",
  "3-12": "المولد النبوي",
  "7-27": "الإسراء والمعراج",
  "8-15": "ليلة النصف من شعبان",
  "9-1": "بداية رمضان",
  "9-27": "ليلة القدر (مرجّحة)",
  "10-1": "عيد الفطر",
  "12-9": "يوم عرفة",
  "12-10": "عيد الأضحى"
};

export type HijriDate = { day: number; month: number; year: number; monthName: string; weekday: string; formatted: string; event?: string };

const normalizeDigits = (value: string) => value.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

export function getHijriDate(date = new Date()): HijriDate {
  const safeDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const formatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric", year: "numeric" });
  const parts = formatter.formatToParts(safeDate);
  const day = Number(normalizeDigits(parts.find((part) => part.type === "day")?.value ?? "1"));
  const month = Number(normalizeDigits(parts.find((part) => part.type === "month")?.value ?? "1"));
  const year = Number(normalizeDigits(parts.find((part) => part.type === "year")?.value ?? "1447").replace(/\D/g, ""));
  const monthName = HIJRI_MONTHS[Math.min(11, Math.max(0, month - 1))];
  const event = EVENT_MAP[`${month}-${day}`];
  return { day, month, year, monthName, weekday: WEEKDAYS[safeDate.getDay()], formatted: `${day} ${monthName} ${year} هـ`, event };
}

export function getGregorianDate(date = new Date()) {
  return date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function getGreeting(date = new Date()): { text: string; sub: string } {
  const hour = date.getHours();
  if (hour >= 4 && hour < 12) return { text: "صباح الخير", sub: "تقبّل الله طاعاتك" };
  if (hour >= 12 && hour < 17) return { text: "نهارك مبارك", sub: "اللهم بارك في وقتك" };
  if (hour >= 17 && hour < 20) return { text: "مساء النور", sub: "اللهم اجعل آخره خيراً" };
  return { text: "ليلة سعيدة", sub: "اللهم احفظنا في منامنا" };
}

export function getUpcomingHijriDays(daysCount = 30) {
  return Array.from({ length: daysCount }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const hijri = getHijriDate(date);
    return { offset: index, hijri, gregorian: date.toLocaleDateString("ar-EG", { weekday: "short", day: "numeric", month: "short" }) };
  });
}

export { HIJRI_MONTHS };
