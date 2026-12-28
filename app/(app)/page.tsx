import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const QUICK_LINKS = [
  {
    href: "/mes",
    icon: "🌙",
    title: "Mês",
    description: "Calendário, semanas, hábitos, ciclo e compras.",
  },
  {
    href: "/metas",
    icon: "🎯",
    title: "Metas",
    description: "Até 4 metas ativas com tarefas e prazos.",
  },
  {
    href: "/financas",
    icon: "💳",
    title: "Finanças",
    description: "Entradas, saídas, contas e prestações.",
  },
  {
    href: "/indice",
    icon: "📑",
    title: "Índice",
    description: "Atalho para todas as páginas do journal.",
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name =
    (user?.user_metadata?.full_name as string | undefined) ??
    (user?.user_metadata?.name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Você";
  const firstName = name.trim().split(/\s+/)[0];

  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const todayIso = toIsoDate(today);

  const [goalsResult, eventsResult, tasksResult, upcomingResult] =
    await Promise.all([
      supabase
        .from("goals")
        .select("id", { count: "exact", head: true })
        .eq("status", "ativa"),
      supabase
        .from("monthly_events")
        .select("id", { count: "exact", head: true })
        .gte("data", toIsoDate(monthStart))
        .lt("data", toIsoDate(nextMonthStart)),
      supabase
        .from("weekly_tasks")
        .select("id", { count: "exact", head: true })
        .eq("concluida", false),
      supabase
        .from("monthly_events")
        .select("id, titulo, data, tipo")
        .gte("data", todayIso)
        .order("data", { ascending: true })
        .limit(4),
    ]);

  const activeGoals = goalsResult.count ?? 0;
  const monthEvents = eventsResult.count ?? 0;
  const pendingTasks = tasksResult.count ?? 0;
  const upcomingEvents = upcomingResult.data ?? [];

  const dateLabel = capitalize(
    new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(today),
  );
  const monthLabel = capitalize(
    new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
    }).format(today),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {dateLabel}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
            Olá, {firstName} ✦
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Um resumo do seu planejamento de {monthLabel}.
          </p>
        </div>
        <Link
          href="/mes"
          className="inline-flex w-fit items-center gap-2 rounded-2xl bg-[#8b4a6b] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
        >
          Abrir página do mês
        </Link>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm md:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl text-foreground">Resumo do mês</h2>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {monthLabel}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-background/70 p-4">
              <p className="text-xs text-muted-foreground">Metas ativas</p>
              <p className="mt-1 font-serif text-3xl text-foreground">
                {activeGoals}
                <span className="text-base text-muted-foreground">/4</span>
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-[#8b4a6b] transition-all"
                  style={{ width: `${Math.min(100, (activeGoals / 4) * 100)}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-background/70 p-4">
              <p className="text-xs text-muted-foreground">Compromissos no mês</p>
              <p className="mt-1 font-serif text-3xl text-foreground">{monthEvents}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Eventos cadastrados
              </p>
            </div>

            <div className="rounded-2xl bg-background/70 p-4">
              <p className="text-xs text-muted-foreground">Tarefas pendentes</p>
              <p className="mt-1 font-serif text-3xl text-foreground">{pendingTasks}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Nas semanas cadastradas
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-serif text-xl text-foreground">Produtividade</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Escala de 1 a 10 ligada às tarefas concluídas
          </p>
          <div className="mt-5 flex h-24 items-end gap-2">
            {Array.from({ length: 7 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-1 flex-col items-center gap-1.5"
              >
                <div className="flex h-16 w-full items-end overflow-hidden rounded-lg bg-muted/70">
                  <div className="h-1.5 w-full rounded-full bg-[#d8c5d0]" />
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {["S", "T", "Q", "Q", "S", "S", "D"][index]}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Ainda sem registros. Marque seus dias na página do mês.
          </p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl text-foreground">
              Próximos compromissos
            </h2>
            <Link
              href="/mes"
              className="text-xs font-medium text-[#8b4a6b] hover:underline"
            >
              Ver no mês
            </Link>
          </div>

          {upcomingEvents.length > 0 ? (
            <ul className="mt-4 divide-y divide-border">
              {upcomingEvents.map((event) => {
                const eventDate = new Date(`${event.data}T12:00:00`);
                const day = new Intl.DateTimeFormat("pt-BR", {
                  day: "2-digit",
                }).format(eventDate);
                const monthShort = new Intl.DateTimeFormat("pt-BR", {
                  month: "short",
                })
                  .format(eventDate)
                  .replace(".", "");
                return (
                  <li key={event.id} className="flex items-center gap-4 py-3">
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#e4c7d6] text-[#5d3046]">
                      <span className="font-serif text-base leading-none">{day}</span>
                      <span className="mt-0.5 text-[9px] uppercase">
                        {monthShort}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {event.titulo}
                      </p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {event.tipo}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Nenhum compromisso futuro
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Cadastre consultas, aniversários e eventos na página do mês.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-serif text-xl text-foreground">Metas ativas</h2>
          {activeGoals === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Você ainda não tem metas ativas
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Defina até 4 objetivos por vez com tarefas menores e prazos.
              </p>
              <Link
                href="/metas"
                className="mt-4 inline-flex rounded-xl bg-[#8b4a6b] px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                Criar primeira meta
              </Link>
            </div>
          ) : (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">
                Você tem {activeGoals} de 4 metas ativas.
              </p>
              <Link
                href="/metas"
                className="mt-4 inline-flex rounded-xl bg-[#8b4a6b] px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                Ver metas
              </Link>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl text-foreground">Acesso rápido</h2>
          <Link
            href="/indice"
            className="text-xs font-medium text-[#8b4a6b] hover:underline"
          >
            Ver tudo
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-3xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-xl"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <h3 className="mt-4 font-serif text-lg text-foreground">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
              <span className="mt-4 inline-block text-xs font-medium text-[#8b4a6b] transition group-hover:translate-x-0.5">
                Abrir →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
