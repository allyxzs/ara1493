// sustentabilidade.ts — core of ARA 1493 Space Sustainability Planner.
//
// A weighted orbital-sustainability / debris-mitigation checklist. Each
// mission is described by the state of ten practices (done / partial /
// missing, or a 0..1 fraction). The planner turns that into a 0–100 score,
// a band, the gaps that cost the most points, concrete next steps and a
// few context flags (long-lived orbit, congested band, heavy re-entry).
//
// Honest limits: this is a planning checklist over numbers YOU supply. It
// is NOT a compliance certification, does not check any regulation
// (IADC, UN COPUOS, FCC, ESA Zero Debris, national licensing...), runs no
// orbital propagation, no conjunction analysis and no re-entry modelling.

export type Lang = "en" | "pt" | "es";
export type Status = "done" | "partial" | "missing";
export type Band = "exemplary" | "strong" | "developing" | "at-risk" | "critical";

export class ErroSustentabilidade extends Error {}

export interface Criterio {
  id: string;
  weight: number; // points out of 100
  label: Record<Lang, string>;
  action: Record<Lang, string>;
}

// Weights sum to exactly 100 (asserted in the tests).
export const CRITERIOS: Criterio[] = [
  { id: "deorbitPlan", weight: 18,
    label: { en: "Deorbit / disposal plan", pt: "Plano de deorbit / descarte", es: "Plan de desorbitación / eliminación" },
    action: { en: "Write and rehearse an end-of-life disposal plan (deorbit burn or graveyard orbit) with a success-probability target.",
              pt: "Escreva e ensaie um plano de descarte de fim de vida (queima de deorbit ou órbita cemitério) com meta de probabilidade de sucesso.",
              es: "Escribe y ensaya un plan de eliminación al final de la vida útil (desorbitación u órbita cementerio) con una meta de probabilidad de éxito." } },
  { id: "passivation", weight: 14,
    label: { en: "Passivation (vent tanks, discharge batteries)", pt: "Passivação (ventilar tanques, descarregar baterias)", es: "Pasivación (ventear tanques, descargar baterías)" },
    action: { en: "Define passivation steps for every stored-energy source so the dead spacecraft cannot break up.",
              pt: "Defina a passivação de toda fonte de energia armazenada para a espaçonave morta não se fragmentar.",
              es: "Define la pasivación de toda fuente de energía almacenada para que la nave muerta no se fragmente." } },
  { id: "collisionAvoidance", weight: 14,
    label: { en: "Collision-avoidance manoeuvres (CAM)", pt: "Manobras de evasão de colisão (CAM)", es: "Maniobras de evasión de colisiones (CAM)" },
    action: { en: "Keep propulsion and operations able to execute a collision-avoidance manoeuvre within your warning window.",
              pt: "Mantenha propulsão e operação capazes de executar uma manobra de evasão dentro da sua janela de aviso.",
              es: "Mantén la propulsión y la operación capaces de ejecutar una maniobra de evasión dentro de tu ventana de aviso." } },
  { id: "trackability", weight: 12,
    label: { en: "Trackability (beacon, reflectors, ephemeris)", pt: "Rastreabilidade (beacon, refletores, efemérides)", es: "Rastreabilidad (baliza, reflectores, efemérides)" },
    action: { en: "Make the object easy to track: beacon or reflectors plus published, updated ephemeris.",
              pt: "Torne o objeto fácil de rastrear: beacon ou refletores e efemérides publicadas e atualizadas.",
              es: "Haz que el objeto sea fácil de rastrear: baliza o reflectores y efemérides publicadas y actualizadas." } },
  { id: "propellantReserve", weight: 10,
    label: { en: "Propellant reserve for disposal + CAM", pt: "Reserva de propelente p/ descarte + CAM", es: "Reserva de propelente p/ eliminación + CAM" },
    action: { en: "Ring-fence propellant for disposal and collision avoidance; never spend it on mission extension without a review.",
              pt: "Reserve propelente só para descarte e evasão; nunca o gaste em extensão de missão sem revisão.",
              es: "Reserva propelente solo para eliminación y evasión; nunca lo gastes en extender la misión sin revisión." } },
  { id: "conjunctionScreening", weight: 8,
    label: { en: "Conjunction screening routine", pt: "Rotina de triagem de conjunções", es: "Rutina de cribado de conjunciones" },
    action: { en: "Screen conjunction warnings on a fixed cadence with a named owner and an escalation path.",
              pt: "Trie os avisos de conjunção em cadência fixa, com responsável nomeado e caminho de escalação.",
              es: "Revisa los avisos de conjunción con cadencia fija, con un responsable nombrado y ruta de escalado." } },
  { id: "designForDemise", weight: 8,
    label: { en: "Design for demise (burn up on re-entry)", pt: "Projeto p/ desintegração na reentrada", es: "Diseño para desintegración en la reentrada" },
    action: { en: "Choose materials and joints that demise on re-entry instead of surviving to the ground.",
              pt: "Escolha materiais e junções que se desintegrem na reentrada em vez de sobreviver até o solo.",
              es: "Elige materiales y uniones que se desintegren en la reentrada en vez de sobrevivir hasta el suelo." } },
  { id: "dataSharing", weight: 6,
    label: { en: "Data sharing with other operators", pt: "Compartilhamento de dados c/ operadores", es: "Intercambio de datos con operadores" },
    action: { en: "Share ephemeris, manoeuvre plans and a 24/7 contact with the operator community.",
              pt: "Compartilhe efemérides, planos de manobra e um contato 24/7 com a comunidade de operadores.",
              es: "Comparte efemérides, planes de maniobra y un contacto 24/7 con la comunidad de operadores." } },
  { id: "breakupPrevention", weight: 6,
    label: { en: "Breakup prevention (no debris release)", pt: "Prevenção de fragmentação (sem liberar detritos)", es: "Prevención de fragmentación (sin liberar desechos)" },
    action: { en: "Capture every separation device and avoid releasing mission-related debris by design.",
              pt: "Capture todo dispositivo de separação e evite liberar detritos da missão por projeto.",
              es: "Captura todo dispositivo de separación y evita liberar desechos de la misión por diseño." } },
  { id: "endOfLifeReview", weight: 4,
    label: { en: "End-of-life review gate", pt: "Revisão formal de fim de vida", es: "Revisión formal de fin de vida útil" },
    action: { en: "Put a formal end-of-life review on the calendar before propellant and team run out.",
              pt: "Agende uma revisão formal de fim de vida antes de o propelente e a equipe acabarem.",
              es: "Programa una revisión formal de fin de vida útil antes de que se acaben el propelente y el equipo." } },
];

