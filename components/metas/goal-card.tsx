"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  archiveGoal,
  completeGoal,
  createGoalTask,
  deleteGoalTask,
  reopenGoal,
  toggleGoalTask,
} from "@/app/(app)/metas/actions";
import { ConfirmDialog } from "@/components/ui/modal";
import {
  IconArchive,
  IconCalendar,
  IconCheck,
  IconEdit,
  IconPlus,
  IconRepeat,
  IconTrash,
} from "@/components/ui/icons";
import {
  ghostIconButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/styles";
import { goalCategoryMeta } from "@/lib/metas/constants";
import {
  deadlineInfo,
  daysFromToday,
  formatGoalDate,
  formatTimestampDate,
} from "@/lib/metas/format";
import type { GoalTask, GoalWithTasks } from "@/lib/metas/types";

interface GoalCardProps {
  goal: GoalWithTasks;
  today: string;
  canActivate: boolean;
  onEdit?: (goal: GoalWithTasks) => void;
}

export function GoalCard({ goal, today, canActivate, onEdit }: GoalCardProps) {
  const meta = goalCategoryMeta(goal.categoria);
  const isActive = goal.status === "ativa";
  const doneCount = goal.tasks.filter((task) => task.concluida).length;
  const totalCount = goal.tasks.length;
  const progress = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const [taskError, setTaskError] = useState<string | null>(null);
  const [pendingTaskId, setPendingTaskId] = useState<string | null>(null);
  const [, startTaskTransition] = useTransition();

  const [tarefa, setTarefa] = useState("");
  const [prazo, setPrazo] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, startAddTransition] = useTransition();

  const [goalError, setGoalError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "concluir" | "arquivar" | "reabrir" | null
  >(null);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const busy = pendingAction !== null;
  const deadline = isActive ? deadlineInfo(goal.prazo, today, false) : null;

  function handleToggleTask(task: GoalTask) {
    setPendingTaskId(task.id);
    setTaskError(null);
    startTaskTransition(async () => {
      const result = await toggleGoalTask(task.id, !task.concluida);
      setPendingTaskId(null);
      if (!result.ok) setTaskError(result.error);
    });
  }

  function handleDeleteTask(task: GoalTask) {
    setPendingTaskId(task.id);
    setTaskError(null);
    startTaskTransition(async () => {
      const result = await deleteGoalTask(task.id);
      setPendingTaskId(null);
      if (!result.ok) setTaskError(result.error);
    });
  }

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = tarefa.trim();
    if (!value) {
      setAddError("Escreva a tarefa antes de adicionar.");
      return;
    }
    setAddError(null);
    startAddTransition(async () => {
      const result = await createGoalTask(goal.id, {
        tarefa: value,
        prazo: prazo || null,
      });
      if (result.ok) {
        setTarefa("");
        setPrazo("");
      } else {
        setAddError(result.error);
      }
    });
  }

  function handleComplete() {
    setGoalError(null);
    setPendingAction("concluir");
    startTaskTransition(async () => {
      const result = await completeGoal(goal.id);
      setPendingAction(null);
      if (!result.ok) setGoalError(result.error);
    });
  }

  function handleArchive() {
    setGoalError(null);
    setPendingAction("arquivar");
    startTaskTransition(async () => {
      const result = await archiveGoal(goal.id);
      setPendingAction(null);
      if (result.ok) {
        setConfirmArchive(false);
      } else {
        setGoalError(result.error);
      }
    });
  }

  function handleReopen() {
    setGoalError(null);
    setPendingAction("reabrir");
    startTaskTransition(async () => {
      const result = await reopenGoal(goal.id);
      setPendingAction(null);
      if (!result.ok) setGoalError(result.error);
    });
  }

  const errorBlock = (message: string | null) =>
    message ? (
      <p
        role="alert"
        className="rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
      >
        {message}
      </p>
    ) : null;

  return (
    <article
      className={`flex flex-col rounded-3xl border border-border bg-card p-5 shadow-sm ${
        busy ? "opacity-80" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
          style={{ backgroundColor: meta.soft, color: meta.color }}
        >
          <span aria-hidden="true">{meta.icon}</span>
          {meta.label}
        </span>

        {isActive ? (
          <div className="flex shrink-0 items-center gap-1">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(goal)}
                disabled={busy}
                aria-label={`Editar meta ${goal.objetivo}`}
                title="Editar meta"
                className={ghostIconButtonClass}
              >
                <IconEdit />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setGoalError(null);
                setConfirmArchive(true);
              }}
              disabled={busy}
              aria-label={`Arquivar meta ${goal.objetivo}`}
              title="Arquivar meta"
              className={ghostIconButtonClass}
            >
              <IconArchive />
            </button>
          </div>
        ) : null}
      </div>

      <h3
        className={`mt-3 break-words font-serif text-lg leading-snug sm:text-xl ${
          isActive ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {goal.objetivo}
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 text-muted-foreground">
          <IconCalendar className="h-3.5 w-3.5" />
          {goal.prazo ? formatGoalDate(goal.prazo) : "Sem prazo"}
        </span>
        {deadline ? (
          <span className={deadline.className}>{deadline.label}</span>
        ) : null}
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {totalCount === 0
              ? "Nenhuma tarefa ainda"
              : `${doneCount} de ${totalCount} ${totalCount === 1 ? "tarefa concluída" : "tarefas concluídas"}`}
          </span>
          {totalCount > 0 ? <span>{progress}%</span> : null}
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progress}%`,
              backgroundColor: meta.color,
            }}
          />
        </div>
      </div>

      {totalCount > 0 ? (
        <ul className="mt-4 space-y-2">
          {goal.tasks.map((task) => {
            const pending = pendingTaskId === task.id;
            const overdue =
              isActive &&
              !task.concluida &&
              task.prazo !== null &&
              (daysFromToday(task.prazo, today) ?? 0) < 0;

            return (
              <li
                key={task.id}
                className={`flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/50 px-3 py-2 transition ${
                  pending ? "opacity-60" : ""
                }`}
              >
                {isActive ? (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.concluida}
                    aria-label={
                      task.concluida
                        ? `Reabrir tarefa ${task.tarefa}`
                        : `Concluir tarefa ${task.tarefa}`
                    }
                    disabled={pending || busy}
                    onClick={() => handleToggleTask(task)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      task.concluida
                        ? "border-transparent bg-[#6b9b73] text-white"
                        : "border-border bg-card text-transparent hover:border-[#8b4a6b]"
                    }`}
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      task.concluida
                        ? "border-transparent bg-[#6b9b73]/70 text-white"
                        : "border-border bg-card text-transparent"
                    }`}
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <p
                    className={`break-words text-sm ${
                      task.concluida
                        ? "text-muted-foreground line-through decoration-muted-foreground/60"
                        : isActive
                          ? "text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {task.tarefa}
                  </p>
                  {task.prazo ? (
                    <span
                      className={`mt-0.5 inline-flex items-center gap-1 text-[11px] ${
                        overdue ? "font-medium text-[#9c3a35]" : "text-muted-foreground"
                      }`}
                    >
                      <IconCalendar className="h-3 w-3" />
                      {formatGoalDate(task.prazo)}
                      {overdue ? " · atrasada" : ""}
                    </span>
                  ) : null}
                </div>

                {isActive ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task)}
                    disabled={pending || busy}
                    aria-label={`Excluir tarefa ${task.tarefa}`}
                    title="Excluir tarefa"
                    className={`${ghostIconButtonClass} h-7 w-7`}
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      {isActive ? (
        <>
          <form
            onSubmit={handleAddTask}
            className="mt-3 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={tarefa}
              onChange={(event) => setTarefa(event.target.value)}
              placeholder="Adicionar tarefa menor..."
              maxLength={160}
              disabled={isAdding || busy}
              aria-label={`Nova tarefa da meta ${goal.objetivo}`}
              className={`${inputClass} min-w-0 flex-1`}
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={prazo}
                onChange={(event) => setPrazo(event.target.value)}
                disabled={isAdding || busy}
                aria-label="Prazo da tarefa (opcional)"
                className={`${inputClass} min-w-0 flex-1 sm:w-36 sm:flex-none`}
              />
              <button
                type="submit"
                disabled={isAdding || busy}
                aria-label="Adicionar tarefa"
                title="Adicionar tarefa"
                className={primaryButtonClass}
              >
                <IconPlus />
                <span className="sm:hidden">
                  {isAdding ? "..." : "Adicionar"}
                </span>
              </button>
            </div>
          </form>
          {errorBlock(addError)}
          {errorBlock(taskError)}
        </>
      ) : null}

      {isActive ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
          <button
            type="button"
            onClick={handleComplete}
            disabled={busy}
            className={primaryButtonClass}
          >
            <IconCheck />
            {pendingAction === "concluir" ? "Concluindo..." : "Concluir meta"}
          </button>
          <button
            type="button"
            onClick={() => {
              setGoalError(null);
              setConfirmArchive(true);
            }}
            disabled={busy}
            className={secondaryButtonClass}
          >
            <IconArchive />
            {pendingAction === "arquivar" ? "Arquivando..." : "Arquivar"}
          </button>
        </div>
      ) : (
        <div className="mt-4 border-t border-border/70 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {goal.status === "concluida" ? "Concluída" : "Arquivada"}
              {goal.updated_at
                ? ` em ${formatTimestampDate(goal.updated_at)}`
                : ""}
            </span>
            <button
              type="button"
              onClick={handleReopen}
              disabled={busy || !canActivate}
              title={
                !canActivate
                  ? "Limite de 4 metas ativas atingido. Conclua ou arquive outra meta antes de reabrir."
                  : "Reabrir meta"
              }
              className={secondaryButtonClass}
            >
              <IconRepeat />
              {pendingAction === "reabrir" ? "Reabrindo..." : "Reabrir"}
            </button>
          </div>
          {!canActivate ? (
            <p className="mt-2 text-[11px] text-muted-foreground">
              Limite de 4 metas ativas atingido para reabrir.
            </p>
          ) : null}
        </div>
      )}

      {goalError && !confirmArchive ? (
        <div className="mt-3">{errorBlock(goalError)}</div>
      ) : null}

      <ConfirmDialog
        open={confirmArchive}
        onClose={() => {
          if (pendingAction !== "arquivar") {
            setConfirmArchive(false);
            setGoalError(null);
          }
        }}
        title="Arquivar meta"
        description={
          <>
            <p>
              A meta <strong className="text-foreground">{goal.objetivo}</strong>{" "}
              será arquivada e sairá das metas ativas. Você poderá reabri-la
              depois, sem perder as tarefas.
            </p>
            {goalError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
              >
                {goalError}
              </p>
            ) : null}
          </>
        }
        confirmLabel="Arquivar meta"
        pending={pendingAction === "arquivar"}
        onConfirm={handleArchive}
      />
    </article>
  );
}
