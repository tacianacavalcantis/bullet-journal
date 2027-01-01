import { createClient } from "@/lib/supabase/server";
import type { Goal, GoalTask, GoalWithTasks } from "./types";

export interface GoalsView {
  goals: GoalWithTasks[];
  activeCount: number;
  completedCount: number;
  archivedCount: number;
}

function sortTasks(tasks: GoalTask[]): GoalTask[] {
  return [...tasks].sort((a, b) => {
    if (a.concluida !== b.concluida) return Number(a.concluida) - Number(b.concluida);
    if (a.prazo !== b.prazo) {
      if (!a.prazo) return 1;
      if (!b.prazo) return -1;
      return a.prazo.localeCompare(b.prazo);
    }
    return (a.created_at ?? "").localeCompare(b.created_at ?? "");
  });
}

export async function loadGoals(): Promise<GoalsView> {
  const supabase = await createClient();

  const [goalsResult, tasksResult] = await Promise.all([
    supabase
      .from("goals")
      .select(
        "id, user_id, categoria, objetivo, prazo, status, created_at, updated_at",
      )
      .order("prazo", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("goal_tasks")
      .select(
        "id, goal_id, user_id, tarefa, prazo, concluida, concluida_em, created_at",
      )
      .order("created_at", { ascending: true }),
  ]);

  if (goalsResult.error) {
    console.error("[metas] erro ao carregar metas:", goalsResult.error);
  }
  if (tasksResult.error) {
    console.error("[metas] erro ao carregar tarefas das metas:", tasksResult.error);
  }

  const goals = (goalsResult.data ?? []) as Goal[];
  const tasks = (tasksResult.data ?? []) as GoalTask[];

  const grouped: Record<string, GoalTask[]> = {};
  for (const task of tasks) {
    (grouped[task.goal_id] ??= []).push(task);
  }

  const goalsWithTasks: GoalWithTasks[] = goals
    .map((goal) => ({
      ...goal,
      tasks: sortTasks(grouped[goal.id] ?? []),
    }))
    .sort((a, b) => {
      const order: Record<string, number> = { ativa: 0, concluida: 1, arquivada: 2 };
      const byStatus = (order[a.status] ?? 1) - (order[b.status] ?? 1);
      if (byStatus !== 0) return byStatus;
      if (a.prazo !== b.prazo) {
        if (!a.prazo) return 1;
        if (!b.prazo) return -1;
        return a.prazo.localeCompare(b.prazo);
      }
      return a.created_at.localeCompare(b.created_at);
    });

  const activeCount = goals.filter((goal) => goal.status === "ativa").length;
  const completedCount = goals.filter((goal) => goal.status === "concluida").length;
  const archivedCount = goals.filter((goal) => goal.status === "arquivada").length;

  return {
    goals: goalsWithTasks,
    activeCount,
    completedCount,
    archivedCount,
  };
}
