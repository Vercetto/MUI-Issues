import { MS_PER_DAY } from "./analytics";

// Formatos de números y fechas compartidos (la interfaz está en inglés)
const LOCALE = "en-US";

export const numberFormat = new Intl.NumberFormat(LOCALE);
export const fullFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" });
export const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: "long",
  timeStyle: "short",
});

const dayFormat = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: "short", year: "numeric" });

// Formato del eje de fechas: con más de un año de datos hay que mostrar el año
export function tickFormatFor(dates: Date[]): Intl.DateTimeFormat {
  if (dates.length < 2) return dayFormat;
  const range = dates[dates.length - 1].getTime() - dates[0].getTime();
  return range > MS_PER_DAY * 365 ? monthFormat : dayFormat;
}
