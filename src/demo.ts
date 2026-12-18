// demo.ts — deterministic offline demo: 6 fictional missions, fixed date,
// plus the trilingual text report shared by `demo` and `assess`.
import { avaliar } from "./sustentabilidade.ts";
import type { Avaliacao, Lang, MissaoEntrada } from "./sustentabilidade.ts";

export const DATA_REFERENCIA = "2026-12-18";

const tudo = (v: string) => ({
  deorbitPlan: v, passivation: v, collisionAvoidance: v, trackability: v,
  propellantReserve: v, conjunctionScreening: v, designForDemise: v,
  dataSharing: v, breakupPrevention: v, endOfLifeReview: v,
});

export const MISSOES_DEMO: MissaoEntrada[] = [
  { id: "AUR-1", name: "Aurora-1 Imaging", orbit: "SSO 550 km", altitudeKm: 550, massKg: 320, lifetimeYears: 3,
    items: { ...tudo("done"), dataSharing: "partial" } },
  { id: "VRD-2", name: "VerdeSat CubeSat", orbit: "LEO 510 km", altitudeKm: 510, massKg: 12, lifetimeYears: 6,
    items: { deorbitPlan: "partial", passivation: "done", collisionAvoidance: "missing", trackability: "done",
             propellantReserve: "missing", conjunctionScreening: "partial", designForDemise: "done",
             dataSharing: "done", breakupPrevention: "done", endOfLifeReview: "partial" } },
  { id: "PLR-3", name: "Polar Watch", orbit: "SSO 820 km", altitudeKm: 820, massKg: 640, lifetimeYears: 18,
    items: { deorbitPlan: "partial", passivation: "partial", collisionAvoidance: "partial", trackability: "done",
             propellantReserve: "partial", conjunctionScreening: "done", designForDemise: "missing",
             dataSharing: "partial", breakupPrevention: "done", endOfLifeReview: "missing" } },
  { id: "LEG-4", name: "Legacy Relay", orbit: "GEO", altitudeKm: 35786, massKg: 2100, lifetimeYears: 40,
    items: { deorbitPlan: "missing", passivation: "missing", collisionAvoidance: "partial", trackability: "done",
             propellantReserve: "missing", conjunctionScreening: "partial", designForDemise: "missing",
             dataSharing: "missing", breakupPrevention: "partial", endOfLifeReview: "missing" } },
  { id: "STU-5", name: "Student Cube", orbit: "LEO 420 km", altitudeKm: 420, massKg: 3, lifetimeYears: 2,
    items: { deorbitPlan: "done", passivation: "done", collisionAvoidance: "missing", trackability: "partial",
             propellantReserve: "missing", conjunctionScreening: "missing", designForDemise: "done",
             dataSharing: "partial", breakupPrevention: "done", endOfLifeReview: "done" } },
  { id: "TUG-6", name: "Debris Tug Demo", orbit: "LEO 650 km", altitudeKm: 650, massKg: 450, lifetimeYears: 5,
    items: { ...tudo("done"), endOfLifeReview: "partial" } },
];

export function executarDemo(lang: Lang = "en"): Avaliacao {
  return avaliar(MISSOES_DEMO, lang, DATA_REFERENCIA);
}

const TEXTOS: Record<Lang, Record<string, string>> = {
  en: { title: "ARA 1493 Space Sustainability Planner", demo: "demo (fictional missions)",
        missions: "Missions", average: "Fleet average", bands: "Bands", score: "score",
        gaps: "Top gaps to close", lost: "pts left", flags: "flags",
        weakest: "Weakest criterion across the fleet", best: "Best", weakestMission: "Needs most work" },
  pt: { title: "ARA 1493 Planejador de Sustentabilidade Espacial", demo: "demo (missões fictícias)",
        missions: "Missões", average: "Média da frota", bands: "Faixas", score: "nota",
        gaps: "Maiores lacunas a fechar", lost: "pts em aberto", flags: "alertas",
        weakest: "Critério mais fraco da frota", best: "Melhor", weakestMission: "Precisa de mais trabalho" },
  es: { title: "ARA 1493 Planificador de Sostenibilidad Espacial", demo: "demo (misiones ficticias)",
        missions: "Misiones", average: "Promedio de la flota", bands: "Bandas", score: "nota",
        gaps: "Mayores brechas por cerrar", lost: "pts pendientes", flags: "alertas",
        weakest: "Criterio más débil de la flota", best: "Mejor", weakestMission: "Necesita más trabajo" },
};

export function relatorio(a: Avaliacao, titulo?: string): string {
  const t = TEXTOS[a.lang];
  const s = a.summary;
  const lines = [
    `${t.title} — ${titulo ?? t.demo} (${s.referenceDate})`,
    `${t.missions}: ${s.missionCount} · ${t.average}: ${s.averageScore}/100`,
    `${t.bands}: exemplary ${s.bands.exemplary} · strong ${s.bands.strong} · developing ${s.bands.developing} · at-risk ${s.bands["at-risk"]} · critical ${s.bands.critical}`,
    "",
    ...a.missions.map((m) =>
      `  ${m.id.padEnd(6)} ${m.name.padEnd(18)} ${m.orbit.padEnd(11)} ${t.score} ${String(m.score).padStart(5)}/100  ${m.band.padEnd(11)} ✓${m.doneCount} ◐${m.partialCount} ✗${m.missingCount}` +
      (m.flags.length ? `\n         ${t.flags}: ${m.flags.join(", ")}` : "")),
    "",
    `${t.gaps}:`,
    ...a.missions.flatMap((m) => m.gaps.slice(0, 2).map((g) =>
      `  [${m.id}] ${g.criterionId} (${g.status}, ${g.lost} ${t.lost}) — ${g.action}`)),
    "",
    `${t.best}: ${s.bestMissionId} · ${t.weakestMission}: ${s.weakestMissionId}`,
    `${t.weakest}: ${s.weakestCriterionId} (${s.weakestCriterionLost} ${t.lost})`,
    "",
    a.disclaimer,
  ];
  return lines.join("\n") + "\n";
}
