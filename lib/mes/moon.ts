import { MoonPhase, SearchMoonPhase } from "astronomy-engine";
import { addDaysIso, localDateOfTimestamp } from "./dates";

export interface MoonPhaseInfo {
  icon: string;
  name: string;
  /** true apenas para lua nova, quarto crescente, cheia e quarto minguante */
  principal: boolean;
}

const PRINCIPAL_PHASES = [
  { angle: 0, icon: "🌑", name: "Lua nova" },
  { angle: 90, icon: "🌓", name: "Quarto crescente" },
  { angle: 180, icon: "🌕", name: "Lua cheia" },
  { angle: 270, icon: "🌗", name: "Quarto minguante" },
];

/** Ângulo de fase (0 = nova, 90 = quarto crescente, 180 = cheia, 270 = minguante) */
function phaseAngleAtLocalNoon(iso: string) {
  // Meio-dia em America/Sao_Paulo (UTC-3)
  return MoonPhase(new Date(`${iso}T15:00:00Z`));
}

function intermediatePhase(angle: number): MoonPhaseInfo {
  if (angle < 90) return { icon: "🌒", name: "Lua crescente", principal: false };
  if (angle < 180) {
    return { icon: "🌔", name: "Gibosa crescente", principal: false };
  }
  if (angle < 270) {
    return { icon: "🌖", name: "Gibosa minguante", principal: false };
  }
  return { icon: "🌘", name: "Lua minguante", principal: false };
}

/**
 * Fases da lua para cada dia informado (YYYY-MM-DD), com as quatro fases
 * principais marcadas no dia de calendário em que acontecem (fuso do app).
 */
export function buildMoonPhases(days: string[]): Record<string, MoonPhaseInfo> {
  const result: Record<string, MoonPhaseInfo> = {};
  if (days.length === 0) return result;

  for (const day of days) {
    result[day] = intermediatePhase(phaseAngleAtLocalNoon(day));
  }

  const firstDay = days[0];
  const lastDay = days[days.length - 1];
  // Começa um dia antes para capturar fases que ocorrem logo após a meia-noite
  const windowStart = new Date(`${addDaysIso(firstDay, -1)}T00:00:00Z`);
  const limitDays = days.length + 3;

  for (const phase of PRINCIPAL_PHASES) {
    let cursor = windowStart;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const found = SearchMoonPhase(phase.angle, cursor, limitDays);
      if (!found) break;
      const iso = localDateOfTimestamp(found.date.toISOString());
      if (iso > lastDay) break;
      if (iso >= firstDay && result[iso]) {
        result[iso] = {
          icon: phase.icon,
          name: phase.name,
          principal: true,
        };
      }
      cursor = new Date(found.date.getTime() + 86_400_000);
    }
  }

  return result;
}
