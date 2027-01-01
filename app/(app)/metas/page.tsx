import type { Metadata } from "next";
import { GoalsBoard } from "@/components/metas/goals-board";
import { loadGoals } from "@/lib/metas/queries";

export const metadata: Metadata = {
  title: "Metas",
};

export default async function MetasPage() {
  const data = await loadGoals();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Planejamento pessoal
        </p>
        <h1 className="mt-1 font-serif text-3xl text-foreground sm:text-4xl">
          Metas
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Foco no que importa: no máximo 4 metas ativas por vez, cada uma com
          categoria, objetivo, prazo e tarefas menores.
        </p>
      </header>

      <GoalsBoard goals={data.goals} />
    </div>
  );
}
