import type { SupabaseClient } from "@supabase/supabase-js";
import {
  addDaysIso,
  dayTimestampRange,
  localDateOfTimestamp,
  mondayOf,
} from "./dates";
import { autoNoteForDay, colorForNote } from "./scoring";

interface ProductivityRow {
  id: string;
  data: string;
  manual: boolean;
}

/**
 * Conta, para um dia de calendário:
 * - tarefas concluídas naquele dia (pelo concluida_em)
 * - total de tarefas da semana (segunda a domingo) que contém o dia
 */
export async function countTasksForDay(
  supabase: SupabaseClient,
  userId: string,
  isoDate: string,
) {
  const weekStart = mondayOf(isoDate);
  const { start, end } = dayTimestampRange(isoDate);

  const [weekResult, completedResult] = await Promise.all([
    supabase
      .from("weekly_tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("semana_inicio", weekStart),
    supabase
      .from("weekly_tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("concluida", true)
      .gte("concluida_em", start)
      .lt("concluida_em", end),
  ]);

  return {
    completed: completedResult.count ?? 0,
    weekTotal: weekResult.count ?? 0,
  };
}

/**
 * Recalcula e persiste a produtividade de um único dia.
 * - Notas manuais mantêm a nota e só atualizam os contadores.
 * - Notas automáticas são criadas/atualizadas quando há tarefas concluídas
 *   no dia; sem tarefas concluídas, a linha automática é removida
 *   (a leitura do mês trata a ausência como nota automática 1).
 */
export async function syncDayProductivity(
  supabase: SupabaseClient,
  userId: string,
  isoDate: string,
) {
  const [{ completed, weekTotal }, existingResult] = await Promise.all([
    countTasksForDay(supabase, userId, isoDate),
    supabase
      .from("daily_productivity")
      .select("id, manual")
      .eq("user_id", userId)
      .eq("data", isoDate)
      .maybeSingle(),
  ]);

  const existing = existingResult.data as { id: string; manual: boolean } | null;

  if (existing?.manual) {
    await supabase
      .from("daily_productivity")
      .update({ tarefas_concluidas: completed, total_tarefas: weekTotal })
      .eq("id", existing.id)
      .eq("user_id", userId);
    return;
  }

  if (completed <= 0) {
    if (existing) {
      await supabase
        .from("daily_productivity")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", userId);
    }
    return;
  }

  const nota = autoNoteForDay(completed, weekTotal);
  await supabase.from("daily_productivity").upsert(
    {
      user_id: userId,
      data: isoDate,
      nota,
      cor_hex: colorForNote(nota),
      tarefas_concluidas: completed,
      total_tarefas: weekTotal,
      manual: false,
    },
    { onConflict: "user_id,data" },
  );
}

/**
 * Recalcula a semana inteira (segunda a domingo) depois de criar/excluir
 * tarefas, pois o total de tarefas da semana muda a nota de todos os dias.
 */
export async function syncWeekProductivity(
  supabase: SupabaseClient,
  userId: string,
  weekStartIso: string,
) {
  const weekStart = mondayOf(weekStartIso);
  const days = Array.from({ length: 7 }, (_, index) =>
    addDaysIso(weekStart, index),
  );
  const rangeStart = dayTimestampRange(days[0]).start;
  const rangeEnd = dayTimestampRange(addDaysIso(weekStart, 7)).start;

  const [weekResult, completedResult, rowsResult] = await Promise.all([
    supabase
      .from("weekly_tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("semana_inicio", weekStart),
    supabase
      .from("weekly_tasks")
      .select("concluida_em")
      .eq("user_id", userId)
      .eq("concluida", true)
      .not("concluida_em", "is", null)
      .gte("concluida_em", rangeStart)
      .lt("concluida_em", rangeEnd),
    supabase
      .from("daily_productivity")
      .select("id, data, manual")
      .eq("user_id", userId)
      .gte("data", days[0])
      .lte("data", days[6]),
  ]);

  const weekTotal = weekResult.count ?? 0;
  const completedByDay = new Map<string, number>();
  for (const row of completedResult.data ?? []) {
    if (!row.concluida_em) continue;
    const date = localDateOfTimestamp(row.concluida_em as string);
    completedByDay.set(date, (completedByDay.get(date) ?? 0) + 1);
  }
  const existingByDay = new Map(
    ((rowsResult.data ?? []) as ProductivityRow[]).map((row) => [
      row.data,
      row,
    ]),
  );

  for (const day of days) {
    const completed = completedByDay.get(day) ?? 0;
    const existing = existingByDay.get(day);

    if (existing?.manual) {
      await supabase
        .from("daily_productivity")
        .update({ tarefas_concluidas: completed, total_tarefas: weekTotal })
        .eq("id", existing.id)
        .eq("user_id", userId);
      continue;
    }

    if (completed > 0) {
      const nota = autoNoteForDay(completed, weekTotal);
      await supabase.from("daily_productivity").upsert(
        {
          user_id: userId,
          data: day,
          nota,
          cor_hex: colorForNote(nota),
          tarefas_concluidas: completed,
          total_tarefas: weekTotal,
          manual: false,
        },
        { onConflict: "user_id,data" },
      );
    } else if (existing) {
      await supabase
        .from("daily_productivity")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", userId);
    }
  }
}
