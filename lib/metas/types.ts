export type GoalStatus = "ativa" | "concluida" | "arquivada";

export type GoalCategory =
  | "estudo"
  | "trabalho"
  | "casa"
  | "religiao"
  | "saude"
  | "financas";

export interface Goal {
  id: string;
  user_id: string;
  categoria: string;
  objetivo: string;
  prazo: string | null; // YYYY-MM-DD
  status: string;
  created_at: string;
  updated_at: string | null;
}

export interface GoalTask {
  id: string;
  goal_id: string;
  user_id: string;
  tarefa: string;
  prazo: string | null; // YYYY-MM-DD
  concluida: boolean;
  concluida_em: string | null;
  created_at: string | null;
}

export interface GoalWithTasks extends Goal {
  tasks: GoalTask[];
}

export interface GoalFormInput {
  categoria: string;
  objetivo: string;
  prazo: string;
}

export interface GoalTaskFormInput {
  tarefa: string;
  prazo?: string | null;
}
