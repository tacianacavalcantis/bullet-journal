import type { EventType, TaskCategory } from "./types";

export const TASK_REPEAT_WEEKS = 12;

export interface EventTypeMeta {
  value: EventType;
  label: string;
  icon: string;
  color: string;
  soft: string;
  border: string;
}

export const EVENT_TYPES: EventTypeMeta[] = [
  {
    value: "compromisso",
    label: "Compromisso",
    icon: "📍",
    color: "#53407a",
    soft: "#ece6f6",
    border: "#d6c9ec",
  },
  {
    value: "consulta",
    label: "Consulta",
    icon: "🩺",
    color: "#2f5d70",
    soft: "#deedf2",
    border: "#bfdbe4",
  },
  {
    value: "aniversario",
    label: "Aniversário",
    icon: "🎂",
    color: "#7a3553",
    soft: "#f7e1ea",
    border: "#ecc3d4",
  },
  {
    value: "feriado",
    label: "Feriado",
    icon: "🎉",
    color: "#7a5320",
    soft: "#f8e8ca",
    border: "#ecd2a0",
  },
  {
    value: "fase_lua",
    label: "Fase da lua",
    icon: "🌙",
    color: "#3e4b6e",
    soft: "#e5e8f2",
    border: "#cdd3e5",
  },
  {
    value: "outro",
    label: "Outro",
    icon: "✦",
    color: "#6b5c4e",
    soft: "#f1e9df",
    border: "#e0d2c1",
  },
];

export const EVENT_TYPE_MAP = Object.fromEntries(
  EVENT_TYPES.map((item) => [item.value, item]),
) as Record<EventType, EventTypeMeta>;

export function isEventType(value: unknown): value is EventType {
  return typeof value === "string" && value in EVENT_TYPE_MAP;
}

export interface TaskCategoryMeta {
  value: TaskCategory;
  label: string;
  icon: string;
  color: string;
  soft: string;
  border: string;
}

export const TASK_CATEGORIES: TaskCategoryMeta[] = [
  {
    value: "trabalho",
    label: "Trabalho",
    icon: "💼",
    color: "#3e4b6e",
    soft: "#e5e8f2",
    border: "#cdd3e5",
  },
  {
    value: "casa",
    label: "Casa",
    icon: "🏠",
    color: "#7a5320",
    soft: "#f6e7cf",
    border: "#ead1a6",
  },
  {
    value: "estudo",
    label: "Estudo",
    icon: "📚",
    color: "#3f5f3a",
    soft: "#e5efe2",
    border: "#c8dcc3",
  },
  {
    value: "religiao",
    label: "Religião",
    icon: "🙏",
    color: "#6b3a5a",
    soft: "#f2e3ec",
    border: "#e2c6d6",
  },
];

export const TASK_CATEGORY_MAP = Object.fromEntries(
  TASK_CATEGORIES.map((item) => [item.value, item]),
) as Record<TaskCategory, TaskCategoryMeta>;

export function isTaskCategory(value: unknown): value is TaskCategory {
  return typeof value === "string" && value in TASK_CATEGORY_MAP;
}

export interface HabitCategoryMeta {
  value: string;
  label: string;
  icon: string;
  color: string;
  soft: string;
}

export const HABIT_CATEGORIES: HabitCategoryMeta[] = [
  {
    value: "estudo",
    label: "Estudo",
    icon: "📚",
    color: "#4b6b45",
    soft: "#e5efe2",
  },
  {
    value: "trabalho",
    label: "Trabalho",
    icon: "💼",
    color: "#4c5c86",
    soft: "#e5e8f2",
  },
  {
    value: "casa",
    label: "Casa",
    icon: "🏠",
    color: "#8a6127",
    soft: "#f6e7cf",
  },
  {
    value: "religiao",
    label: "Religião",
    icon: "🙏",
    color: "#7a4267",
    soft: "#f2e3ec",
  },
  {
    value: "saude",
    label: "Saúde",
    icon: "🌿",
    color: "#3f6a6a",
    soft: "#deeeee",
  },
  {
    value: "financas",
    label: "Finanças",
    icon: "💰",
    color: "#6e5c2c",
    soft: "#f2ecd4",
  },
];

export const HABIT_CATEGORY_MAP = Object.fromEntries(
  HABIT_CATEGORIES.map((item) => [item.value, item]),
) as Record<string, HabitCategoryMeta>;

export function isHabitCategory(value: unknown): value is string {
  return typeof value === "string" && value in HABIT_CATEGORY_MAP;
}

export const DEFAULT_HABIT_COLOR = "#8b4a6b";
export const DEFAULT_HABIT_SOFT = "#f2e3ec";
