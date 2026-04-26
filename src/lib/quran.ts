import quranFull from "@/data/quran-uthmani-full.json";
import tafsirFull from "@/data/tafsir-muyassar-full.json";

export type Ayah = { number: number; numberInSurah: number; text: string; juz: number; page: number };
export type SurahPayload = { number: number; name: string; englishName: string; englishNameTranslation: string; revelationType: string; numberOfAyahs: number; ayahs: Ayah[] };
export type TafsirItem = { numberInSurah: number; text: string };
export type SurahWithTafsir = { surah: SurahPayload; tafsir: TafsirItem[] };

const cache = new Map<number, SurahWithTafsir>();
const BASMALA_RE = /^\s*بِسْمِ\s+ٱ?للَّهِ\s+ٱ?لرَّحْمَٰنِ\s+ٱ?لرَّحِيمِ\s*/u;

export function stripLeadingBasmala(text: string, surahNumber: number, ayahNumber: number) {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) return text;
  return text.replace(BASMALA_RE, "").trim();
}

export async function fetchSurahWithTafsir(number: number): Promise<SurahWithTafsir> {
  if (!Number.isInteger(number) || number < 1 || number > 114) throw new Error("رقم السورة غير صحيح");
  if (cache.has(number)) return cache.get(number)!;
  const surah = (quranFull as SurahPayload[]).find((item) => item.number === number);
  const tafsir = (tafsirFull as Array<{ number: number; ayahs: TafsirItem[] }>).find((item) => item.number === number);
  if (!surah || !tafsir) throw new Error("فشل تحميل السورة");
  const result: SurahWithTafsir = {
    surah,
    tafsir: tafsir.ayahs
  };
  cache.set(number, result);
  return result;
}
