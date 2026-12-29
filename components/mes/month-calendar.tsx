"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from "@/app/(app)/mes/actions";
import { Modal } from "@/components/ui/modal";
import {
  IconDroplet,
  IconLeaf,
  IconPlus,
  IconTrash,
} from "@/components/ui/icons";
import {
  dangerButtonClass,
  dangerGhostButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/styles";
import {
  EVENT_TYPES,
  EVENT_TYPE_MAP,
  isEventType,
} from "@/lib/mes/constants";
import {
  capitalize,
  formatLongDate,
  formatNumericDate,
  isIsoDate,
  parseIsoDate,
  WEEKDAYS_SHORT,
  weekdayIso,
} from "@/lib/mes/dates";
import type { MoonPhaseInfo } from "@/lib/mes/moon";
import type {
  CalendarWeekGroup,
  CycleDayMarker,
  EventType,
  MonthEvent,
} from "@/lib/mes/types";

interface MonthCalendarProps {
  weeks: CalendarWeekGroup[];
  eventsByDate: Record<string, MonthEvent[]>;
  cycleMarks: Record<string, CycleDayMarker>;
  moonPhases: Record<string, MoonPhaseInfo>;
  today: string;
  monthLabel: string;
  /** Data sugerida para o botão "Novo evento" */
  defaultDate: string;
}

type ModalState =
  | { mode: "create"; date: string }
  | { mode: "edit"; event: MonthEvent };

function cycleBadge(marker: CycleDayMarker) {
  if (marker === "period") {
    return {
      label: "Menstruação",
      icon: <IconDroplet className="h-3 w-3" />,
      style: {
        backgroundColor: "#f7e1ea",
        borderColor: "#ecc3d4",
        color: "#7a3553",
      } as const,
      dashed: false,
    };
  }
  if (marker === "predicted") {
    return {
      label: "Menstruação prevista",
      icon: <IconDroplet className="h-3 w-3" />,
      style: {
        backgroundColor: "transparent",
        borderColor: "#e2b6c6",
        color: "#8a4a67",
      } as const,
      dashed: true,
    };
  }
  return {
    label: "Janela fértil",
    icon: <IconLeaf className="h-3 w-3" />,
    style: {
      backgroundColor: "#e5efe2",
      borderColor: "#c8dcc3",
      color: "#3f5f3a",
    } as const,
    dashed: false,
  };
}

export function MonthCalendar({
  weeks,
  eventsByDate,
  cycleMarks,
  moonPhases,
  today,
  monthLabel,
  defaultDate,
}: MonthCalendarProps) {
  const [modal, setModal] = useState<ModalState | null>(null);

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-serif text-xl text-foreground sm:text-2xl">
            Calendário do mês
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Compromissos, consultas, aniversários, feriados e fases da lua em{" "}
            {monthLabel}. Toque em um dia para adicionar.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: "create", date: defaultDate })}
          className={primaryButtonClass}
        >
          <IconPlus />
          Novo evento
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {EVENT_TYPES.map((type) => (
          <span
            key={type.value}
            className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: type.color }}
              aria-hidden="true"
            />
            {type.label}
          </span>
        ))}
      </div>

      <div className="mt-5 space-y-5">
        {weeks.map((week, weekIndex) => (
          <div key={week.semanaInicio}>
            <div className="flex items-center gap-3 px-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Semana {weekIndex + 1}
              </span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              <span className="text-[11px] text-muted-foreground">
                {week.rangeLabel}
              </span>
            </div>

            <div className="mt-1 divide-y divide-border/60">
              {week.days.map((day) => {
                const dayEvents = eventsByDate[day] ?? [];
                const moon = moonPhases[day];
                const marker = cycleMarks[day];
                const badge = marker ? cycleBadge(marker) : null;
                const isToday = day === today;
                const parts = parseIsoDate(day);
                const dayNumber = parts?.day ?? day.slice(-2);
                const weekday = WEEKDAYS_SHORT[weekdayIso(day)];

                return (
                  <div
                    key={day}
                    onClick={() => setModal({ mode: "create", date: day })}
                    className="group flex cursor-pointer items-start gap-2 rounded-2xl px-1 py-2.5 transition hover:bg-background/80 sm:gap-3 sm:px-3"
                  >
                    <div className="flex w-12 shrink-0 flex-col items-center pt-0.5 sm:w-14">
                      <span
                        className={
                          isToday
                            ? "flex h-9 w-9 items-center justify-center rounded-full bg-[#8b4a6b] font-serif text-lg text-white shadow-sm"
                            : "flex h-9 w-9 items-center justify-center font-serif text-2xl leading-none text-foreground"
                        }
                      >
                        {dayNumber}
                      </span>
                      <span
                        className={`mt-1 text-[10px] font-medium uppercase tracking-wider ${
                          isToday ? "text-[#8b4a6b]" : "text-muted-foreground"
                        }`}
                      >
                        {weekday}
                      </span>
                    </div>

                    <div className="flex min-h-9 flex-1 flex-wrap items-center gap-1.5 py-1">
                      {moon ? (
                        <span
                          title={`${moon.name} (fase aproximada)`}
                          className={
                            moon.principal
                              ? "inline-flex items-center gap-1 rounded-full bg-[#e5e8f2] px-2 py-0.5 text-[11px] font-medium text-[#3e4b6e]"
                              : "inline-flex items-center rounded-full px-1 py-0.5 text-[12px]"
                          }
                        >
                          <span aria-hidden="true">{moon.icon}</span>
                          {moon.principal ? <span>{moon.name}</span> : null}
                        </span>
                      ) : null}

                      {badge ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            badge.dashed ? "border-dashed" : ""
                          }`}
                          style={badge.style}
                        >
                          {badge.icon}
                          {badge.label}
                        </span>
                      ) : null}

                      {dayEvents.map((event) => {
                        const meta = EVENT_TYPE_MAP[event.tipo];
                        return (
                          <button
                            key={event.id}
                            type="button"
                            title={event.descricao ?? undefined}
                            onClick={(clickEvent) => {
                              clickEvent.stopPropagation();
                              setModal({ mode: "edit", event });
                            }}
                            className="inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition hover:brightness-95"
                            style={{
                              backgroundColor: meta.soft,
                              borderColor: meta.border,
                              color: meta.color,
                            }}
                          >
                            <span aria-hidden="true">{meta.icon}</span>
                            <span className="max-w-[170px] truncate sm:max-w-[280px]">
                              {event.titulo}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={(clickEvent) => {
                        clickEvent.stopPropagation();
                        setModal({ mode: "create", date: day });
                      }}
                      aria-label={`Adicionar evento em ${formatNumericDate(day)}`}
                      className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition group-hover:border-[#8b4a6b] group-hover:text-[#8b4a6b] hover:bg-[#8b4a6b] hover:text-white"
                    >
                      <IconPlus />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {modal ? (
        <EventModal
          key={
            modal.mode === "edit"
              ? `edit-${modal.event.id}`
              : `create-${modal.date}`
          }
          modal={modal}
          onClose={() => setModal(null)}
        />
      ) : null}
    </section>
  );
}

function EventModal({
  modal,
  onClose,
}: {
  modal: ModalState;
  onClose: () => void;
}) {
  const editing = modal.mode === "edit" ? modal.event : null;
  const [titulo, setTitulo] = useState(editing?.titulo ?? "");
  const [data, setData] = useState(
    editing?.data ?? (modal.mode === "create" ? modal.date : ""),
  );
  const [tipo, setTipo] = useState<EventType>(editing?.tipo ?? "compromisso");
  const [descricao, setDescricao] = useState(editing?.descricao ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const payload = { titulo, data, tipo, descricao };
      const result = editing
        ? await updateEvent(editing.id, payload)
        : await createEvent(payload);
      if (result.ok) {
        onClose();
      } else {
        setError(result.error);
      }
    });
  }

  function handleDelete() {
    if (!editing) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteEvent(editing.id);
      if (result.ok) {
        onClose();
      } else {
        setError(result.error);
        setConfirmDelete(false);
      }
    });
  }

  const subtitle = isIsoDate(data)
    ? capitalize(formatLongDate(data, { year: true }))
    : "Escolha uma data";

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? "Editar evento" : "Novo evento"}
      subtitle={subtitle}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="event-titulo" className={labelClass}>
            Título
          </label>
          <input
            id="event-titulo"
            type="text"
            required
            maxLength={120}
            autoFocus
            value={titulo}
            onChange={(event) => setTitulo(event.target.value)}
            placeholder="Ex.: Consulta com dentista"
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="event-data" className={labelClass}>
              Data
            </label>
            <input
              id="event-data"
              type="date"
              required
              value={data}
              onChange={(event) => setData(event.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="event-tipo" className={labelClass}>
              Tipo
            </label>
            <select
              id="event-tipo"
              value={tipo}
              onChange={(event) => {
                if (isEventType(event.target.value)) setTipo(event.target.value);
              }}
              className={inputClass}
            >
              {EVENT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="event-descricao" className={labelClass}>
            Descrição <span className="font-normal">(opcional)</span>
          </label>
          <textarea
            id="event-descricao"
            rows={2}
            maxLength={500}
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder="Detalhes, horário, endereço..."
            className={`${inputClass} resize-y`}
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

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          {editing ? (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isPending}
                  className={dangerButtonClass}
                >
                  <IconTrash />
                  {isPending ? "Excluindo..." : "Confirmar exclusão"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={isPending}
                  className={secondaryButtonClass}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={isPending}
                className={dangerGhostButtonClass}
              >
                <IconTrash />
                Excluir
              </button>
            )
          ) : (
            <span />
          )}

          {!confirmDelete ? (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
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
                  : editing
                    ? "Salvar alterações"
                    : "Adicionar evento"}
              </button>
            </div>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
