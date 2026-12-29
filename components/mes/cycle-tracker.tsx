"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  createCycle,
  deleteCycle,
  updateCycle,
} from "@/app/(app)/mes/actions";
import { ConfirmDialog } from "@/components/ui/modal";
import {
  IconDroplet,
  IconEdit,
  IconLeaf,
  IconTrash,
} from "@/components/ui/icons";
import {
  ghostIconButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/styles";
import {
  computeCycleStats,
  periodDurationDays,
} from "@/lib/mes/cycle";
import {
  formatDayMonth,
  formatDayRange,
  formatNumericDayMonth,
  formatPeriodLabel,
} from "@/lib/mes/dates";
import type { MenstrualCycle } from "@/lib/mes/types";

interface CycleTrackerProps {
  cycles: MenstrualCycle[];
  today: string;
}

function countdownLabel(days: number) {
  if (days === 0) return "Prevista para hoje";
  if (days === 1) return "Prevista para amanhã";
  if (days > 1) return `Em ${days} dias`;
  return `Atrasada há ${Math.abs(days)} ${Math.abs(days) === 1 ? "dia" : "dias"}`;
}

export function CycleTracker({ cycles, today }: CycleTrackerProps) {
  const stats = computeCycleStats(cycles, today);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [sintomas, setSintomas] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, startSaveTransition] = useTransition();
  const [cycleToDelete, setCycleToDelete] = useState<MenstrualCycle | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const history = [...cycles].sort((a, b) =>
    a.data_inicio > b.data_inicio ? -1 : a.data_inicio < b.data_inicio ? 1 : 0,
  );

  function resetForm() {
    setEditingId(null);
    setDataInicio("");
    setDataFim("");
    setSintomas("");
    setFormError(null);
  }

  function startEdit(cycle: MenstrualCycle) {
    setEditingId(cycle.id);
    setDataInicio(cycle.data_inicio);
    setDataFim(cycle.data_fim ?? "");
    setSintomas(cycle.sintomas ?? "");
    setFormError(null);
    requestAnimationFrame(() => {
      document
        .getElementById("cycle-form")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    if (!dataInicio) {
      setFormError("Informe a data de início.");
      return;
    }
    if (dataFim && dataFim < dataInicio) {
      setFormError("A data de término não pode ser anterior ao início.");
      return;
    }
    startSaveTransition(async () => {
      const payload = {
        data_inicio: dataInicio,
        data_fim: dataFim || null,
        sintomas: sintomas.trim() || null,
      };
      const result = editingId
        ? await updateCycle(editingId, payload)
        : await createCycle(payload);
      if (result.ok) {
        resetForm();
      } else {
        setFormError(result.error);
      }
    });
  }

  function handleDelete() {
    if (!cycleToDelete) return;
    setDeleteError(null);
    startDeleteTransition(async () => {
      const result = await deleteCycle(cycleToDelete.id);
      if (result.ok) {
        if (editingId === cycleToDelete.id) resetForm();
        setCycleToDelete(null);
      } else {
        setDeleteError(result.error);
      }
    });
  }

  return (
    <section className="flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="font-serif text-xl text-foreground sm:text-2xl">
          Ciclo menstrual
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Registre sua menstruação e acompanhe a previsão do próximo ciclo e da
          janela fértil.
        </p>
      </div>

      {stats.hasData && stats.nextStart && stats.lastStart ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#ecc3d4] bg-[#f7e1ea]/60 p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7a3553]">
              <IconDroplet className="h-3.5 w-3.5" />
              Próxima menstruação
            </p>
            <p className="mt-1.5 font-serif text-2xl text-foreground">
              {formatDayMonth(stats.nextStart)}
            </p>
            {stats.daysUntilNext !== null ? (
              <p className="mt-1 text-xs font-medium text-[#7a3553]">
                {countdownLabel(stats.daysUntilNext)}
              </p>
            ) : null}
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Ciclo médio de {stats.averageCycle} dias · última menstruação em{" "}
              {formatNumericDayMonth(stats.lastStart)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#c8dcc3] bg-[#e5efe2]/60 p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#3f5f3a]">
              <IconLeaf className="h-3.5 w-3.5" />
              Janela fértil estimada
            </p>
            <p className="mt-1.5 font-serif text-2xl text-foreground">
              {stats.fertileStart && stats.fertileEnd
                ? formatDayRange(stats.fertileStart, stats.fertileEnd)
                : "—"}
            </p>
            {stats.ovulation ? (
              <p className="mt-1 text-xs font-medium text-[#3f5f3a]">
                Ovulação estimada em {formatDayMonth(stats.ovulation)}
              </p>
            ) : null}
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Estimativa baseada no ciclo médio; não substitui orientação
              médica.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-background/50 px-4 py-5 text-center">
          <p className="text-sm font-medium text-foreground">
            Nenhum ciclo registrado
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Registre o início da sua menstruação para ver a previsão do próximo
            ciclo e da janela fértil.
          </p>
        </div>
      )}

      <form
        id="cycle-form"
        onSubmit={handleSubmit}
        className="mt-4 rounded-2xl border border-border bg-background/50 p-4"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {editingId ? "Editar registro" : "Registrar menstruação"}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cycle-inicio" className={labelClass}>
              Início
            </label>
            <input
              id="cycle-inicio"
              type="date"
              required
              value={dataInicio}
              onChange={(event) => setDataInicio(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cycle-fim" className={labelClass}>
              Término <span className="font-normal">(opcional)</span>
            </label>
            <input
              id="cycle-fim"
              type="date"
              value={dataFim}
              min={dataInicio || undefined}
              onChange={(event) => setDataFim(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-3">
          <label htmlFor="cycle-sintomas" className={labelClass}>
            Sintomas <span className="font-normal">(opcional)</span>
          </label>
          <input
            id="cycle-sintomas"
            type="text"
            maxLength={300}
            value={sintomas}
            onChange={(event) => setSintomas(event.target.value)}
            placeholder="Ex.: cólica, enxaqueca, cansaço"
            className={inputClass}
          />
        </div>

        {formError ? (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-[#e4b8b4] bg-[#fbefee] px-3 py-2 text-xs text-[#9c3a35]"
          >
            {formError}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className={primaryButtonClass}
          >
            {isSaving
              ? "Salvando..."
              : editingId
                ? "Salvar alterações"
                : "Salvar registro"}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              disabled={isSaving}
              className={secondaryButtonClass}
            >
              Cancelar edição
            </button>
          ) : null}
        </div>
      </form>

      {history.length > 0 ? (
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Histórico
          </p>
          <ul className="mt-2 max-h-72 space-y-2 overflow-y-auto pr-1">
            {history.map((cycle) => {
              const duration = periodDurationDays(cycle);
              return (
                <li
                  key={cycle.id}
                  className="rounded-2xl border border-border bg-background/50 px-3.5 py-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        {formatPeriodLabel(cycle.data_inicio, cycle.data_fim)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {duration
                          ? `${duration} ${duration === 1 ? "dia" : "dias"} de fluxo`
                          : "Sem data de término (5 dias estimados)"}
                      </p>
                      {cycle.sintomas ? (
                        <p className="mt-1.5 break-words text-xs leading-relaxed text-muted-foreground">
                          {cycle.sintomas}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => startEdit(cycle)}
                        aria-label="Editar registro"
                        className={ghostIconButtonClass}
                      >
                        <IconEdit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setCycleToDelete(cycle);
                        }}
                        aria-label="Excluir registro"
                        className={ghostIconButtonClass}
                      >
                        <IconTrash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(cycleToDelete)}
        onClose={() => {
          if (!isDeleting) {
            setCycleToDelete(null);
            setDeleteError(null);
          }
        }}
        title="Excluir registro"
        description={
          <>
            <p>
              O registro de{" "}
              <span className="font-medium text-foreground">
                {cycleToDelete
                  ? formatPeriodLabel(
                      cycleToDelete.data_inicio,
                      cycleToDelete.data_fim,
                    )
                  : ""}
              </span>{" "}
              será excluído e as previsões do ciclo serão recalculadas.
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
        confirmLabel="Excluir registro"
        pending={isDeleting}
        onConfirm={handleDelete}
      />
    </section>
  );
}
