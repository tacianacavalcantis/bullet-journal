"use client";

import { useState, useTransition } from "react";
import { setProductivityNote } from "@/app/(app)/mes/actions";
import {
  capitalize,
  formatLongDate,
  formatNumericDate,
  WEEKDAYS_MONDAY_FIRST,
  mondayFirstIndex,
} from "@/lib/mes/dates";
import {
  colorForNote,
  MAX_NOTE,
  MIN_NOTE,
  productivityTextColor,
} from "@/lib/mes/scoring";
import type { ProductivityDayCell } from "@/lib/mes/types";

const NOTES = Array.from(
  { length: MAX_NOTE - MIN_NOTE + 1 },
  (_, index) => MIN_NOTE + index,
);

interface ProductivityTrackerProps {
  days: string[];
  productivity: Record<string, ProductivityDayCell>;
  today: string;
  initialSelected: string;
  monthLabel: string;
}

export function ProductivityTracker({
  days,
  productivity,
  today,
  initialSelected,
  monthLabel,
}: ProductivityTrackerProps) {
  const [selected, setSelected] = useState(
    days.includes(initialSelected) ? initialSelected : days[0],
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const fallbackCell: ProductivityDayCell = {
    date: selected,
    nota: 1,
    color: colorForNote(1),
    manual: false,
    completed: 0,
    weekTotal: 0,
  };
  const selectedCell = productivity[selected] ?? fallbackCell;

  const average =
    days.length > 0
      ? days.reduce((sum, day) => sum + (productivity[day]?.nota ?? 1), 0) /
        days.length
      : 1;
  const averageLabel = average.toFixed(1).replace(".", ",");
  const leadingBlanks = days.length > 0 ? mondayFirstIndex(days[0]) : 0;

  function handleSetNote(nota: number | null) {
    setError(null);
    const date = selected;
    startTransition(async () => {
      const result = await setProductivityNote(date, nota);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <section className="flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-foreground sm:text-2xl">
            Produtividade
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Escala de 1 a 10 ligada às tarefas concluídas em {monthLabel}.
            Toque em um dia para ver os detalhes e ajustar a nota.
          </p>
        </div>
        <span className="w-fit shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
          Média do mês: {averageLabel}
        </span>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS_MONDAY_FIRST.map((label, index) => (
              <span
                key={`${label}-${index}`}
                className="text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {label}
              </span>
            ))}
            {Array.from({ length: leadingBlanks }).map((_, index) => (
              <span key={`blank-${index}`} aria-hidden="true" />
            ))}
            {days.map((day) => {
              const cell = productivity[day] ?? {
                date: day,
                nota: 1,
                color: colorForNote(1),
                manual: false,
                completed: 0,
                weekTotal: 0,
              };
              const active = selected === day;
              const isToday = day === today;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    setSelected(day);
                    setError(null);
                  }}
                  aria-label={`${formatNumericDate(day)}: nota ${cell.nota} ${
                    cell.manual ? "manual" : "automática"
                  }`}
                  aria-pressed={active}
                  title={`${capitalize(formatLongDate(day))}${
                    isToday ? " (hoje)" : ""
                  } · Nota ${cell.nota} ${
                    cell.manual ? "manual" : "automática"
                  }${
                    cell.completed > 0
                      ? ` · ${cell.completed} tarefa(s) concluída(s)`
                      : " · sem tarefas concluídas"
                  }`}
                  className={`relative flex aspect-[5/4] flex-col justify-between rounded-xl p-1.5 text-left transition hover:brightness-95 ${
                    active
                      ? "ring-2 ring-[#8b4a6b] ring-offset-2 ring-offset-card"
                      : ""
                  }`}
                  style={{
                    backgroundColor: cell.color,
                    color: productivityTextColor(cell.nota),
                  }}
                >
                  <span
                    className={`text-xs font-semibold leading-none ${
                      isToday ? "underline decoration-2 underline-offset-2" : ""
                    }`}
                  >
                    {Number(day.slice(-2))}
                  </span>
                  <span className="self-end text-[10px] font-bold leading-none opacity-75">
                    {cell.nota}
                  </span>
                  {cell.manual ? (
                    <span
                      className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#8b4a6b]"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-1">
              {NOTES.map((note) => (
                <span
                  key={note}
                  className="h-2 flex-1 rounded-full"
                  style={{ backgroundColor: colorForNote(note) }}
                  title={`Nota ${note}`}
                />
              ))}
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
              <span>1 · sem trabalho</span>
              <span>10 · alta produtividade</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-border bg-background/50 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Dia selecionado
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {capitalize(formatLongDate(selected))}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                selectedCell.manual
                  ? "bg-[#8b4a6b] text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {selectedCell.manual ? "Manual" : "Automático"}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-2xl shadow-sm"
              style={{
                backgroundColor: selectedCell.color,
                color: productivityTextColor(selectedCell.nota),
              }}
            >
              {selectedCell.nota}
            </span>
            <div className="min-w-0 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">
                Nota {selectedCell.nota} de 10
              </p>
              <p>
                {selectedCell.completed === 0
                  ? "Nenhuma tarefa concluída neste dia."
                  : `${selectedCell.completed} ${
                      selectedCell.completed === 1
                        ? "tarefa concluída"
                        : "tarefas concluídas"
                    } neste dia de ${selectedCell.weekTotal} ${
                      selectedCell.weekTotal === 1 ? "tarefa" : "tarefas"
                    } da semana.`}
              </p>
            </div>
          </div>

          <p className="mt-4 text-[11px] font-medium text-muted-foreground">
            Definir nota manual
          </p>
          <div className="mt-1.5 grid grid-cols-5 gap-1.5">
            {NOTES.map((note) => {
              const active = selectedCell.nota === note;
              return (
                <button
                  key={note}
                  type="button"
                  disabled={isPending}
                  onClick={() => handleSetNote(note)}
                  aria-label={`Definir nota ${note} para ${formatNumericDate(
                    selected,
                  )}`}
                  aria-pressed={active && selectedCell.manual}
                  className={`flex h-9 items-center justify-center rounded-xl text-sm font-semibold transition hover:scale-[1.04] disabled:cursor-not-allowed disabled:opacity-60 ${
                    active
                      ? "ring-2 ring-foreground/70 ring-offset-2 ring-offset-card"
                      : ""
                  }`}
                  style={{
                    backgroundColor: colorForNote(note),
                    color: productivityTextColor(note),
                  }}
                >
                  {note}
                </button>
              );
            })}
          </div>

          {selectedCell.manual ? (
            <button
              type="button"
              onClick={() => handleSetNote(null)}
              disabled={isPending}
              className="mt-2.5 inline-flex items-center justify-center rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Salvando..." : "Voltar ao automático"}
            </button>
          ) : null}

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
            >
              {error}
            </p>
          ) : null}

          <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
            Automático: proporção das tarefas da semana concluídas no dia,
            arredondada de 1 a 10. Sem tarefas concluídas, a nota é 1.
          </p>
        </div>
      </div>
    </section>
  );
}
