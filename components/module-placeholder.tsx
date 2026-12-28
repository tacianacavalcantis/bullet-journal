import Link from "next/link";

type ModulePlaceholderProps = {
  icon: string;
  title: string;
  description: string;
  features: string[];
  accent?: string;
};

export function ModulePlaceholder({
  icon,
  title,
  description,
  features,
  accent = "bg-[#e4c7d6] text-[#5d3046]",
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl ${accent}`}
          aria-hidden="true"
        >
          {icon}
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Módulo
          </p>
          <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          🚧 Em construção
        </span>
        <h2 className="mt-5 font-serif text-xl text-foreground">
          O que vem por aqui
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 rounded-2xl bg-background/70 px-4 py-3 text-sm text-foreground"
            >
              <span className="mt-0.5 text-[#8b4a6b]" aria-hidden="true">
                ✓
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-2xl bg-[#8b4a6b] px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Voltar ao início
          </Link>
          <Link
            href="/indice"
            className="rounded-2xl border border-border px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            Ver índice
          </Link>
        </div>
      </div>
    </div>
  );
}
