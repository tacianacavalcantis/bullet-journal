import { parseIsoDate } from "@/lib/mes/dates";

function isoToUtcDate(iso: string) {
  const parts = parseIsoDate(iso);
  if (!parts) return null;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12));
}

/** Formata uma data ISO como "31 de jan. de 2027". */
export function formatGoalDate(iso: string | null | undefined): string {
  if (!iso) return "Sem prazo";
  const date = isoToUtcDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Formata uma data ISO por extenso: "31 de janeiro de 2027". */
export function formatGoalDateLong(iso: string | null | undefined): string {
  if (!iso) return "Sem prazo";
  const date = isoToUtcDate(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Diferença em dias de `iso` em relação a `today` (negativo = atrasado). */
export function daysFromToday(iso: string, today: string): number | null {
  const target = isoToUtcDate(iso);
  const base = isoToUtcDate(today);
  if (!target || !base) return null;
  return Math.round((target.getTime() - base.getTime()) / 86_400_000);
}

export interface DeadlineTone {
  label: string;
  className: string;
}

/**
 * Rótulo e estilo do prazo em relação à data de hoje.
 * `isDone` desliga os avisos de atraso (meta/tarefa já concluída).
 */
export function deadlineInfo(
  iso: string | null | undefined,
  today: string,
  isDone = false,
): DeadlineTone | null {
  if (!iso) return null;
  const diff = daysFromToday(iso, today);
  if (diff === null) return null;

  if (isDone) {
    return {
      label: formatGoalDate(iso),
      className: "text-muted-foreground",
    };
  }

  if (diff < 0) {
    const days = Math.abs(diff);
    return {
      label: `Atrasada há ${days} ${days === 1 ? "dia" : "dias"}`,
      className:
        "rounded-full bg-[#fbefee] px-2 py-0.5 text-[11px] font-medium text-[#9c3a35]",
    };
  }
  if (diff === 0) {
    return {
      label: "Vence hoje",
      className:
        "rounded-full bg-[#f6ecd8] px-2 py-0.5 text-[11px] font-medium text-[#77552b]",
    };
  }
  if (diff === 1) {
    return {
      label: "Vence amanhã",
      className:
        "rounded-full bg-[#f6ecd8] px-2 py-0.5 text-[11px] font-medium text-[#77552b]",
    };
  }
  if (diff <= 7) {
    return {
      label: `Faltam ${diff} dias`,
      className:
        "rounded-full bg-[#f6ecd8] px-2 py-0.5 text-[11px] font-medium text-[#77552b]",
    };
  }
  return {
    label: `Faltam ${diff} dias`,
    className: "text-[11px] text-muted-foreground",
  };
}

/** Formata um timestamp ISO (timestamptz) para data curta local. */
export function formatTimestampDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}
