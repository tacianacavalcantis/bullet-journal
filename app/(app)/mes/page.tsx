import type { Metadata } from "next";
import Link from "next/link";
import { CycleTracker } from "@/components/mes/cycle-tracker";
import { HabitTracker } from "@/components/mes/habit-tracker";
import { MonthCalendar } from "@/components/mes/month-calendar";
import { ProductivityTracker } from "@/components/mes/productivity-tracker";
import { ShoppingList } from "@/components/mes/shopping-list";
import { WeeklyTasks } from "@/components/mes/weekly-tasks";
import { IconChevronLeft, IconChevronRight } from "@/components/ui/icons";
import {
  currentMonth,
  formatMonthLabel,
  parseMonth,
  shiftMonth,
  todayIso,
} from "@/lib/mes/dates";
import { loadMonthView } from "@/lib/mes/queries";

export const metadata: Metadata = {
  title: "Mês",
};

interface MesPageProps {
  searchParams: Promise<{ mes?: string | string[] }>;
}

export default async function MesPage({ searchParams }: MesPageProps) {
  const params = await searchParams;
  const today = todayIso();
  const current = currentMonth();
  const rawMonth = Array.isArray(params.mes) ? params.mes[0] : params.mes;
  const month = parseMonth(rawMonth) ?? parseMonth(current.key)!;

  const data = await loadMonthView(month, today);
  const previous = shiftMonth(month.year, month.month, -1);
  const next = shiftMonth(month.year, month.month, 1);

  const monthLabel = formatMonthLabel(month.year, month.month);
  const monthLabelLower = monthLabel.toLowerCase();
  const previousLabel = formatMonthLabel(previous.year, previous.month);
  const nextLabel = formatMonthLabel(next.year, next.month);
  const isCurrentMonth = month.key === current.key;

  const navButtonClass =
    "inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-sm transition hover:bg-muted";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Planejamento mensal
          </p>
          <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
            {monthLabel}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Seu mês em um só lugar: calendário, tarefas por semana, hábitos,
            ciclo, produtividade e lista de compras.
          </p>
        </div>

        <nav
          aria-label="Navegação entre meses"
          className="flex items-center gap-2"
        >
          <Link
            href={`/mes?mes=${previous.key}`}
            aria-label={`Mês anterior: ${previousLabel}`}
            title={`Mês anterior: ${previousLabel}`}
            className={navButtonClass}
          >
            <IconChevronLeft />
          </Link>
          <Link
            href="/mes"
            aria-label="Ir para o mês atual"
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-2xl border border-border bg-card px-4 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted"
          >
            {isCurrentMonth ? "Mês atual" : "Hoje"}
          </Link>
          <Link
            href={`/mes?mes=${next.key}`}
            aria-label={`Próximo mês: ${nextLabel}`}
            title={`Próximo mês: ${nextLabel}`}
            className={navButtonClass}
          >
            <IconChevronRight />
          </Link>
        </nav>
      </header>

      <MonthCalendar
        key={`calendar-${month.key}`}
        weeks={data.calendarWeeks}
        eventsByDate={data.eventsByDate}
        cycleMarks={data.cycleMarks}
        moonPhases={data.moonPhases}
        today={today}
        monthLabel={monthLabelLower}
        defaultDate={data.defaultSelectedDay}
      />

      <WeeklyTasks
        key={`tasks-${month.key}`}
        weeks={data.weeks}
        tasks={data.tasks}
        initialWeek={data.defaultWeek}
        today={today}
      />

      <HabitTracker
        key={`habits-${month.key}`}
        habits={data.habits}
        logsByHabit={data.logsByHabit}
        days={data.days}
        today={today}
        monthLabel={monthLabelLower}
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <CycleTracker
            key={`cycle-${month.key}`}
            cycles={data.cycles}
            today={today}
          />
        </div>
        <div className="xl:col-span-7">
          <ProductivityTracker
            key={`productivity-${month.key}`}
            days={data.days}
            productivity={data.productivity}
            today={today}
            initialSelected={data.defaultSelectedDay}
            monthLabel={monthLabelLower}
          />
        </div>
      </div>

      <ShoppingList
        key={`shopping-${month.key}`}
        items={data.shoppingItems}
        mes={month.month}
        ano={month.year}
        monthLabel={monthLabelLower}
      />
    </div>
  );
}
