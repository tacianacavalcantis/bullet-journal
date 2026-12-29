import { createClient } from "@/lib/supabase/server";
import {
  dayTimestampRange,
  formatRangeLabel,
  localDateOfTimestamp,
  mondayOf,
  monthDays,
  weeksOfMonth,
  type MonthRef,
} from "./dates";
import { computeCycleStats, getCycleDayMarker } from "./cycle";
import { buildMoonPhases, type MoonPhaseInfo } from "./moon";
import { autoNoteForDay, colorForNote } from "./scoring";
import type {
  CalendarWeekGroup,
  CycleDayMarker,
  Habit,
  MenstrualCycle,
  MonthEvent,
  MonthWeekSummary,
  ProductivityDayCell,
  ShoppingItem,
  WeekTask,
} from "./types";

export interface MonthViewData {
  days: string[];
  weeks: MonthWeekSummary[];
  calendarWeeks: CalendarWeekGroup[];
  eventsByDate: Record<string, MonthEvent[]>;
  tasks: WeekTask[];
  defaultWeek: string;
  defaultSelectedDay: string;
  habits: Habit[];
  logsByHabit: Record<string, string[]>;
  cycles: MenstrualCycle[];
  cycleMarks: Record<string, CycleDayMarker>;
  moonPhases: Record<string, MoonPhaseInfo>;
  shoppingItems: ShoppingItem[];
  productivity: Record<string, ProductivityDayCell>;
}

interface ProductivityRow {
  data: string;
  nota: number | null;
  manual: boolean | null;
}

