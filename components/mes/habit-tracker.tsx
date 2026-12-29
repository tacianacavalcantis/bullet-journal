"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import {
  createHabit,
  deleteHabit,
  toggleHabitLog,
} from "@/app/(app)/mes/actions";
import { ConfirmDialog } from "@/components/ui/modal";
import { IconCheck, IconPlus, IconTrash } from "@/components/ui/icons";
import {
  ghostIconButtonClass,
  inputClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import {
  DEFAULT_HABIT_COLOR,
  DEFAULT_HABIT_SOFT,
  HABIT_CATEGORIES,
  HABIT_CATEGORY_MAP,
} from "@/lib/mes/constants";
import { formatNumericDate, WEEKDAYS_SHORT, weekdayIso } from "@/lib/mes/dates";
import type { Habit } from "@/lib/mes/types";

interface HabitTrackerProps {
  habits: Habit[];
  logsByHabit: Record<string, string[]>;
  days: string[];
  today: string;
  monthLabel: string;
}

export function HabitTracker({
  habits,
  logsByHabit,
  days,
  today,
  monthLabel,
}: HabitTrackerProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, startAddTransition] = useTransition();
  const [pendingCell, setPendingCell] = useState<string | null>(null);
  const [gridError, setGridError] = useState<string | null>(null);
  const [, startToggleTransition] = useTransition();
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const logSets = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const habit of habits) {
      map.set(habit.id, new Set(logsByHabit[habit.id] ?? []));
    }
    return map;
  }, [habits, logsByHabit]);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = name.trim();
    if (!value) {
      setAddError("Dê um nome ao hábito.");
      return;
    }
    setAddError(null);
    startAddTransition(async () => {
      const result = await createHabit({
        nome: value,
        categoria: category || null,
      });
      if (result.ok) {
        setName("");
        setCategory("");
      } else {
        setAddError(result.error);
      }
    });
  }

  function handleToggle(habitId: string, day: string) {
    const key = `${habitId}|${day}`;
    setPendingCell(key);
    setGridError(null);
    startToggleTransition(async () => {
      const result = await toggleHabitLog(habitId, day);
      setPendingCell(null);
      if (!result.ok) setGridError(result.error);
    });
  }

  function handleDelete() {
    if (!habitToDelete) return;
    setDeleteError(null);
    startDeleteTransition(async () => {
      const result = await deleteHabit(habitToDelete.id);
      if (result.ok) {
        setHabitToDelete(null);
      } else {
        setDeleteError(result.error);
      }
    });
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-foreground sm:text-2xl">
            Hábitos
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Acompanhe seus hábitos dia a dia em {monthLabel}. Toque nas células
            para marcar ou desmarcar.
          </p>
        </div>
        {habits.length > 0 ? (
          <span className="w-fit shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
            {habits.length} {habits.length === 1 ? "hábito ativo" : "hábitos ativos"}
          </span>
        ) : null}
      </div>

      <form
        onSubmit={handleAdd}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Novo hábito (ex.: beber água, ler 10 páginas)"
          maxLength={60}
          aria-label="Nome do novo hábito"
          className={`${inputClass} sm:flex-1`}
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Categoria do hábito"
          className={`${inputClass} sm:w-44`}
        >
          <option value="">Sem categoria</option>
          {HABIT_CATEGORIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.icon} {item.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isAdding}
          className={primaryButtonClass}
        >
          <IconPlus />
          {isAdding ? "Adicionando..." : "Adicionar hábito"}
        </button>
      </form>

      {addError ? (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
        >
          {addError}
        </p>
      ) : null}

      {gridError ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
        >
          {gridError}
        </p>
      ) : null}

      {habits.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-border bg-background/50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">
            Nenhum hábito cadastrado
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Crie um hábito acima para começar a acompanhar seus dias.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-background/40">
          <table className="w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-20 min-w-[176px] border-b border-r border-border bg-card px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Hábito
                </th>
                {days.map((day) => {
                  const isToday = day === today;
                  const weekdayInitial = WEEKDAYS_SHORT[weekdayIso(day)]
                    .charAt(0)
                    .toUpperCase();
                  const dayNumber = Number(day.slice(-2));
                  return (
                    <th
                      key={day}
                      scope="col"
                      title={formatNumericDate(day)}
                      className={`min-w-[30px] border-b border-border px-0.5 py-2 text-center align-bottom ${
                        isToday ? "bg-[#f2e3ec]" : ""
                      }`}
                    >
                      <span
                        className={`block text-[9px] font-medium uppercase ${
                          isToday
                            ? "text-[#8b4a6b]"
                            : "text-muted-foreground/80"
                        }`}
                      >
                        {weekdayInitial}
                      </span>
                      <span
                        className={`mt-0.5 block text-[11px] font-semibold ${
                          isToday ? "text-[#8b4a6b]" : "text-foreground"
                        }`}
                      >
                        {dayNumber}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => {
                const meta = habit.categoria
                  ? HABIT_CATEGORY_MAP[habit.categoria]
                  : null;
                const color = meta?.color ?? DEFAULT_HABIT_COLOR;
                const soft = meta?.soft ?? DEFAULT_HABIT_SOFT;
                const logs = logSets.get(habit.id) ?? new Set<string>();
                const count = days.reduce(
                  (total, day) => total + (logs.has(day) ? 1 : 0),
                  0,
                );

                return (
                  <tr key={habit.id} className="group">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-r border-border bg-card px-4 py-2.5 text-left font-normal"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm"
                          style={{ backgroundColor: soft, color }}
                          aria-hidden="true"
                        >
                          {meta?.icon ?? "✦"}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className="max-w-[120px] truncate text-sm font-medium text-foreground"
                            title={habit.nome}
                          >
                            {habit.nome}
                          </p>
                          <p className="mt-0.5 whitespace-nowrap text-[10px] text-muted-foreground">
                            {count} de {days.length} dias
                            {meta ? ` · ${meta.label}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setHabitToDelete(habit);
                          }}
                          aria-label={`Excluir hábito ${habit.nome}`}
                          className={`${ghostIconButtonClass} h-7 w-7 opacity-70 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}
                        >
                          <IconTrash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>

                    {days.map((day) => {
                      const checked = logs.has(day);
                      const key = `${habit.id}|${day}`;
                      const pending = pendingCell === key;
                      return (
                        <td
                          key={day}
                          className={`border-b border-border/60 px-0.5 py-1.5 text-center ${
                            day === today ? "bg-[#f2e3ec]/50" : ""
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={checked}
                            aria-label={`${
                              checked ? "Desmarcar" : "Marcar"
                            } ${habit.nome} em ${formatNumericDate(day)}`}
                            title={`${habit.nome} · ${formatNumericDate(day)}`}
                            disabled={pending}
                            onClick={() => handleToggle(habit.id, day)}
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border transition ${
                              checked
                                ? "border-transparent text-white shadow-sm"
                                : "border-border bg-card/80 text-transparent hover:border-[#8b4a6b]/50 hover:bg-muted"
                            } ${pending ? "opacity-50" : ""}`}
                            style={
                              checked ? { backgroundColor: color } : undefined
                            }
                          >
                            <IconCheck className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(habitToDelete)}
        onClose={() => {
          if (!isDeleting) {
            setHabitToDelete(null);
            setDeleteError(null);
          }
        }}
        title="Excluir hábito"
        description={
          <>
            <p>
              O hábito{" "}
              <span className="font-medium text-foreground">
                “{habitToDelete?.nome}”
              </span>{" "}
              e todo o histórico de marcações dele serão excluídos.
            </p>
            {deleteError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
              >
                {deleteError}
              </p>
            ) : null}
          </>
        }
        confirmLabel="Excluir hábito"
        pending={isDeleting}
        onConfirm={handleDelete}
      />
    </section>
  );
}
