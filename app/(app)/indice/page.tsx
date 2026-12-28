import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Índice",
};

const PAGES = [
  {
    href: "/ano",
    icon: "🗓️",
    title: "Ano",
    description:
      "Os 12 meses com calendário e lista de eventos importantes cadastrados antes do início de cada mês.",
    accent: "bg-[#dfe6d6] text-[#48603d]",
  },
  {
    href: "/metas",
    icon: "🎯",
    title: "Metas",
    description:
      "Até 4 metas ativas por vez, com categoria, prazo e tarefas menores para acompanhar.",
    accent: "bg-[#e4c7d6] text-[#5d3046]",
  },
  {
    href: "/financas",
    icon: "💳",
    title: "Finanças",
    description:
      "Entradas e saídas, contas com status, prestações fixas e variáveis, saldo e planejamento.",
    accent: "bg-[#f0dfc4] text-[#77552b]",
  },
  {
    href: "/mes",
    icon: "🌙",
    title: "Mês",
    description:
      "Calendário em lista, semanas por aba, hábitos, ciclo menstrual, produtividade e compras.",
    accent: "bg-[#d7dce9] text-[#3e4b6e]",
  },
  {
    href: "/trabalho",
    icon: "💼",
    title: "Trabalho",
    description:
      "Fontes de renda e controle adaptado para cada atividade profissional. Em breve.",
    accent: "bg-[#e6d9d0] text-[#6b4a36]",
  },
  {
    href: "/",
    icon: "🏠",
    title: "Página Inicial",
    description:
      "Resumo do mês, próximos compromissos, metas ativas e gráfico de produtividade.",
    accent: "bg-[#eadfd2] text-[#5c4633]",
  },
];

export default function IndicePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Sumário
        </p>
        <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
          Índice
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Todas as páginas do seu bullet journal digital em um só lugar.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="group rounded-3xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${page.accent}`}
                aria-hidden="true"
              >
                {page.icon}
              </span>
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  {page.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {page.description}
                </p>
                <span className="mt-4 inline-block text-xs font-medium text-[#8b4a6b] transition group-hover:translate-x-0.5">
                  Abrir página →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
