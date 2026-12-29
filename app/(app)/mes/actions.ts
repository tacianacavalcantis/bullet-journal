"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import {
  addDaysIso,
  isIsoDate,
  localDateOfTimestamp,
  mondayOf,
  todayIso,
} from "@/lib/mes/dates";
import {
  isEventType,
  isHabitCategory,
  isTaskCategory,
  TASK_REPEAT_WEEKS,
} from "@/lib/mes/constants";
import { averageCycleLength } from "@/lib/mes/cycle";
import {
  colorForNote,
  isValidNote,
  MAX_NOTE,
  MIN_NOTE,
} from "@/lib/mes/scoring";
import {
  countTasksForDay,
  syncDayProductivity,
  syncWeekProductivity,
} from "@/lib/mes/productivity-sync";
import type { MenstrualCycle } from "@/lib/mes/types";

export type ActionResult = { ok: true } | { ok: false; error: string };

function fail(error: string): ActionResult {
  return { ok: false, error };
}

function unexpectedError(error: unknown): ActionResult {
  console.error("[mes] ação falhou:", error);
  const message = error instanceof Error ? error.message : "";
  if (message.includes("Sessão expirada")) {
    return fail("Sua sessão expirou. Entre novamente para continuar.");
  }
  return fail("Não foi possível concluir a ação. Tente novamente.");
}

async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Sessão expirada.");
  }
  return { supabase, user };
}

function revalidateMonth() {
  revalidatePath("/mes");
  revalidatePath("/");
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isNonEmptyId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/* ------------------------------------------------------------------ */
/* Eventos do mês                                                      */
/* ------------------------------------------------------------------ */

export interface EventInput {
  titulo: string;
  data: string;
  tipo: string;
  descricao?: string | null;
}

function validateEventInput(input: EventInput) {
  const titulo = cleanText(input.titulo);
  if (!titulo) return { ok: false as const, error: "Informe um título para o evento." };
  if (titulo.length > 120) {
    return {
      ok: false as const,
      error: "O título pode ter no máximo 120 caracteres.",
    };
  }
  if (!isIsoDate(input.data)) {
    return { ok: false as const, error: "Data inválida." };
  }
  const tipo = isEventType(input.tipo) ? input.tipo : "outro";
  const descricaoRaw = cleanText(input.descricao);
  if (descricaoRaw.length > 500) {
    return {
      ok: false as const,
      error: "A descrição pode ter no máximo 500 caracteres.",
    };
  }
  return {
    ok: true as const,
    value: {
      titulo,
      data: input.data,
      tipo,
      descricao: descricaoRaw || null,
    },
  };
}

export async function createEvent(input: EventInput): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    const parsed = validateEventInput(input);
    if (!parsed.ok) return fail(parsed.error);
    const { error } = await supabase.from("monthly_events").insert({
      user_id: user.id,
      ...parsed.value,
    });
    if (error) {
      console.error("[mes] createEvent:", error.message);
      return fail("Não foi possível salvar o evento.");
    }
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function updateEvent(
  id: string,
  input: EventInput,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Evento não encontrado.");
    const { supabase, user } = await getSession();
    const parsed = validateEventInput(input);
    if (!parsed.ok) return fail(parsed.error);
    const { data, error } = await supabase
      .from("monthly_events")
      .update(parsed.value)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] updateEvent:", error.message);
      return fail("Não foi possível atualizar o evento.");
    }
    if (!data) return fail("Evento não encontrado.");
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Evento não encontrado.");
    const { supabase, user } = await getSession();
    const { data, error } = await supabase
      .from("monthly_events")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] deleteEvent:", error.message);
      return fail("Não foi possível excluir o evento.");
    }
    if (!data) return fail("Evento não encontrado.");
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Tarefas semanais                                                    */
/* ------------------------------------------------------------------ */

export interface TaskInput {
  semana_inicio: string;
  categoria: string;
  tarefa: string;
  repetir: boolean;
}

