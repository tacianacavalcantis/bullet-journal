import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Ano",
};

export default function AnoPage() {
  return (
    <ModulePlaceholder
      icon="🗓️"
      title="Ano"
      accent="bg-[#dfe6d6] text-[#48603d]"
      description="Uma visão geral dos 12 meses com calendário e lista de eventos importantes agendados antes do início de cada mês."
      features={[
        "Página dividida em 12 partes, uma para cada mês",
        "Calendário estático de cada mês",
        "Lista de eventos importantes ao lado do calendário",
        "Eventos compartilhados com as páginas individuais de cada mês",
        "Compromissos, consultas, aniversários, feriados e fases da lua",
      ]}
    />
  );
}
