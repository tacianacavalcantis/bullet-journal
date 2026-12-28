import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Mês",
};

export default function MesPage() {
  return (
    <ModulePlaceholder
      icon="🌙"
      title="Mês"
      accent="bg-[#d7dce9] text-[#3e4b6e]"
      description="O coração da rotina: calendário em lista, semanas com abas, hábitos, ciclo menstrual, produtividade diária e lista de compras."
      features={[
        "Calendário em lista no formato dia do mês + dia da semana",
        "Semanas com abas e tarefas por categoria: trabalho, casa, estudo e religião",
        "Opção de repetir tarefas nas semanas seguintes",
        "Controle de hábitos, ciclo menstrual com previsão e lista de compras riscável",
        "Produtividade de 1 a 10 com escala de cor ligada às tarefas concluídas",
      ]}
    />
  );
}
