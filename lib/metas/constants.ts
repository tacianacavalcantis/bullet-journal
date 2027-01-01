import type { GoalCategory } from "./types";

export const MAX_ACTIVE_GOALS = 4;

export interface GoalCategoryMeta {
  value: GoalCategory;
  label: string;
  icon: string;
  color: string;
  soft: string;
  border: string;
}

export const GOAL_CATEGORIES: GoalCategoryMeta[] = [
  {
    value: "estudo",
    label: "Estudo",
    icon: "📚",
    color: "#3e4b6e",
    soft: "#d7dce9",
    border: "#b9c3d9",
  },
  {
    value: "trabalho",
    label: "Trabalho",
    icon: "💼",
    color: "#6b4a36",
    soft: "#e6d9d0",
    border: "#cdb8a8",
  },
  {
    value: "casa",
    label: "Casa",
    icon: "🏠",
    color: "#77552b",
    soft: "#f0dfc4",
    border: "#ddc49c",
  },
  {
    value: "religiao",
    label: "Religião",
    icon: "🙏",
    color: "#5d3046",
    soft: "#e4c7d6",
    border: "#cfa5bb",
  },
  {
    value: "saude",
    label: "Saúde",
    icon: "🌿",
    color: "#48603d",
    soft: "#dfe6d6",
    border: "#bfcdb1",
  },
  {
    value: "financas",
    label: "Finanças",
    icon: "💳",
    color: "#3f5f5c",
    soft: "#d6e6e3",
    border: "#b4d0cb",
  },
];

export const GOAL_CATEGORY_MAP: Record<string, GoalCategoryMeta> =
  Object.fromEntries(GOAL_CATEGORIES.map((item) => [item.value, item]));

export const DEFAULT_GOAL_CATEGORY: GoalCategoryMeta = GOAL_CATEGORIES[0];

export function isGoalCategory(value: unknown): value is GoalCategory {
  return (
    typeof value === "string" &&
    GOAL_CATEGORIES.some((item) => item.value === value)
  );
}

export function goalCategoryMeta(categoria: string): GoalCategoryMeta {
  return GOAL_CATEGORY_MAP[categoria] ?? DEFAULT_GOAL_CATEGORY;
}
