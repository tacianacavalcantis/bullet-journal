import type { Metadata } from "next";
import Link from "next/link";
import { capitalize, MONTHS } from "@/lib/mes/dates";

export const metadata: Metadata = {
  title: "Ano",
};

interface AnoPageProps {
  searchParams: Promise<{ year?: string | string[] }>;
}

export default async function AnoPage({ searchParams }: AnoPageProps) {
  const params = await searchParams;
  const rawYear = Array.isArray(params.year) ? params.year[0] : params.year;
  const parsedYear = rawYear ? Number(rawYear) : NaN;
  const currentYear = new Date().getFullYear();
  const targetYear =
    Number.isInteger(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
      ? parsedYear
      : currentYear;

  const navButtonClass =
    "inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-foreground shadow-sm transition hover:bg-muted";

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Planejamento Anual
        </p>
        <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
          {targetYear}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Visão geral do ano {targetYear}.
        </p>
      </header>

      <nav className="mt-4 flex items-center gap-2" aria-label="Navegação entre anos">
        <Link
          href={`/ano?year=${targetYear - 1}`}
          aria-label={`Ano anterior: ${targetYear - 1}`}
          title={`Ano anterior: ${targetYear - 1}`}
          className={navButtonClass}
        >
          <span aria-hidden="true">«</span>
        </Link>
        <Link
          href="/ano"
          aria-label="Ano atual"
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-border bg-card px-4 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted"
        >
          {targetYear === currentYear ? "Ano atual" : `Ir para ${currentYear}`}
        </Link>
        <Link
          href={`/ano?year=${targetYear + 1}`}
          aria-label={`Próximo ano: ${targetYear + 1}`}
          title={`Próximo ano: ${targetYear + 1}`}
          className={navButtonClass}
        >
          <span aria-hidden="true">»</span>
        </Link>
      </nav>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {MONTHS.map((monthName, index) => {
          const month = index + 1;
          const monthKey = `${targetYear}-${String(month).padStart(2, "0")}`;
          const days = new Date(targetYear, month, 0).getDate();
          const name = capitalize(monthName);

          return (
            <Link
              key={monthKey}
              href={`/mes?mes=${monthKey}`}
              aria-label={`Abrir ${name} de ${targetYear}`}
              className="rounded-2xl border border-border bg-background/50 p-4 transition-colors hover:border-[#8b4a6b]/40 hover:bg-card"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-lg text-foreground sm:text-xl">
                  {name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {days} dias
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8">
        <p className="text-sm text-muted-foreground">
          Clique em qualquer mês para abrir a página detalhada de {targetYear}.
        </p>
      </div>
    </section>
  );
}
