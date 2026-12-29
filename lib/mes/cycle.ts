import { addDaysIso, diffDaysIso } from "./dates";
import type { CycleDayMarker, MenstrualCycle } from "./types";

export const DEFAULT_CYCLE_LENGTH = 28;
export const PERIOD_ESTIMATE_DAYS = 5;

export interface CycleStats {
  hasData: boolean;
  averageCycle: number;
  lastStart: string | null;
  nextStart: string | null;
  predictedEnd: string | null;
  ovulation: string | null;
  fertileStart: string | null;
  fertileEnd: string | null;
  daysUntilNext: number | null;
}

function cycleDiffInRange(fromIso: string, toIso: string) {
  const diff = diffDaysIso(fromIso, toIso);
  return diff >= 15 && diff <= 60 ? diff : null;
}

export function averageCycleLength(cycles: MenstrualCycle[]) {
  const starts = cycles
    .map((cycle) => cycle.data_inicio)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const diffs: number[] = [];
  for (let index = 1; index < starts.length; index += 1) {
    const diff = cycleDiffInRange(starts[index - 1], starts[index]);
    if (diff) diffs.push(diff);
  }
  if (diffs.length === 0) return DEFAULT_CYCLE_LENGTH;
  return Math.round(diffs.reduce((sum, value) => sum + value, 0) / diffs.length);
}

export function computeCycleStats(
  cycles: MenstrualCycle[],
  todayIso: string,
): CycleStats {
  const sorted = [...cycles].sort((a, b) =>
    a.data_inicio < b.data_inicio ? -1 : a.data_inicio > b.data_inicio ? 1 : 0,
  );
  const last = sorted[sorted.length - 1] ?? null;
  const averageCycle = averageCycleLength(sorted);

  if (!last) {
    return {
      hasData: false,
      averageCycle,
      lastStart: null,
      nextStart: null,
      predictedEnd: null,
      ovulation: null,
      fertileStart: null,
      fertileEnd: null,
      daysUntilNext: null,
    };
  }

  const nextStart = addDaysIso(last.data_inicio, averageCycle);
  const predictedEnd = addDaysIso(nextStart, PERIOD_ESTIMATE_DAYS - 1);
  const ovulation = addDaysIso(nextStart, -14);
  const fertileStart = addDaysIso(ovulation, -5);
  const fertileEnd = addDaysIso(ovulation, 1);

  return {
    hasData: true,
    averageCycle,
    lastStart: last.data_inicio,
    nextStart,
    predictedEnd,
    ovulation,
    fertileStart,
    fertileEnd,
    daysUntilNext: diffDaysIso(todayIso, nextStart),
  };
}

/**
 * Classifica um dia em relação ao ciclo menstrual:
 * - "period": menstruação registrada (até a data fim ou 5 dias estimados)
 * - "predicted": menstruação prevista
 * - "fertile": janela fértil estimada
 */
export function getCycleDayMarker(
  iso: string,
  cycles: MenstrualCycle[],
  stats: CycleStats,
): CycleDayMarker | null {
  for (const cycle of cycles) {
    const end = cycle.data_fim
      ? cycle.data_fim
      : addDaysIso(cycle.data_inicio, PERIOD_ESTIMATE_DAYS - 1);
    if (iso >= cycle.data_inicio && iso <= end) {
      return "period";
    }
  }

  if (
    stats.nextStart &&
    stats.predictedEnd &&
    iso >= stats.nextStart &&
    iso <= stats.predictedEnd
  ) {
    return "predicted";
  }

  if (
    stats.fertileStart &&
    stats.fertileEnd &&
    iso >= stats.fertileStart &&
    iso <= stats.fertileEnd
  ) {
    return "fertile";
  }

  return null;
}

export function periodDurationDays(cycle: MenstrualCycle) {
  if (!cycle.data_fim) return null;
  const diff = diffDaysIso(cycle.data_inicio, cycle.data_fim);
  return diff >= 0 ? diff + 1 : null;
}
