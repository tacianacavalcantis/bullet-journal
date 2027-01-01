"use client";

import { useState } from "react";
import { GoalCard } from "@/components/metas/goal-card";
import { GoalFormModal } from "@/components/metas/goal-form-modal";
import { IconPlus } from "@/components/ui/icons";
import { cardClass, primaryButtonClass } from "@/components/ui/styles";
import { MAX_ACTIVE_GOALS } from "@/lib/metas/constants";
import type { GoalWithTasks } from "@/lib/metas/types";
import { todayIso } from "@/lib/mes/dates";

const LIMIT_MESSAGE =
  "Você já tem 4 metas ativas. Conclua ou arquive uma meta para liberar espaço.";

interface GoalsBoardProps {
  goals: GoalWithTasks[];
}

export function GoalsBoard({ goals }: GoalsBoardProps) {
  const today = todayIso();
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalWithTasks | null>(null);

  const active = goals.filter((goal) => goal.status === "ativa");
  const completed = goals.filter((goal) => goal.status === "concluida");
  const archived = goals.filter((goal) => goal.status === "arquivada");
  const limitReached = active.length >= MAX_ACTIVE_GOALS;
  const canActivate = active.length < MAX_ACTIVE_GOALS;

  function openCreate() {
    if (limitReached) return;
    setEditingGoal(null);
    setFormOpen(true);
  }

  function openEdit(goal: GoalWithTasks) {
    setEditingGoal(goal);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingGoal(null);
  }

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Metas ativas
            </p>
            <p className="mt-1 font-serif text-3xl text-foreground">
              {active.length}
              <span className="text-base text-muted-foreground">
                /{MAX_ACTIVE_GOALS}
              </span>
            </p>
            <div
              className="mt-3 flex items-center gap-1.5"
              role="img"
              aria-label={`${active.length} de ${MAX_ACTIVE_GOALS} metas ativas`}
            >
              {Array.from({ length: MAX_ACTIVE_GOALS }).map((_, index) => (
                <span
                  key={index}
                  className={`h-2 w-8 rounded-full transition-colors ${
                    index < active.length ? "bg-[#8b4a6b]" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              onClick={openCreate}
              disabled={limitReached}
              title={limitReached ? LIMIT_MESSAGE : undefined}
              className={primaryButtonClass}
            >
              <IconPlus />
              Nova meta
            </button>
            {limitReached ? (
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-right">
                Limite de 4 metas ativas atingido. Conclua ou arquive uma meta
                para criar outra.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {MAX_ACTIVE_GOALS - active.length}{" "}
                {MAX_ACTIVE_GOALS - active.length === 1
                  ? "espaço livre"
                  : "espaços livres"}
              </p>
            )}
          </div>
        </div>

        {completed.length > 0 || archived.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <span className="rounded-full bg-muted px-3 py-1">
              {completed.length}{" "}
              {completed.length === 1 ? "concluída" : "concluídas"}
            </span>
            <span className="rounded-full bg-muted px-3 py-1">
              {archived.length} {archived.length === 1 ? "arquivada" : "arquivadas"}
            </span>
          </div>
        ) : null}
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl text-foreground sm:text-2xl">
              Em andamento
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Foque em poucas metas por vez e divida cada uma em tarefas
              menores.
            </p>
          </div>
        </div>

        {active.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-background/50 px-4 py-10 text-center">
            <p className="text-3xl" aria-hidden="true">
              🎯
            </p>
            <p className="mt-3 text-sm font-medium text-foreground">
              Você ainda não tem metas ativas
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
              Crie até 4 metas por vez, cada uma com categoria, objetivo, prazo
              e tarefas menores para acompanhar o progresso.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className={`${primaryButtonClass} mt-4`}
            >
              <IconPlus />
              Criar primeira meta
            </button>
          </div>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {active.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                today={today}
                canActivate={canActivate}
                onEdit={openEdit}
              />
            ))}
          </div>
        )}
      </section>

      {completed.length > 0 ? (
        <section>
          <h2 className="mb-3 font-serif text-xl text-foreground sm:text-2xl">
            Concluídas{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              ({completed.length})
            </span>
          </h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {completed.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                today={today}
                canActivate={canActivate}
              />
            ))}
          </div>
        </section>
      ) : null}

      {archived.length > 0 ? (
        <section>
          <h2 className="mb-3 font-serif text-xl text-foreground sm:text-2xl">
            Arquivadas{" "}
            <span className="font-sans text-sm font-normal text-muted-foreground">
              ({archived.length})
            </span>
          </h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {archived.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                today={today}
                canActivate={canActivate}
              />
            ))}
          </div>
        </section>
      ) : null}

      {formOpen ? (
        <GoalFormModal
          open
          onClose={closeForm}
          goal={editingGoal}
        />
      ) : null}
    </div>
  );
}