export const CRITERIO_IDS: string[] = CRITERIOS.map((c) => c.id);

export interface MissaoEntrada {
  id: string;
  name: string;
  orbit?: string;          // e.g. "LEO 550 km", "GEO", "SSO 700 km"
  altitudeKm?: number;
  massKg?: number;
  lifetimeYears?: number;  // planned years in orbit after end of mission
  items: Record<string, unknown>;
}

export interface ItemAvaliado {
  id: string;
  weight: number;
  fraction: number;        // 0..1
  status: Status;
  earned: number;          // points earned (rounded to 1 decimal)
  lost: number;            // points left on the table
  label: string;
}

export interface Lacuna {
  criterionId: string;
  lost: number;
  status: Status;
  action: string;
}

export interface MissaoAvaliada {
  id: string;
  name: string;
  orbit: string;
  altitudeKm: number | null;
  massKg: number | null;
  lifetimeYears: number | null;
  score: number;           // 0..100, 1 decimal
  band: Band;
  doneCount: number;
  partialCount: number;
  missingCount: number;
  items: ItemAvaliado[];
  gaps: Lacuna[];          // sorted by points lost, descending
  flags: string[];         // context flag codes
}

export interface Avaliacao {
  lang: Lang;
  missions: MissaoAvaliada[];
  summary: {
    referenceDate: string;
    missionCount: number;
    averageScore: number;
    bands: Record<Band, number>;
    bestMissionId: string;
    weakestMissionId: string;
    weakestCriterionId: string;   // most points lost across the fleet
    weakestCriterionLost: number;
    totalGaps: number;
  };
  disclaimer: string;
}

