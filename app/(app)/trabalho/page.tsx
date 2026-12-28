import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Trabalho",
};

export default function TrabalhoPage() {
  return (
    <ModulePlaceholder
      icon="💼"
      title="Trabalho"
      accent="bg-[#e6d9d0] text-[#6b4a36]"
      description="Espaço reservado para o controle das suas fontes de renda, com acompanhamento adaptado para cada atividade."
      features={[
        "Diferentes fontes de renda em partes separadas",
        "Controle do que foi feito adaptado para cada atividade",
        "Visão de progresso por frente de trabalho",
        "Planejamento para incluir depois, sem pressa",
      ]}
    />
  );
}
