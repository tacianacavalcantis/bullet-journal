/**
 * Escala de produtividade (1 a 10) do módulo Mês.
 * Funções puras usadas tanto no servidor quanto nos componentes de cliente.
 */

export const MIN_NOTE = 1;
export const MAX_NOTE = 10;

/** Paleta da mais neutra (sem trabalho) à mais verde (alta produtividade) */
export const PRODUCTIVITY_COLORS: Record<number, string> = {
  1: "#ece4da",
  2: "#e9d8c8",
  3: "#e9c9b4",
  4: "#e6b89e",
  5: "#e0a384",
  6: "#d8a56b",
  7: "#c3b375",
  8: "#a5b57d",
  9: "#88ab7d",
  10: "#6b9b73",
};

export function clampNote(note: number) {
  return Math.min(MAX_NOTE, Math.max(MIN_NOTE, Math.round(note)));
}

export function colorForNote(note: number) {
  return PRODUCTIVITY_COLORS[clampNote(note)];
}

export function isValidNote(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= MIN_NOTE &&
    value <= MAX_NOTE
  );
}

/**
 * Nota automática do dia:
 * - Sem tarefas concluídas no dia => 1.
 * - Com tarefas: proporção das tarefas da semana concluídas naquele dia,
 *   arredondada para a escala de 1 a 10.
 */
export function autoNoteForDay(completed: number, weekTotal: number) {
  if (completed <= 0) return 1;
  const total = Math.max(weekTotal, 1);
  return Math.min(
    MAX_NOTE,
    Math.max(MIN_NOTE, Math.round((completed / total) * 10)),
  );
}

export function productivityTextColor(note: number) {
  return clampNote(note) >= 8 ? "#213524" : "#3a2e24";
}
