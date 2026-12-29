/**
 * Utilitários de data do módulo Mês.
 * Todas as datas "de calendário" são strings ISO (YYYY-MM-DD) e os cálculos
 * usam UTC ao meio-dia para evitar deslocamentos de fuso.
 */

export const APP_TIMEZONE = "America/Sao_Paulo";

export const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export const MONTHS_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

// 0 = domingo ... 6 = sábado
export const WEEKDAYS_LONG = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

export const WEEKDAYS_SHORT = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

// Ordem de exibição semanal começando na segunda-feira (índice 0 = segunda)
export const WEEKDAYS_MONDAY_FIRST = ["S", "T", "Q", "Q", "S", "S", "D"];

export function pad2(value: number) {
  return String(value).padStart(2, "0");
}

export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export function parseIsoDate(iso: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && parseIsoDate(value) !== null;
}

export function toIsoDate(year: number, month: number, day: number) {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function isoToUtcDate(iso: string) {
  const parts = parseIsoDate(iso);
  if (!parts) return new Date(NaN);
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
}

function utcDateToIso(date: Date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate(),
  )}`;
}

export function addDaysIso(iso: string, days: number) {
  const date = isoToUtcDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return utcDateToIso(date);
}

export function diffDaysIso(fromIso: string, toIso: string) {
  const from = isoToUtcDate(fromIso).getTime();
  const to = isoToUtcDate(toIso).getTime();
  return Math.round((to - from) / 86_400_000);
}

/** 0 = domingo ... 6 = sábado */
export function weekdayIso(iso: string) {
  return isoToUtcDate(iso).getUTCDay();
}

/** Índice da coluna na semana começando na segunda (0 = segunda ... 6 = domingo) */
export function mondayFirstIndex(iso: string) {
  return (weekdayIso(iso) + 6) % 7;
}

/** Segunda-feira da semana da data informada */
export function mondayOf(iso: string) {
  return addDaysIso(iso, -mondayFirstIndex(iso));
}

function partsInTimezone(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** Data de hoje (YYYY-MM-DD) no fuso do app */
export function todayIso(now: Date = new Date()) {
  const { year, month, day } = partsInTimezone(now, APP_TIMEZONE);
  return `${year}-${month}-${day}`;
}

/** Converte um timestamp (timestamptz) na data de calendário do fuso do app */
export function localDateOfTimestamp(timestamp: string) {
  const { year, month, day } = partsInTimezone(
    new Date(timestamp),
    APP_TIMEZONE,
  );
  return `${year}-${month}-${day}`;
}

/** Limites UTC de um dia de calendário no fuso do app (America/Sao_Paulo, UTC-3) */
export function dayTimestampRange(iso: string) {
  const next = addDaysIso(iso, 1);
  return {
    start: `${iso}T00:00:00-03:00`,
    end: `${next}T00:00:00-03:00`,
  };
}

export interface MonthRef {
  year: number;
  month: number; // 1-12
  key: string; // YYYY-MM
}

export function monthKey(year: number, month: number) {
  return `${year}-${pad2(month)}`;
}

export function parseMonth(value: string | null | undefined): MonthRef | null {
  if (!value) return null;
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1970 || year > 2100) return null;
  return { year, month, key: monthKey(year, month) };
}

export function currentMonth(now: Date = new Date()): MonthRef {
  const iso = todayIso(now);
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  return { year, month, key: monthKey(year, month) };
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): MonthRef {
  const index = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;
  return { year: nextYear, month: nextMonth, key: monthKey(nextYear, nextMonth) };
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Todos os dias do mês (YYYY-MM-DD) em ordem */
export function monthDays(year: number, month: number) {
  const total = daysInMonth(year, month);
  return Array.from({ length: total }, (_, index) =>
    toIsoDate(year, month, index + 1),
  );
}

export interface CalendarWeek {
  semanaInicio: string; // segunda-feira (YYYY-MM-DD)
  days: string[]; // segunda a domingo (7 dias)
}

/**
 * Semanas (segunda a domingo) que cobrem todos os dias do mês.
 * A primeira pode começar no mês anterior e a última terminar no mês seguinte.
 */
export function weeksOfMonth(year: number, month: number): CalendarWeek[] {
  const days = monthDays(year, month);
  const firstMonday = mondayOf(days[0]);
  const weeks: CalendarWeek[] = [];
  let cursor = firstMonday;
  const lastDay = days[days.length - 1];
  while (cursor <= lastDay) {
    weeks.push({
      semanaInicio: cursor,
      days: Array.from({ length: 7 }, (_, index) => addDaysIso(cursor, index)),
    });
    cursor = addDaysIso(cursor, 7);
  }
  return weeks;
}

/** Data por extenso: "terça-feira, 29 de dezembro" */
export function formatLongDate(iso: string, options?: { year?: boolean }) {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  const weekday = WEEKDAYS_LONG[weekdayIso(iso)];
  const month = MONTHS[parts.month - 1];
  if (options?.year) {
    return `${weekday}, ${parts.day} de ${month} de ${parts.year}`;
  }
  return `${weekday}, ${parts.day} de ${month}`;
}

/** "29 de dezembro" ou "29 de dezembro de 2026" */
export function formatDayMonth(iso: string, options?: { year?: boolean }) {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  const month = MONTHS[parts.month - 1];
  return options?.year
    ? `${parts.day} de ${month} de ${parts.year}`
    : `${parts.day} de ${month}`;
}

/** "29/12" */
export function formatNumericDayMonth(iso: string) {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  return `${pad2(parts.day)}/${pad2(parts.month)}`;
}

/** "29/12/2026" */
export function formatNumericDate(iso: string) {
  const parts = parseIsoDate(iso);
  if (!parts) return iso;
  return `${pad2(parts.day)}/${pad2(parts.month)}/${parts.year}`;
}

/** "Dezembro de 2026" */
export function formatMonthLabel(year: number, month: number, short = false) {
  const name = short ? MONTHS_SHORT[month - 1] : MONTHS[month - 1];
  return capitalize(`${name} de ${year}`);
}

/** "30 nov – 6 dez" (ou "1–6 dez" quando os dias exibidos são um subconjunto) */
export function formatRangeLabel(startIso: string, endIso: string) {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) return `${startIso} – ${endIso}`;
  if (start.year === end.year && start.month === end.month) {
    if (start.day === end.day) {
      return `${start.day} ${MONTHS_SHORT[start.month - 1]}`;
    }
    return `${start.day}–${end.day} ${MONTHS_SHORT[start.month - 1]}`;
  }
  if (start.year === end.year) {
    return `${start.day} ${MONTHS_SHORT[start.month - 1]} – ${end.day} ${
      MONTHS_SHORT[end.month - 1]
    }`;
  }
  return `${start.day} ${MONTHS_SHORT[start.month - 1]} ${start.year} – ${
    end.day
  } ${MONTHS_SHORT[end.month - 1]} ${end.year}`;
}

/** "5–11 de janeiro" ou "30 de dezembro a 5 de janeiro" */
export function formatDayRange(startIso: string, endIso: string) {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end) return `${startIso} – ${endIso}`;
  if (start.month === end.month && start.year === end.year) {
    if (start.day === end.day) return formatDayMonth(startIso);
    return `${start.day}–${end.day} de ${MONTHS[start.month - 1]}`;
  }
  return `${formatDayMonth(startIso)} a ${formatDayMonth(endIso)}`;
}

/** "1 a 5 de dezembro de 2026" */
export function formatPeriodLabel(startIso: string, endIso?: string | null) {
  const start = parseIsoDate(startIso);
  if (!start) return startIso;
  if (!endIso) return formatDayMonth(startIso, { year: true });
  const end = parseIsoDate(endIso);
  if (!end) return formatDayMonth(startIso, { year: true });
  if (startIso === endIso) return formatDayMonth(startIso, { year: true });
  if (start.month === end.month && start.year === end.year) {
    return `${start.day} a ${end.day} de ${MONTHS[start.month - 1]} de ${
      start.year
    }`;
  }
  return `${formatDayMonth(startIso, {
    year: start.year !== end.year,
  })} a ${formatDayMonth(endIso, { year: true })}`;
}

/** "em 14 dias", "hoje", "amanhã", "atrasada há 3 dias" */
export function formatRelativeDays(days: number) {
  if (days === 0) return "hoje";
  if (days === 1) return "amanhã";
  if (days === -1) return "ontem";
  if (days > 1) return `em ${days} dias`;
  return `há ${Math.abs(days)} dias`;
}