export async function createTask(input: TaskInput): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    if (!isIsoDate(input.semana_inicio)) return fail("Semana inválida.");
    if (!isTaskCategory(input.categoria)) return fail("Categoria inválida.");
    const tarefa = cleanText(input.tarefa);
    if (!tarefa) return fail("Escreva a tarefa antes de adicionar.");
    if (tarefa.length > 160) {
      return fail("A tarefa pode ter no máximo 160 caracteres.");
    }

    const weekStart = mondayOf(input.semana_inicio);
    const repetir = Boolean(input.repetir);
    const totalWeeks = repetir ? TASK_REPEAT_WEEKS + 1 : 1;
    const rows = Array.from({ length: totalWeeks }, (_, index) => ({
      user_id: user.id,
      semana_inicio: addDaysIso(weekStart, index * 7),
      categoria: input.categoria,
      tarefa,
      repetir,
      concluida: false,
      concluida_em: null,
    }));

    const { error } = await supabase.from("weekly_tasks").insert(rows);
    if (error) {
      console.error("[mes] createTask:", error.message);
      return fail("Não foi possível adicionar a tarefa.");
    }

    await Promise.all(
      rows.map((row) =>
        syncWeekProductivity(supabase, user.id, row.semana_inicio),
      ),
    );
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function toggleTask(
  id: string,
  concluida: boolean,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Tarefa não encontrada.");
    const { supabase, user } = await getSession();

    const { data: task, error: fetchError } = await supabase
      .from("weekly_tasks")
      .select("id, semana_inicio, concluida, concluida_em")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (fetchError) {
      console.error("[mes] toggleTask fetch:", fetchError.message);
      return fail("Não foi possível atualizar a tarefa.");
    }
    if (!task) return fail("Tarefa não encontrada.");

    const previousDate = task.concluida_em
      ? localDateOfTimestamp(task.concluida_em as string)
      : null;

    const { error } = await supabase
      .from("weekly_tasks")
      .update({
        concluida,
        concluida_em: concluida ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) {
      console.error("[mes] toggleTask update:", error.message);
      return fail("Não foi possível atualizar a tarefa.");
    }

    if (concluida) {
      await syncDayProductivity(supabase, user.id, todayIso());
    }
    if (previousDate && (!concluida || previousDate !== todayIso())) {
      await syncDayProductivity(supabase, user.id, previousDate);
    }

    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteTask(
  id: string,
  scope: "single" | "future",
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Tarefa não encontrada.");
    const { supabase, user } = await getSession();

    const { data: task, error: fetchError } = await supabase
      .from("weekly_tasks")
      .select("id, semana_inicio, categoria, tarefa, repetir")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (fetchError) {
      console.error("[mes] deleteTask fetch:", fetchError.message);
      return fail("Não foi possível excluir a tarefa.");
    }
    if (!task) return fail("Tarefa não encontrada.");

    let affectedWeeks: string[] = [task.semana_inicio as string];

    if (scope === "future" && task.repetir) {
      const { data: targets, error: targetsError } = await supabase
        .from("weekly_tasks")
        .select("id, semana_inicio")
        .eq("user_id", user.id)
        .eq("categoria", task.categoria)
        .eq("tarefa", task.tarefa)
        .eq("repetir", true)
        .gte("semana_inicio", task.semana_inicio);
      if (targetsError) {
        console.error("[mes] deleteTask targets:", targetsError.message);
        return fail("Não foi possível excluir a tarefa.");
      }
      const ids = (targets ?? []).map((row) => row.id as string);
      affectedWeeks = Array.from(
        new Set((targets ?? []).map((row) => row.semana_inicio as string)),
      );
      if (ids.length > 0) {
        const { error } = await supabase
          .from("weekly_tasks")
          .delete()
          .eq("user_id", user.id)
          .in("id", ids);
        if (error) {
          console.error("[mes] deleteTask future:", error.message);
          return fail("Não foi possível excluir a tarefa.");
        }
      }
    } else {
      const { error } = await supabase
        .from("weekly_tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) {
        console.error("[mes] deleteTask single:", error.message);
        return fail("Não foi possível excluir a tarefa.");
      }
    }

    await Promise.all(
      affectedWeeks.map((week) =>
        syncWeekProductivity(supabase, user.id, week),
      ),
    );
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Hábitos                                                             */
/* ------------------------------------------------------------------ */

export async function createHabit(input: {
  nome: string;
  categoria: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    const nome = cleanText(input.nome);
    if (!nome) return fail("Dê um nome ao hábito.");
    if (nome.length > 60) {
      return fail("O nome do hábito pode ter no máximo 60 caracteres.");
    }
    const categoria = isHabitCategory(input.categoria)
      ? input.categoria
      : null;
    const { error } = await supabase.from("habits").insert({
      user_id: user.id,
      nome,
      categoria,
      ativo: true,
    });
    if (error) {
      console.error("[mes] createHabit:", error.message);
      return fail("Não foi possível criar o hábito.");
    }
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function toggleHabitLog(
  habitId: string,
  data: string,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(habitId)) return fail("Hábito não encontrado.");
    if (!isIsoDate(data)) return fail("Data inválida.");
    const { supabase, user } = await getSession();

    const { data: habit, error: habitError } = await supabase
      .from("habits")
      .select("id")
      .eq("id", habitId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (habitError || !habit) return fail("Hábito não encontrado.");

    const { data: existing, error: existingError } = await supabase
      .from("habit_logs")
      .select("id")
      .eq("user_id", user.id)
      .eq("habit_id", habitId)
      .eq("data", data)
      .maybeSingle();
    if (existingError) {
      console.error("[mes] toggleHabitLog fetch:", existingError.message);
      return fail("Não foi possível atualizar o hábito.");
    }

    if (existing) {
      const { error } = await supabase
        .from("habit_logs")
        .delete()
        .eq("id", existing.id)
        .eq("user_id", user.id);
      if (error) {
        console.error("[mes] toggleHabitLog delete:", error.message);
        return fail("Não foi possível atualizar o hábito.");
      }
    } else {
      const { error } = await supabase.from("habit_logs").insert({
        user_id: user.id,
        habit_id: habitId,
        data,
        concluido: true,
      });
      if (error) {
        console.error("[mes] toggleHabitLog insert:", error.message);
        return fail("Não foi possível atualizar o hábito.");
      }
    }

    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteHabit(id: string): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Hábito não encontrado.");
    const { supabase, user } = await getSession();
    const { data, error } = await supabase
      .from("habits")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] deleteHabit:", error.message);
      return fail("Não foi possível excluir o hábito.");
    }
    if (!data) return fail("Hábito não encontrado.");
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Ciclo menstrual                                                     */
/* ------------------------------------------------------------------ */

export interface CycleInput {
  data_inicio: string;
  data_fim?: string | null;
  sintomas?: string | null;
}

function validateCycleInput(input: CycleInput) {
  if (!isIsoDate(input.data_inicio)) {
    return { ok: false as const, error: "Informe uma data de início válida." };
  }
  const dataFimRaw = cleanText(input.data_fim);
  let data_fim: string | null = null;
  if (dataFimRaw) {
    if (!isIsoDate(dataFimRaw)) {
      return { ok: false as const, error: "Data de término inválida." };
    }
    if (dataFimRaw < input.data_inicio) {
      return {
        ok: false as const,
        error: "A data de término não pode ser anterior ao início.",
      };
    }
    data_fim = dataFimRaw;
  }
  const sintomasRaw = cleanText(input.sintomas);
  if (sintomasRaw.length > 300) {
    return {
      ok: false as const,
      error: "Os sintomas podem ter no máximo 300 caracteres.",
    };
  }
  return {
    ok: true as const,
    value: {
      data_inicio: input.data_inicio,
      data_fim,
      sintomas: sintomasRaw || null,
    },
  };
}

async function recomputeCyclePredictions(
  supabase: SupabaseClient,
  userId: string,
) {
  const { data, error } = await supabase
    .from("menstrual_cycle")
    .select("id, data_inicio, data_fim, sintomas, previsao_proximo")
    .eq("user_id", userId)
    .order("data_inicio", { ascending: true });
  if (error || !data) return;

  const cycles = data as MenstrualCycle[];
  const average = averageCycleLength(cycles);
  await Promise.all(
    cycles.map(async (cycle) => {
      const prediction = addDaysIso(cycle.data_inicio, average);
      if (cycle.previsao_proximo === prediction) return;
      await supabase
        .from("menstrual_cycle")
        .update({ previsao_proximo: prediction })
        .eq("id", cycle.id)
        .eq("user_id", userId);
    }),
  );
}

export async function createCycle(input: CycleInput): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    const parsed = validateCycleInput(input);
    if (!parsed.ok) return fail(parsed.error);
    const { error } = await supabase.from("menstrual_cycle").insert({
      user_id: user.id,
      ...parsed.value,
    });
    if (error) {
      console.error("[mes] createCycle:", error.message);
      return fail("Não foi possível salvar o registro.");
    }
    await recomputeCyclePredictions(supabase, user.id);
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function updateCycle(
  id: string,
  input: CycleInput,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Registro não encontrado.");
    const { supabase, user } = await getSession();
    const parsed = validateCycleInput(input);
    if (!parsed.ok) return fail(parsed.error);
    const { data, error } = await supabase
      .from("menstrual_cycle")
      .update(parsed.value)
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] updateCycle:", error.message);
      return fail("Não foi possível atualizar o registro.");
    }
    if (!data) return fail("Registro não encontrado.");
    await recomputeCyclePredictions(supabase, user.id);
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteCycle(id: string): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Registro não encontrado.");
    const { supabase, user } = await getSession();
    const { data, error } = await supabase
      .from("menstrual_cycle")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] deleteCycle:", error.message);
      return fail("Não foi possível excluir o registro.");
    }
    if (!data) return fail("Registro não encontrado.");
    await recomputeCyclePredictions(supabase, user.id);
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Produtividade diária                                                */
/* ------------------------------------------------------------------ */

export async function setProductivityNote(
  date: string,
  nota: number | null,
): Promise<ActionResult> {
  try {
    if (!isIsoDate(date)) return fail("Data inválida.");
    if (nota !== null && !isValidNote(nota)) {
      return fail(`A nota deve ser um número inteiro de ${MIN_NOTE} a ${MAX_NOTE}.`);
    }
    const { supabase, user } = await getSession();

    if (nota === null) {
      const { error } = await supabase
        .from("daily_productivity")
        .delete()
        .eq("user_id", user.id)
        .eq("data", date);
      if (error) {
        console.error("[mes] setProductivityNote reset:", error.message);
        return fail("Não foi possível voltar ao cálculo automático.");
      }
      await syncDayProductivity(supabase, user.id, date);
      revalidateMonth();
      return { ok: true };
    }

    const { completed, weekTotal } = await countTasksForDay(
      supabase,
      user.id,
      date,
    );
    const { error } = await supabase.from("daily_productivity").upsert(
      {
        user_id: user.id,
        data: date,
        nota,
        cor_hex: colorForNote(nota),
        tarefas_concluidas: completed,
        total_tarefas: weekTotal,
        manual: true,
      },
      { onConflict: "user_id,data" },
    );
    if (error) {
      console.error("[mes] setProductivityNote:", error.message);
      return fail("Não foi possível salvar a nota do dia.");
    }
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

/* ------------------------------------------------------------------ */
/* Lista de compras                                                    */
/* ------------------------------------------------------------------ */

export interface ShoppingItemInput {
  descricao: string;
  mes: number;
  ano: number;
}

export async function addShoppingItem(
  input: ShoppingItemInput,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    const descricao = cleanText(input.descricao);
    if (!descricao) return fail("Escreva o item antes de adicionar.");
    if (descricao.length > 120) {
      return fail("O item pode ter no máximo 120 caracteres.");
    }
    if (
      !Number.isInteger(input.mes) ||
      input.mes < 1 ||
      input.mes > 12 ||
      !Number.isInteger(input.ano) ||
      input.ano < 1970 ||
      input.ano > 2100
    ) {
      return fail("Mês inválido.");
    }
    const { error } = await supabase.from("shopping_list").insert({
      user_id: user.id,
      descricao,
      comprada: false,
      comprada_em: null,
      mes: input.mes,
      ano: input.ano,
    });
    if (error) {
      console.error("[mes] addShoppingItem:", error.message);
      return fail("Não foi possível adicionar o item.");
    }
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function toggleShoppingItem(
  id: string,
  comprada: boolean,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Item não encontrado.");
    const { supabase, user } = await getSession();
    const { data, error } = await supabase
      .from("shopping_list")
      .update({
        comprada,
        comprada_em: comprada ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] toggleShoppingItem:", error.message);
      return fail("Não foi possível atualizar o item.");
    }
    if (!data) return fail("Item não encontrado.");
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteShoppingItem(id: string): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(id)) return fail("Item não encontrado.");
    const { supabase, user } = await getSession();
    const { data, error } = await supabase
      .from("shopping_list")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[mes] deleteShoppingItem:", error.message);
      return fail("Não foi possível excluir o item.");
    }
    if (!data) return fail("Item não encontrado.");
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function clearBoughtShoppingItems(
  mes: number,
  ano: number,
): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    if (
      !Number.isInteger(mes) ||
      mes < 1 ||
      mes > 12 ||
      !Number.isInteger(ano)
    ) {
      return fail("Mês inválido.");
    }
    const { error } = await supabase
      .from("shopping_list")
      .delete()
      .eq("user_id", user.id)
      .eq("mes", mes)
      .eq("ano", ano)
      .eq("comprada", true);
    if (error) {
      console.error("[mes] clearBoughtShoppingItems:", error.message);
      return fail("Não foi possível limpar os itens comprados.");
    }
    revalidateMonth();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}