export async function loadMonthView(
  month: MonthRef,
  today: string,
): Promise<MonthViewData> {
  const supabase = await createClient();
  const days = monthDays(month.year, month.month);
  const monthStart = days[0];
  const monthEnd = days[days.length - 1];
  const rawWeeks = weeksOfMonth(month.year, month.month);
  const weekStarts = rawWeeks.map((week) => week.semanaInicio);
  const timestampStart = dayTimestampRange(monthStart).start;
  const timestampEnd = dayTimestampRange(monthEnd).end;

  const [
    eventsResult,
    tasksResult,
    completedResult,
    habitsResult,
    logsResult,
    cyclesResult,
    shoppingResult,
    productivityResult,
  ] = await Promise.all([
    supabase
      .from("monthly_events")
      .select("id, titulo, descricao, data, tipo")
      .gte("data", monthStart)
      .lte("data", monthEnd)
      .order("data", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("weekly_tasks")
      .select(
        "id, semana_inicio, categoria, tarefa, repetir, concluida, concluida_em",
      )
      .in("semana_inicio", weekStarts)
      .order("created_at", { ascending: true }),
    supabase
      .from("weekly_tasks")
      .select("concluida_em")
      .eq("concluida", true)
      .not("concluida_em", "is", null)
      .gte("concluida_em", timestampStart)
      .lt("concluida_em", timestampEnd),
    supabase
      .from("habits")
      .select("id, nome, categoria, ativo")
      .eq("ativo", true)
      .order("created_at", { ascending: true }),
    supabase
      .from("habit_logs")
      .select("habit_id, data")
      .gte("data", monthStart)
      .lte("data", monthEnd),
    supabase
      .from("menstrual_cycle")
      .select("id, data_inicio, data_fim, sintomas, previsao_proximo")
      .order("data_inicio", { ascending: true }),
    supabase
      .from("shopping_list")
      .select("id, descricao, comprada, comprada_em, mes, ano")
      .eq("mes", month.month)
      .eq("ano", month.year)
      .order("created_at", { ascending: true }),
    supabase
      .from("daily_productivity")
      .select("data, nota, manual")
      .gte("data", monthStart)
      .lte("data", monthEnd),
  ]);

  const events = (eventsResult.data ?? []) as MonthEvent[];
  const eventsByDate: Record<string, MonthEvent[]> = {};
  for (const event of events) {
    (eventsByDate[event.data] ??= []).push(event);
  }

  const tasks = (tasksResult.data ?? []) as WeekTask[];
  const habits = (habitsResult.data ?? []) as Habit[];
  const cycles = (cyclesResult.data ?? []) as MenstrualCycle[];
  const shoppingItems = (shoppingResult.data ?? []) as ShoppingItem[];
  const productivityRows = (productivityResult.data ??
    []) as ProductivityRow[];

  // Logs de hábitos agrupados por hábito
  const habitIds = new Set(habits.map((habit) => habit.id));
  const logsByHabit: Record<string, string[]> = {};
  for (const habit of habits) logsByHabit[habit.id] = [];
  for (const log of logsResult.data ?? []) {
    const habitId = log.habit_id as string;
    if (habitIds.has(habitId)) {
      logsByHabit[habitId].push(log.data as string);
    }
  }

  // Produtividade: notas manuais prevalecem; o restante é calculado ao vivo
  const completedByDay = new Map<string, number>();
  for (const row of completedResult.data ?? []) {
    if (!row.concluida_em) continue;
    const date = localDateOfTimestamp(row.concluida_em as string);
    completedByDay.set(date, (completedByDay.get(date) ?? 0) + 1);
  }
  const weekTotals = new Map<string, number>();
  for (const task of tasks) {
    weekTotals.set(
      task.semana_inicio,
      (weekTotals.get(task.semana_inicio) ?? 0) + 1,
    );
  }
  const rowByDate = new Map<string, ProductivityRow>();
  for (const row of productivityRows) rowByDate.set(row.data, row);

  const productivity: Record<string, ProductivityDayCell> = {};
  for (const day of days) {
    const row = rowByDate.get(day);
    const weekStart = mondayOf(day);
    const weekTotal = weekTotals.get(weekStart) ?? 0;
    const completed = completedByDay.get(day) ?? 0;

    if (row?.manual && row.nota) {
      const nota = row.nota;
      productivity[day] = {
        date: day,
        nota,
        color: colorForNote(nota),
        manual: true,
        completed,
        weekTotal,
      };
    } else {
      const nota = autoNoteForDay(completed, weekTotal);
      productivity[day] = {
        date: day,
        nota,
        color: colorForNote(nota),
        manual: false,
        completed,
        weekTotal,
      };
    }
  }

  // Fases da lua do mês
  const moonPhases = buildMoonPhases(days);

  // Ciclo menstrual: marcações para o calendário
  const cycleStats = computeCycleStats(cycles, today);
  const cycleMarks: Record<string, CycleDayMarker> = {};
  for (const day of days) {
    const marker = getCycleDayMarker(day, cycles, cycleStats);
    if (marker) cycleMarks[day] = marker;
  }

  const weeks: MonthWeekSummary[] = rawWeeks.map((week) => ({
    semanaInicio: week.semanaInicio,
    days: week.days,
    rangeLabel: formatRangeLabel(week.days[0], week.days[6]),
  }));

  const calendarWeeks: CalendarWeekGroup[] = rawWeeks
    .map((week) => {
      const monthDaysOnly = week.days.filter((day) => day.startsWith(month.key));
      return {
        semanaInicio: week.semanaInicio,
        days: monthDaysOnly,
        rangeLabel:
          monthDaysOnly.length > 0
            ? formatRangeLabel(
                monthDaysOnly[0],
                monthDaysOnly[monthDaysOnly.length - 1],
              )
            : "",
      };
    })
    .filter((week) => week.days.length > 0);

  const defaultWeek =
    today.startsWith(month.key) && weekStarts.includes(mondayOf(today))
      ? mondayOf(today)
      : weekStarts[0];

  return {
    days,
    weeks,
    calendarWeeks,
    eventsByDate,
    tasks,
    defaultWeek,
    defaultSelectedDay: days.includes(today) ? today : days[0],
    habits,
    logsByHabit,
    cycles,
    cycleMarks,
    moonPhases,
    shoppingItems,
    productivity,
  };
}