export const AVISOS: Record<Lang, string> = {
  en: "Planning checklist only — not a compliance certification. It checks no regulation, propagates no orbit and models no re-entry; confirm requirements with your licensing authority and mission-assurance team.",
  pt: "Apenas checklist de planejamento — não é certificação de conformidade. Não verifica nenhuma norma, não propaga órbita nem modela reentrada; confirme os requisitos com o órgão licenciador e a equipe de garantia da missão.",
  es: "Solo lista de planificación — no es una certificación de conformidad. No verifica ninguna norma, no propaga órbitas ni modela la reentrada; confirma los requisitos con la autoridad de licencias y el equipo de aseguramiento de la misión.",
};

const round1 = (v: number) => Math.round(v * 10) / 10;

export function normalizarLang(v: unknown): Lang {
  return v === "pt" || v === "es" ? v : "en";
}

/** Turn a user-supplied item state into a 0..1 fraction. */
export function fracaoDoItem(valor: unknown, criterioId: string): number {
  if (valor === undefined || valor === null) return 0; // absent = missing
  if (typeof valor === "boolean") return valor ? 1 : 0;
  if (typeof valor === "number") {
    if (!Number.isFinite(valor) || valor < 0 || valor > 1)
      throw new ErroSustentabilidade(`items.${criterioId}: number must be a fraction 0..1`);
    return valor;
  }
  if (typeof valor === "string") {
    const s = valor.trim().toLowerCase();
    if (["done", "yes", "true", "complete", "completed", "pronto", "sim", "hecho", "sí", "si"].includes(s)) return 1;
    if (["partial", "in-progress", "in_progress", "parcial", "em andamento", "en curso"].includes(s)) return 0.5;
    if (["missing", "no", "false", "none", "ausente", "não", "nao", "falta"].includes(s)) return 0;
    throw new ErroSustentabilidade(`items.${criterioId}: unknown status "${valor}" (use done|partial|missing, true|false or 0..1)`);
  }
  throw new ErroSustentabilidade(`items.${criterioId}: must be done|partial|missing, true|false or a 0..1 number`);
}

export function statusDaFracao(f: number): Status {
  return f >= 0.999 ? "done" : f <= 0.001 ? "missing" : "partial";
}

export function bandaDaNota(score: number): Band {
  if (score >= 90) return "exemplary";
  if (score >= 75) return "strong";
  if (score >= 55) return "developing";
  if (score >= 35) return "at-risk";
  return "critical";
}

function numeroOpcional(v: unknown, campo: string, missao: string): number | null {
  if (v === undefined || v === null) return null;
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0)
    throw new ErroSustentabilidade(`${missao}: ${campo} must be a non-negative number`);
  return v;
}

