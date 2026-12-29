export type EventType =
  | "compromisso"
  | "consulta"
  | "aniversario"
  | "feriado"
  | "fase_lua"
  | "outro";

export interface MonthEvent {
  id: string;
  titulo: string;
  descricao: string | null;
  data: string; // YYYY-MM-DD
  tipo: EventType;
}

export type TaskCategory = "trabalho" | "casa" | "estudo" | "religiao";

export interface WeekTask {
  id: string;
  semana_inicio: string; // segunda-feira, YYYY-MM-DD
  categoria: TaskCategory;
  tarefa: string;
  repetir: boolean;
  concluida: boolean;
  concluida_em: string | null;
}

export interface Habit {
  id: string;
  nome: string;
  categoria: string | null;
  ativo: boolean;
}

export interface HabitLog {
  habit_id: string;
  data: string;
}

export interface ShoppingItem {
  id: string;
  descricao: string;
  comprada: boolean;
  comprada_em: string | null;
  mes: number | null;
  ano: number | null;
}

export interface MenstrualCycle {
  id: string;
  data_inicio: string;
  data_fim: string | null;
  sintomas: string | null;
  previsao_proximo: string | null;
}

export interface ProductivityDayCell {
  date: string;
  nota: number;
  color: string;
  manual: boolean;
  completed: number;
  weekTotal: number;
}

export interface MonthWeekSummary {
  semanaInicio: string;
  /** Segunda a domingo (7 dias) */
  days: string[];
  /** Rótulo curto da semana completa: "30 nov – 6 dez" */
  rangeLabel: string;
}

export interface CalendarWeekGroup {
  semanaInicio: string;
  /** Apenas os dias do mês exibido, em ordem */
  days: string[];
  rangeLabel: string;
}

export type CycleDayMarker = "period" | "predicted" | "fertile";
