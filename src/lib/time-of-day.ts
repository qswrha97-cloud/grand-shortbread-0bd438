export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

export function getTimeOfDay(d: Date = new Date()): TimeOfDay {
  const h = d.getHours();
  if (h >= 4 && h < 7) return "dawn";
  if (h >= 7 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}

export function timeOfDayGradient(t: TimeOfDay): string {
  switch (t) {
    case "dawn":
      return "var(--gradient-dawn)";
    case "day":
      return "var(--gradient-day)";
    case "dusk":
      return "var(--gradient-dusk)";
    case "night":
    default:
      return "var(--gradient-night)";
  }
}

export function timeOfDayLabel(t: TimeOfDay): string {
  return t === "dawn" ? "الفجر" : t === "day" ? "النهار" : t === "dusk" ? "الغروب" : "الليل";
}