function avaliarMissao(m: MissaoEntrada, lang: Lang): MissaoAvaliada {
  if (!m || typeof m !== "object") throw new ErroSustentabilidade("each mission must be an object");
  const id = typeof m.id === "string" && m.id.trim() ? m.id.trim() : "";
  const name = typeof m.name === "string" && m.name.trim() ? m.name.trim() : "";
  if (!id) throw new ErroSustentabilidade("each mission needs a non-empty id");
  if (!name) throw new ErroSustentabilidade(`mission ${id}: needs a non-empty name`);
  if (!m.items || typeof m.items !== "object" || Array.isArray(m.items))
    throw new ErroSustentabilidade(`mission ${id}: items must be an object keyed by criterion id`);
  for (const chave of Object.keys(m.items))
    if (!CRITERIO_IDS.includes(chave))
      throw new ErroSustentabilidade(`mission ${id}: unknown criterion "${chave}" (valid: ${CRITERIO_IDS.join(", ")})`);

  const altitudeKm = numeroOpcional(m.altitudeKm, "altitudeKm", `mission ${id}`);
  const massKg = numeroOpcional(m.massKg, "massKg", `mission ${id}`);
  const lifetimeYears = numeroOpcional(m.lifetimeYears, "lifetimeYears", `mission ${id}`);

  const items: ItemAvaliado[] = CRITERIOS.map((c) => {
    const fraction = fracaoDoItem(m.items[c.id], c.id);
    return {
      id: c.id, weight: c.weight, fraction, status: statusDaFracao(fraction),
      earned: round1(c.weight * fraction), lost: round1(c.weight * (1 - fraction)),
      label: c.label[lang],
    };
  });
  const score = round1(items.reduce((s, i) => s + i.earned, 0));
  const gaps: Lacuna[] = items
    .filter((i) => i.lost > 0)
    .sort((a, b) => b.lost - a.lost || a.id.localeCompare(b.id))
    .map((i) => ({
      criterionId: i.id, lost: i.lost, status: i.status,
      action: CRITERIOS.find((c) => c.id === i.id)!.action[lang],
    }));

  // Context flags: simple, explainable heuristics over supplied numbers.
  const porId = new Map(items.map((i) => [i.id, i]));
  const flags: string[] = [];
  if (lifetimeYears !== null && lifetimeYears > 25) flags.push("long-lived-after-mission");
  if (altitudeKm !== null && altitudeKm >= 700 && altitudeKm <= 1000 && porId.get("collisionAvoidance")!.fraction < 1)
    flags.push("congested-band-without-full-cam");
  if (massKg !== null && massKg >= 500 && porId.get("designForDemise")!.fraction < 1)
    flags.push("heavy-without-full-demise-design");
  if (porId.get("deorbitPlan")!.fraction === 0 && porId.get("propellantReserve")!.fraction === 0)
    flags.push("no-disposal-path");
  if (porId.get("passivation")!.fraction === 0) flags.push("breakup-risk-unpassivated");

  return {
    id, name,
    orbit: typeof m.orbit === "string" && m.orbit.trim() ? m.orbit.trim() : "—",
    altitudeKm, massKg, lifetimeYears,
    score, band: bandaDaNota(score),
    doneCount: items.filter((i) => i.status === "done").length,
    partialCount: items.filter((i) => i.status === "partial").length,
    missingCount: items.filter((i) => i.status === "missing").length,
    items, gaps, flags,
  };
}

/** Accept an array, {"missions":[...]} or a single mission object. */
export function extrairMissoes(entrada: unknown): MissaoEntrada[] {
  if (Array.isArray(entrada)) return entrada as MissaoEntrada[];
  if (entrada && typeof entrada === "object") {
    const obj = entrada as Record<string, unknown>;
    if (Array.isArray(obj.missions)) return obj.missions as MissaoEntrada[];
    if (typeof obj.id === "string" && obj.items) return [entrada as MissaoEntrada];
  }
  throw new ErroSustentabilidade('input must be an array of missions, {"missions":[...]} or a single mission object');
}

export function avaliar(entrada: unknown, lang: Lang = "en", referenceDate = "2026-12-18"): Avaliacao {
  const brutas = extrairMissoes(entrada);
  if (brutas.length === 0) throw new ErroSustentabilidade("at least one mission is required");
  if (brutas.length > 200) throw new ErroSustentabilidade("at most 200 missions per assessment");
  const missions = brutas.map((m) => avaliarMissao(m, lang));
  const ids = new Set<string>();
  for (const m of missions) {
    if (ids.has(m.id)) throw new ErroSustentabilidade(`duplicate mission id "${m.id}"`);
    ids.add(m.id);
  }
  const bands: Record<Band, number> = { exemplary: 0, strong: 0, developing: 0, "at-risk": 0, critical: 0 };
  for (const m of missions) bands[m.band]++;
  const perdidoPorCriterio = new Map<string, number>();
  for (const m of missions) for (const i of m.items)
    perdidoPorCriterio.set(i.id, round1((perdidoPorCriterio.get(i.id) ?? 0) + i.lost));
  let weakestCriterionId = CRITERIO_IDS[0];
  for (const [id, lost] of perdidoPorCriterio)
    if (lost > (perdidoPorCriterio.get(weakestCriterionId) ?? 0)) weakestCriterionId = id;
  const ordenadas = [...missions].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    lang, missions,
    summary: {
      referenceDate,
      missionCount: missions.length,
      averageScore: round1(missions.reduce((s, m) => s + m.score, 0) / missions.length),
      bands,
      bestMissionId: ordenadas[0].id,
      weakestMissionId: ordenadas[ordenadas.length - 1].id,
      weakestCriterionId,
      weakestCriterionLost: perdidoPorCriterio.get(weakestCriterionId) ?? 0,
      totalGaps: missions.reduce((s, m) => s + m.gaps.length, 0),
    },
    disclaimer: AVISOS[lang],
  };
}
