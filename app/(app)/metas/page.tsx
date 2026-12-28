import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Metas",
};

export default function MetasPage() {
  return (
    <ModulePlaceholder
      icon="🎯"
      title="Metas"
      accent="bg-[#e4c7d6] text-[#5d3046]"
      description="Foco no que importa: no máximo 4 metas ativas por vez, cada uma com categoria, objetivo, prazo e tarefas menores."
      features={[
        "Limite de 4 metas ativas ao mesmo tempo",
        "Categoria, objetivo e prazo de cada meta",
        "Divisão em tarefas menores com prazos próprios",
        "Marcar tarefas e metas como concluídas",
        "Arquivar metas concluídas sem perder o histórico",
      ]}
    />
  );
}
