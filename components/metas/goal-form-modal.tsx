"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createGoal, updateGoal } from "@/app/(app)/metas/actions";
import { Modal } from "@/components/ui/modal";
import {
  labelClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/styles";
import {
  DEFAULT_GOAL_CATEGORY,
  GOAL_CATEGORIES,
} from "@/lib/metas/constants";
import type { GoalWithTasks } from "@/lib/metas/types";
import { todayIso } from "@/lib/mes/dates";

interface GoalFormModalProps {
  open: boolean;
  onClose: () => void;
  goal?: GoalWithTasks | null;
}

export function GoalFormModal({ open, onClose, goal }: GoalFormModalProps) {
  const isEditing = Boolean(goal);
  const [categoria, setCategoria] = useState(
    goal?.categoria && GOAL_CATEGORIES.some((c) => c.value === goal.categoria)
      ? goal.categoria
      : DEFAULT_GOAL_CATEGORY.value,
  );
  const [objetivo, setObjetivo] = useState(goal?.objetivo ?? "");
  const [prazo, setPrazo] = useState(goal?.prazo ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanObjetivo = objetivo.trim();
    if (!cleanObjetivo) {
      setError("Descreva o objetivo da meta.");
      return;
    }
    if (!prazo) {
      setError("Informe um prazo para a meta.");
      return;
    }
    setError(null);

    startTransition(async () => {
      const input = { categoria, objetivo: cleanObjetivo, prazo };
      const result = goal
        ? await updateGoal(goal.id, input)
        : await createGoal(input);
      if (result.ok) {
        onClose();
      } else {
        setError(result.error);
      }
    });
  }

  function handleClose() {
    if (isPending) return;
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEditing ? "Editar meta" : "Nova meta"}
      subtitle={
        isEditing
          ? "Atualize a categoria, o objetivo ou o prazo desta meta."
          : "Defina uma meta clara, com categoria e prazo. Depois divida em tarefas menores."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className={labelClass}>Categoria</span>
          <div
            role="group"
            aria-label="Categoria da meta"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          >
            {GOAL_CATEGORIES.map((item) => {
              const selected = categoria === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  disabled={isPending}
                  onClick={() => setCategoria(item.value)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition disabled:opacity-60 ${
                    selected
                      ? "border-transparent shadow-sm"
                      : "border-border bg-background/60 text-foreground hover:bg-muted"
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: item.soft,
                          color: item.color,
                          borderColor: item.border,
                        }
                      : undefined
                  }
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span className="truncate font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="goal-objetivo" className={labelClass}>
            Objetivo
          </label>
          <textarea
            id="goal-objetivo"
            value={objetivo}
            onChange={(event) => setObjetivo(event.target.value)}
            rows={3}
            maxLength={200}
            required
            disabled={isPending}
            placeholder="Ex.: Concluir o curso de inglês até o fim do semestre"
            className={`${inputClass} resize-y`}
          />
          <p className="mt-1 text-right text-[11px] text-muted-foreground">
            {objetivo.length}/200
          </p>
        </div>

        <div>
          <label htmlFor="goal-prazo" className={labelClass}>
            Prazo
          </label>
          <input
            id="goal-prazo"
            type="date"
            value={prazo}
            onChange={(event) => setPrazo(event.target.value)}
            required
            disabled={isPending}
            min={isEditing ? undefined : todayIso()}
            className={inputClass}
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            className={secondaryButtonClass}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className={primaryButtonClass}
          >
            {isPending
              ? "Salvando..."
              : isEditing
                ? "Salvar alterações"
                : "Criar meta"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
