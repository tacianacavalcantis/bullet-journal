import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Finanças",
};

export default function FinancasPage() {
  return (
    <ModulePlaceholder
      icon="💳"
      title="Finanças"
      accent="bg-[#f0dfc4] text-[#77552b]"
      description="Clareza para sair da bagunça financeira: registre entradas e saídas manualmente e acompanhe contas, prestações e saldo."
      features={[
        "Últimas entradas e saídas em tabela",
        "Contas com status: pendente, paga ou atrasada",
        "Prestações fixas e variáveis",
        "Saldo atual calculado automaticamente",
        "Planejamento mensal em lista",
      ]}
    />
  );
}
