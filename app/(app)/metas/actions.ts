"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isIsoDate } from "@/lib/mes/dates";
import { isGoalCategory, MAX_ACTIVE_GOALS } from "@/lib/metas/constants";
import type { GoalFormInput, GoalTaskFormInput } from "@/lib/metas/types";

export type ActionResult = { ok: true } | { ok: false; error: string };

const LIMIT_MESSAGE =
  "Você já tem 4 metas ativas. Conclua ou arquive uma meta para liberar espaço.";

function fail(error: string): ActionResult {
  return { ok: false, error };
}

function unexpectedError(error: unknown): ActionResult {
  console.error("[metas] ação falhou:", error);
  const message = error instanceof Error ? error.message : "";
  if (/sess[aã]o expirada/i.test(message)) {
    return fail("Sua sessão expirou. Entre novamente para continuar.");
  }
  if (/limite|4 metas/i.test(message)) {
    return fail(LIMIT_MESSAGE);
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

function revalidateMetas() {
  revalidatePath("/metas");
  revalidatePath("/");
}

function isNonEmptyId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validateGoalInput(input: GoalFormInput) {
  const categoria =
    typeof input?.categoria === "string" ? input.categoria.trim() : "";
  const objetivo =
    typeof input?.objetivo === "string" ? input.objetivo.trim() : "";
  const prazo = typeof input?.prazo === "string" ? input.prazo.trim() : "";

  if (!isGoalCategory(categoria)) {
    return { ok: false as const, error: "Escolha uma categoria válida." };
  }
  if (!objetivo) {
    return { ok: false as const, error: "Descreva o objetivo da meta." };
  }
  if (objetivo.length > 200) {
    return {
      ok: false as const,
      error: "O objetivo pode ter no máximo 200 caracteres.",
    };
  }
  if (!isIsoDate(prazo)) {
    return { ok: false as const, error: "Informe um prazo válido para a meta." };
  }
  return { ok: true as const, data: { categoria, objetivo, prazo } };
}

function validateTaskInput(input: GoalTaskFormInput) {
  const tarefa = typeof input?.tarefa === "string" ? input.tarefa.trim() : "";
  const rawPrazo = typeof input?.prazo === "string" ? input.prazo.trim() : "";

  if (!tarefa) {
    return { ok: false as const, error: "Escreva a tarefa antes de adicionar." };
  }
  if (tarefa.length > 160) {
    return {
      ok: false as const,
      error: "A tarefa pode ter no máximo 160 caracteres.",
    };
  }
  if (rawPrazo && !isIsoDate(rawPrazo)) {
    return { ok: false as const, error: "Informe um prazo válido para a tarefa." };
  }
  return { ok: true as const, data: { tarefa, prazo: rawPrazo || null } };
}

/* ------------------------------------------------------------------ */
/* Metas                                                               */
/* ------------------------------------------------------------------ */

export async function createGoal(input: GoalFormInput): Promise<ActionResult> {
  try {
    const { supabase, user } = await getSession();
    const parsed = validateGoalInput(input);
    if (!parsed.ok) return fail(parsed.error);

    const { count, error: countError } = await supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "ativa");

    if (countError) throw countError;
    if ((count ?? 0) >= MAX_ACTIVE_GOALS) {
      return fail(LIMIT_MESSAGE);
    }

    const { error } = await supabase.from("goals").insert({
      user_id: user.id,
      categoria: parsed.data.categoria,
      objetivo: parsed.data.objetivo,
      prazo: parsed.data.prazo,
      status: "ativa",
    });

    if (error) throw error;
    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function updateGoal(
  goalId: string,
  input: GoalFormInput,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(goalId)) return fail("Meta inválida.");
    const { supabase, user } = await getSession();
    const parsed = validateGoalInput(input);
    if (!parsed.ok) return fail(parsed.error);

    const { data, error } = await supabase
      .from("goals")
      .update({
        categoria: parsed.data.categoria,
        objetivo: parsed.data.objetivo,
        prazo: parsed.data.prazo,
        updated_at: new Date().toISOString(),
      })
      .eq("id", goalId)
      .eq("user_id", user.id)
      .select("id");

    if (error) throw error;
    if (!data || data.length === 0) return fail("Meta não encontrada.");

    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

async function setGoalStatus(
  goalId: string,
  status: "ativa" | "concluida" | "arquivada",
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(goalId)) return fail("Meta inválida.");
    const { supabase, user } = await getSession();

    if (status === "ativa") {
      const { count, error: countError } = await supabase
        .from("goals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "ativa");
      if (countError) throw countError;
      if ((count ?? 0) >= MAX_ACTIVE_GOALS) {
        return fail(LIMIT_MESSAGE);
      }
    }

    const { data, error } = await supabase
      .from("goals")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", goalId)
      .eq("user_id", user.id)
      .select("id");

    if (error) throw error;
    if (!data || data.length === 0) return fail("Meta não encontrada.");

    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function completeGoal(goalId: string): Promise<ActionResult> {
  return setGoalStatus(goalId, "concluida");
}

export async function archiveGoal(goalId: string): Promise<ActionResult> {
  return setGoalStatus(goalId, "arquivada");
}

export async function reopenGoal(goalId: string): Promise<ActionResult> {
  return setGoalStatus(goalId, "ativa");
}

/* ------------------------------------------------------------------ */
/* Tarefas da meta                                                     */
/* ------------------------------------------------------------------ */

export async function createGoalTask(
  goalId: string,
  input: GoalTaskFormInput,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(goalId)) return fail("Meta inválida.");
    const { supabase, user } = await getSession();
    const parsed = validateTaskInput(input);
    if (!parsed.ok) return fail(parsed.error);

    const { data: goal, error: goalError } = await supabase
      .from("goals")
      .select("id, status")
      .eq("id", goalId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (goalError) throw goalError;
    if (!goal) return fail("Meta não encontrada.");
    if (goal.status !== "ativa") {
      return fail("Só é possível adicionar tarefas a metas ativas.");
    }

    const { error } = await supabase.from("goal_tasks").insert({
      goal_id: goalId,
      user_id: user.id,
      tarefa: parsed.data.tarefa,
      prazo: parsed.data.prazo,
      concluida: false,
    });

    if (error) throw error;
    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function toggleGoalTask(
  taskId: string,
  concluida: boolean,
): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(taskId)) return fail("Tarefa inválida.");
    const { supabase, user } = await getSession();
    const done = Boolean(concluida);

    const { data, error } = await supabase
      .from("goal_tasks")
      .update({
        concluida: done,
        concluida_em: done ? new Date().toISOString() : null,
      })
      .eq("id", taskId)
      .eq("user_id", user.id)
      .select("id");

    if (error) throw error;
    if (!data || data.length === 0) return fail("Tarefa não encontrada.");

    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}

export async function deleteGoalTask(taskId: string): Promise<ActionResult> {
  try {
    if (!isNonEmptyId(taskId)) return fail("Tarefa inválida.");
    const { supabase, user } = await getSession();

    const { data, error } = await supabase
      .from("goal_tasks")
      .delete()
      .eq("id", taskId)
      .eq("user_id", user.id)
      .select("id");

    if (error) throw error;
    if (!data || data.length === 0) return fail("Tarefa não encontrada.");

    revalidateMetas();
    return { ok: true };
  } catch (error) {
    return unexpectedError(error);
  }
}
