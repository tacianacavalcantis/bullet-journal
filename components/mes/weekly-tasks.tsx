"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  createTask,
  deleteTask,
  toggleTask,
} from "@/app/(app)/mes/actions";
import { Modal } from "@/components/ui/modal";
import { IconCheck, IconPlus, IconRepeat, IconTrash } from "@/components/ui/icons";
import {
  dangerButtonClass,
  dangerGhostButtonClass,
  ghostIconButtonClass,
  inputClass,
  secondaryButtonClass,
} from "@/components/ui/styles";
import {
  TASK_CATEGORIES,
  TASK_CATEGORY_MAP,
  TASK_REPEAT_WEEKS,
} from "@/lib/mes/constants";
import type {
  MonthWeekSummary,
  TaskCategory,
  WeekTask,
} from "@/lib/mes/types";

interface WeeklyTasksProps {
  weeks: MonthWeekSummary[];
  tasks: WeekTask[];
  initialWeek: string;
  today: string;
}

type DeleteScope = "single" | "future";

export function WeeklyTasks({
  weeks,
  tasks,
  initialWeek,
  today,
}: WeeklyTasksProps) {
  const fallbackWeek = weeks[0]?.semanaInicio ?? initialWeek;
  const [selectedWeek, setSelectedWeek] = useState(
    weeks.some((week) => week.semanaInicio === initialWeek)
      ? initialWeek
      : fallbackWeek,
  );
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<WeekTask | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [, startToggleTransition] = useTransition();

  const activeWeek =
    weeks.find((week) => week.semanaInicio === selectedWeek) ?? weeks[0];
  if (!activeWeek) return null;

  const activeWeekIndex = weeks.findIndex(
    (week) => week.semanaInicio === activeWeek.semanaInicio,
  );
  const weekTasks = tasks.filter(
    (task) => task.semana_inicio === activeWeek.semanaInicio,
  );
  const isCurrentWeek =
    today >= activeWeek.days[0] && today <= activeWeek.days[6];
  const totalDone = tasks.filter((task) => task.concluida).length;

  function handleToggle(task: WeekTask) {
    setPendingTaskId(task.id);
    setToggleError(null);
    startToggleTransition(async () => {
      const result = await toggleTask(task.id, !task.concluida);
      setPendingTaskId(null);
      if (!result.ok) {
        setToggleError(result.error);
      }
    });
  }

  function closeDeleteModal() {
    if (isDeleting) return;
    setTaskToDelete(null);
    setDeleteError(null);
  }

  function handleDelete(scope: DeleteScope) {
    if (!taskToDelete) return;
    setDeleteError(null);
    startDeleteTransition(async () => {
      const result = await deleteTask(taskToDelete.id, scope);
      if (result.ok) {
        setTaskToDelete(null);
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
            Tarefas da semana
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Trabalho, casa, estudo e religião. Marque o que concluiu: as tarefas
            alimentam a produtividade do dia.
          </p>
        </div>
        <span className="w-fit shrink-0 rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
          {totalDone}/{tasks.length} concluídas no mês
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Semanas do mês"
        className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {weeks.map((week, index) => {
          const active = week.semanaInicio === activeWeek.semanaInicio;
          return (
            <button
              key={week.semanaInicio}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedWeek(week.semanaInicio)}
              className={`flex min-w-[116px] shrink-0 flex-col items-start rounded-2xl border px-3 py-2 text-left transition ${
                active
                  ? "border-transparent bg-[#8b4a6b] text-white shadow-sm"
                  : "border-border bg-background/50 text-foreground hover:bg-muted"
              }`}
            >
              <span className="text-xs font-semibold">Semana {index + 1}</span>
              <span
                className={`mt-0.5 whitespace-nowrap text-[10px] ${
                  active ? "text-white/80" : "text-muted-foreground"
                }`}
              >
                {week.rangeLabel}
              </span>
            </button>
          );
        })}
      </div>

      {toggleError ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
        >
          {toggleError}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">
          Semana {activeWeekIndex + 1}
          <span className="font-normal text-muted-foreground">
            {" "}
            · {activeWeek.rangeLabel}
          </span>
        </p>
        {isCurrentWeek ? (
          <span className="rounded-full bg-[#e4c7d6]/60 px-2.5 py-0.5 text-[11px] font-medium text-[#5d3046]">
            Semana atual
          </span>
        ) : null}
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {TASK_CATEGORIES.map((category) => (
          <CategoryCard
            key={`${activeWeek.semanaInicio}-${category.value}`}
            category={category.value}
            weekStart={activeWeek.semanaInicio}
            tasks={weekTasks.filter(
              (task) => task.categoria === category.value,
            )}
            pendingTaskId={pendingTaskId}
            onToggle={handleToggle}
            onRequestDelete={(task) => {
              setDeleteError(null);
              setTaskToDelete(task);
            }}
          />
        ))}
      </div>

      {taskToDelete ? (
        <Modal
          open
          onClose={closeDeleteModal}
          title="Excluir tarefa"
          subtitle="Essa ação não pode ser desfeita."
          size="sm"
        >
          <p className="rounded-2xl bg-background/70 px-4 py-3 text-sm text-foreground">
            “{taskToDelete.tarefa}”
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              {TASK_CATEGORY_MAP[taskToDelete.categoria].label}
              {taskToDelete.repetir ? " · tarefa repetida" : ""}
            </span>
          </p>

          {taskToDelete.repetir ? (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              As tarefas repetidas são copiadas para as próximas{" "}
              {TASK_REPEAT_WEEKS} semanas. Você pode excluir só esta semana ou
              todas as ocorrências com o mesmo nome e categoria a partir desta.
            </p>
          ) : null}

          <div className="mt-4 flex flex-col gap-2">
            {taskToDelete.repetir ? (
              <>
                <button
                  type="button"
                  onClick={() => handleDelete("single")}
                  disabled={isDeleting}
                  className={dangerGhostButtonClass}
                >
                  <IconTrash />
                  Excluir só esta semana
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete("future")}
                  disabled={isDeleting}
                  className={dangerButtonClass}
                >
                  <IconTrash />
                  Excluir esta e as próximas semanas
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleDelete("single")}
                disabled={isDeleting}
                className={dangerButtonClass}
              >
                <IconTrash />
                {isDeleting ? "Excluindo..." : "Excluir tarefa"}
              </button>
            )}
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={isDeleting}
              className={secondaryButtonClass}
            >
              Cancelar
            </button>
          </div>

          {deleteError ? (
            <p
              role="alert"
              className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
            >
              {deleteError}
            </p>
          ) : null}
        </Modal>
      ) : null}
    </section>
  );
}

interface CategoryCardProps {
  category: TaskCategory;
  weekStart: string;
  tasks: WeekTask[];
  pendingTaskId: string | null;
  onToggle: (task: WeekTask) => void;
  onRequestDelete: (task: WeekTask) => void;
}

function CategoryCard({
  category,
  weekStart,
  tasks,
  pendingTaskId,
  onToggle,
  onRequestDelete,
}: CategoryCardProps) {
  const meta = TASK_CATEGORY_MAP[category];
  const [text, setText] = useState("");
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const doneCount = tasks.filter((task) => task.concluida).length;

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      setError("Escreva a tarefa antes de adicionar.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await createTask({
        semana_inicio: weekStart,
        categoria: category,
        tarefa: value,
        repetir: repeat,
      });
      if (result.ok) {
        setText("");
        setRepeat(false);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-background/50 p-4">
      <div className="flex items-center gap-2.5">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base"
          style={{ backgroundColor: meta.soft, color: meta.color }}
          aria-hidden="true"
        >
          {meta.icon}
        </span>
        <h3
          className="flex-1 text-sm font-semibold"
          style={{ color: meta.color }}
        >
          {meta.label}
        </h3>
        <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {doneCount}/{tasks.length}
        </span>
      </div>

      <ul className="mt-3 flex-1 space-y-1">
        {tasks.length === 0 ? (
          <li className="rounded-xl border border-dashed border-border px-3 py-3 text-center text-xs text-muted-foreground">
            Nenhuma tarefa nesta semana.
          </li>
        ) : (
          tasks.map((task) => (
            <li
              key={task.id}
              className={`group flex items-start gap-2.5 rounded-xl px-1.5 py-1.5 transition hover:bg-card/80 ${
                pendingTaskId === task.id ? "opacity-60" : ""
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={task.concluida}
                aria-label={
                  task.concluida
                    ? `Desmarcar ${task.tarefa}`
                    : `Concluir ${task.tarefa}`
                }
                disabled={pendingTaskId === task.id}
                onClick={() => onToggle(task)}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                  task.concluida
                    ? "border-transparent text-white"
                    : "border-border bg-card text-transparent hover:border-[#8b4a6b]"
                }`}
                style={
                  task.concluida ? { backgroundColor: meta.color } : undefined
                }
              >
                <IconCheck className="h-3.5 w-3.5" />
              </button>
              <div className="min-w-0 flex-1">
                <p
                  className={`break-words text-sm leading-snug ${
                    task.concluida
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  }`}
                >
                  {task.tarefa}
                </p>
                {task.repetir ? (
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <IconRepeat className="h-3 w-3" />
                    repete nas próximas semanas
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => onRequestDelete(task)}
                aria-label={`Excluir tarefa ${task.tarefa}`}
                className={`${ghostIconButtonClass} -mr-1 -mt-0.5 h-7 w-7 opacity-70 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}
              >
                <IconTrash className="h-3.5 w-3.5" />
              </button>
            </li>
          ))
        )}
      </ul>

      <form
        onSubmit={handleAdd}
        className="mt-3 space-y-2 border-t border-border/70 pt-3"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={`Adicionar em ${meta.label.toLowerCase()}...`}
            maxLength={160}
            aria-label={`Nova tarefa de ${meta.label}`}
            className={`${inputClass} py-1.5 text-[13px]`}
          />
          <button
            type="submit"
            disabled={isPending}
            aria-label={`Adicionar tarefa de ${meta.label}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8b4a6b] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IconPlus />
          </button>
        </div>
        <label className="flex cursor-pointer select-none items-center gap-2 text-[11px] text-muted-foreground">
          <input
            type="checkbox"
            checked={repeat}
            onChange={(event) => setRepeat(event.target.checked)}
            className="h-3.5 w-3.5 accent-[#8b4a6b]"
          />
          <span className="inline-flex items-center gap-1">
            <IconRepeat className="h-3 w-3" />
            Repetir nas próximas {TASK_REPEAT_WEEKS} semanas
          </span>
        </label>
        {error ? (
          <p role="alert" className="text-xs text-[#9c3a35]">
            {error}
          </p>
        ) : null}
      </form>
    </div>
  );
}
