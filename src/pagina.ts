// pagina.ts — trilingual (EN/PT/ES) dark-premium page: a "clean orbit
// checklist". Left: an orbit ring whose satellite sweeps with the score.
// Right: the ten weighted practices as tick-off rows. Zero external assets.
import { CRITERIOS } from "./sustentabilidade.ts";

export const DICIONARIOS: Record<string, Record<string, string>> = {
  en: {
    title: "Space Sustainability Planner", subtitle: "ARA 1493 · clean-orbit checklist",
    tagline: "Tick off deorbit, passivation, tracking and friends — get a weighted score and the gaps worth closing first.",
    presetExemplary: "Exemplary imager", presetCubesat: "Typical CubeSat", presetLegacy: "Legacy relay",
    missionName: "Mission name", orbit: "Orbit", altitude: "Altitude (km)", mass: "Mass (kg)",
    lifetime: "Years left in orbit after mission",
    checklist: "Debris-mitigation checklist", checklistHint: "Tap a state for each practice. The score updates live, locally.",
    done: "Done", partial: "Partial", missing: "Missing", weight: "pts",
    score: "Sustainability score", gaps: "Close these first", noGaps: "Nothing open — every practice is done.",
    flags: "Context flags", noFlags: "No context flags for these numbers.",
    pointsLeft: "pts left",
    "band_exemplary": "Exemplary", "band_strong": "Strong", "band_developing": "Developing",
    "band_at-risk": "At risk", "band_critical": "Critical",
    "flag_long-lived-after-mission": "Stays in orbit > 25 years after the mission",
    "flag_congested-band-without-full-cam": "Congested 700–1000 km band without full collision avoidance",
    "flag_heavy-without-full-demise-design": "Heavy spacecraft without full design-for-demise",
    "flag_no-disposal-path": "No disposal plan and no propellant reserve",
    "flag_breakup-risk-unpassivated": "Not passivated — breakup risk remains",
    disclaimer: "Planning checklist only — not a compliance certification. It checks no regulation, propagates no orbit and models no re-entry; confirm requirements with your licensing authority and mission-assurance team.",
    localNote: "Local-first: runs on 127.0.0.1, nothing leaves this machine.",
  },
  pt: {
    title: "Planejador de Sustentabilidade Espacial", subtitle: "ARA 1493 · checklist de órbita limpa",
    tagline: "Marque deorbit, passivação, rastreio e companhia — receba uma nota ponderada e as lacunas que vale fechar primeiro.",
    presetExemplary: "Imageador exemplar", presetCubesat: "CubeSat típico", presetLegacy: "Repetidor legado",
    missionName: "Nome da missão", orbit: "Órbita", altitude: "Altitude (km)", mass: "Massa (kg)",
    lifetime: "Anos restantes em órbita após a missão",
    checklist: "Checklist de mitigação de detritos", checklistHint: "Toque num estado para cada prática. A nota atualiza ao vivo, localmente.",
    done: "Pronto", partial: "Parcial", missing: "Ausente", weight: "pts",
    score: "Nota de sustentabilidade", gaps: "Feche estas primeiro", noGaps: "Nada em aberto — todas as práticas prontas.",
    flags: "Alertas de contexto", noFlags: "Sem alertas de contexto para estes números.",
    pointsLeft: "pts em aberto",
    "band_exemplary": "Exemplar", "band_strong": "Forte", "band_developing": "Em evolução",
    "band_at-risk": "Em risco", "band_critical": "Crítica",
    "flag_long-lived-after-mission": "Fica em órbita > 25 anos após a missão",
    "flag_congested-band-without-full-cam": "Faixa congestionada de 700–1000 km sem evasão completa",
    "flag_heavy-without-full-demise-design": "Espaçonave pesada sem projeto completo de desintegração",
    "flag_no-disposal-path": "Sem plano de descarte e sem reserva de propelente",
    "flag_breakup-risk-unpassivated": "Sem passivação — risco de fragmentação permanece",
    disclaimer: "Apenas checklist de planejamento — não é certificação de conformidade. Não verifica nenhuma norma, não propaga órbita nem modela reentrada; confirme os requisitos com o órgão licenciador e a equipe de garantia da missão.",
    localNote: "Local-first: roda em 127.0.0.1, nada sai desta máquina.",
  },
  es: {
    title: "Planificador de Sostenibilidad Espacial", subtitle: "ARA 1493 · lista de órbita limpia",
    tagline: "Marca desorbitación, pasivación, rastreo y compañía: obtén una nota ponderada y las brechas que conviene cerrar primero.",
    presetExemplary: "Imager ejemplar", presetCubesat: "CubeSat típico", presetLegacy: "Repetidor legado",
    missionName: "Nombre de la misión", orbit: "Órbita", altitude: "Altitud (km)", mass: "Masa (kg)",
    lifetime: "Años restantes en órbita tras la misión",
    checklist: "Lista de mitigación de desechos", checklistHint: "Toca un estado para cada práctica. La nota se actualiza en vivo, localmente.",
    done: "Hecho", partial: "Parcial", missing: "Ausente", weight: "pts",
    score: "Nota de sostenibilidad", gaps: "Cierra estas primero", noGaps: "Nada pendiente: todas las prácticas están hechas.",
    flags: "Alertas de contexto", noFlags: "Sin alertas de contexto para estos números.",
    pointsLeft: "pts pendientes",
    "band_exemplary": "Ejemplar", "band_strong": "Fuerte", "band_developing": "En evolución",
    "band_at-risk": "En riesgo", "band_critical": "Crítica",
    "flag_long-lived-after-mission": "Permanece en órbita > 25 años tras la misión",
    "flag_congested-band-without-full-cam": "Banda congestionada de 700–1000 km sin evasión completa",
    "flag_heavy-without-full-demise-design": "Nave pesada sin diseño completo de desintegración",
    "flag_no-disposal-path": "Sin plan de eliminación y sin reserva de propelente",
    "flag_breakup-risk-unpassivated": "Sin pasivación: persiste el riesgo de fragmentación",
    disclaimer: "Solo lista de planificación — no es una certificación de conformidad. No verifica ninguna norma, no propaga órbitas ni modela la reentrada; confirma los requisitos con la autoridad de licencias y el equipo de aseguramiento de la misión.",
    localNote: "Local-first: corre en 127.0.0.1, nada sale de esta máquina.",
  },
};

export function paginaHtml(): string {
  const i18n = JSON.stringify(DICIONARIOS);
  const criterios = JSON.stringify(CRITERIOS.map((c) => ({ id: c.id, weight: c.weight, label: c.label })));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1493 · Space Sustainability Planner</title>
<style>
:root{--accent:#34d399;--bg:#06120e;--card:rgba(16,42,34,.66);--line:rgba(52,211,153,.22);
--text:#e7fff4;--muted:#93bfa9;--warn:#facc15;--bad:#f87171}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--text);
background:radial-gradient(900px 520px at 12% -10%,rgba(52,211,153,.20),transparent 60%),
radial-gradient(760px 480px at 105% 0%,rgba(45,212,191,.14),transparent 55%),var(--bg);min-height:100vh}
.wrap{max-width:1180px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;justify-content:space-between}
.kicker{color:var(--accent);font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:12px}
h1{margin:4px 0 6px;font-size:clamp(26px,4.4vw,42px);line-height:1.05}
.tag{color:var(--muted);max-width:640px;margin:0;line-height:1.5}
.langs{display:flex;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:5px;backdrop-filter:blur(10px)}
.langs button{border:0;background:transparent;color:var(--muted);font-weight:700;padding:7px 14px;border-radius:999px;cursor:pointer}
.langs button.on{background:var(--accent);color:#04231a}
.presets{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 14px}
.presets button{border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:999px;
padding:9px 16px;cursor:pointer;font-weight:600;backdrop-filter:blur(10px)}
.presets button:hover{border-color:var(--accent)}
.grid{display:grid;grid-template-columns:minmax(300px,420px) 1fr;gap:16px;align-items:start}
@media(max-width:820px){.grid{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:20px;backdrop-filter:blur(12px);
box-shadow:0 18px 44px rgba(0,0,0,.35)}
.orbitbox{text-align:center}
.score{font-size:76px;font-weight:800;line-height:1;color:var(--accent);font-variant-numeric:tabular-nums}
.score small{font-size:22px;color:var(--muted)}
.band{display:inline-block;margin-top:8px;padding:5px 14px;border-radius:999px;border:1px solid var(--accent);
color:var(--accent);font-weight:700}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:16px;text-align:left}
.fields label{font-size:12px;color:var(--muted);display:block}
.fields input{width:100%;margin-top:4px;background:rgba(4,20,15,.7);border:1px solid var(--line);color:var(--text);
border-radius:10px;padding:9px 10px;font-size:15px}
h2{margin:0 0 4px;font-size:20px}
.hint{color:var(--muted);margin:0 0 14px;font-size:14px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;
padding:11px 12px;border:1px solid rgba(52,211,153,.14);border-radius:14px;margin-bottom:8px;background:rgba(4,20,15,.45)}
.row .lab{flex:1 1 220px;min-width:0}
.row .lab b{display:block;font-weight:600}
.row .lab span{color:var(--muted);font-size:12.5px}
.seg{display:flex;gap:5px;flex-wrap:wrap}
.seg button{border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:999px;
padding:6px 12px;cursor:pointer;font-weight:600;font-size:13px}
.seg button.on[data-s="done"]{background:var(--accent);color:#04231a;border-color:var(--accent)}
.seg button.on[data-s="partial"]{background:var(--warn);color:#2a2002;border-color:var(--warn)}
.seg button.on[data-s="missing"]{background:var(--bad);color:#2a0505;border-color:var(--bad)}
ul{margin:8px 0 0;padding-left:18px;line-height:1.55}
.flags li{color:#fde68a}
.muted{color:var(--muted)}
footer{margin-top:18px;color:var(--muted);font-size:13.5px;line-height:1.55}
#sat{transition:transform .6s cubic-bezier(.3,1.4,.4,1);transform-origin:130px 130px}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div>
    <div class="kicker" data-i="subtitle"></div>
    <h1 data-i="title"></h1>
    <p class="tag" data-i="tagline"></p>
  </div>
  <nav class="langs" aria-label="Language">
    <button type="button" data-lang="en">EN</button>
    <button type="button" data-lang="pt">PT</button>
    <button type="button" data-lang="es">ES</button>
  </nav>
</header>

<div class="presets">
  <button type="button" id="p-exemplary" data-i="presetExemplary"></button>
  <button type="button" id="p-cubesat" data-i="presetCubesat"></button>
  <button type="button" id="p-legacy" data-i="presetLegacy"></button>
</div>

<div class="grid">
  <section class="card orbitbox">
    <svg width="260" height="260" viewBox="0 0 260 260" role="img" aria-label="orbit ring">
      <circle cx="130" cy="130" r="112" fill="none" stroke="rgba(52,211,153,.35)" stroke-width="1.5" stroke-dasharray="4 7"/>
      <circle cx="130" cy="130" r="84" fill="none" stroke="rgba(52,211,153,.18)" stroke-width="1.5"/>
      <circle cx="130" cy="130" r="46" fill="rgba(52,211,153,.14)" stroke="#34d399" stroke-width="1.5"/>
      <path d="M92 138 q38 -22 76 0" fill="none" stroke="rgba(52,211,153,.55)" stroke-width="2"/>
      <g id="sat"><circle cx="130" cy="18" r="9" fill="#34d399"/><rect x="104" y="13" width="16" height="9" rx="2" fill="#0e7490"/><rect x="140" y="13" width="16" height="9" rx="2" fill="#0e7490"/></g>
    </svg>
    <div class="score"><span id="score">–</span><small>/100</small></div>
    <div class="muted" data-i="score"></div>
    <div><span class="band" id="band">–</span></div>
    <div class="fields">
      <label><span data-i="missionName"></span><input id="f-name" value="Aurora-1 Imaging"></label>
      <label><span data-i="orbit"></span><input id="f-orbit" value="SSO 550 km"></label>
      <label><span data-i="altitude"></span><input id="f-alt" type="number" min="0" value="550"></label>
      <label><span data-i="mass"></span><input id="f-mass" type="number" min="0" value="320"></label>
      <label><span data-i="lifetime"></span><input id="f-life" type="number" min="0" value="3"></label>
    </div>
  </section>

  <div>
    <section class="card">
      <h2 data-i="checklist"></h2>
      <p class="hint" data-i="checklistHint"></p>
      <div id="rows"></div>
    </section>
    <section class="card" style="margin-top:16px">
      <h2 data-i="gaps"></h2>
      <ul id="gaps"></ul>
      <h2 data-i="flags" style="margin-top:16px"></h2>
      <ul id="flags" class="flags"></ul>
    </section>
  </div>
</div>

<footer>
  <p data-i="disclaimer"></p>
  <p data-i="localNote"></p>
</footer>
</div>
<script>
const I18N = ${i18n};
const CRITERIA = ${criterios};
const PRESETS = {
  exemplary:{name:"Aurora-1 Imaging",orbit:"SSO 550 km",alt:550,mass:320,life:3,
    items:{deorbitPlan:"done",passivation:"done",collisionAvoidance:"done",trackability:"done",propellantReserve:"done",conjunctionScreening:"done",designForDemise:"done",dataSharing:"partial",breakupPrevention:"done",endOfLifeReview:"done"}},
  cubesat:{name:"VerdeSat CubeSat",orbit:"LEO 510 km",alt:510,mass:12,life:6,
    items:{deorbitPlan:"partial",passivation:"done",collisionAvoidance:"missing",trackability:"done",propellantReserve:"missing",conjunctionScreening:"partial",designForDemise:"done",dataSharing:"done",breakupPrevention:"done",endOfLifeReview:"partial"}},
  legacy:{name:"Legacy Relay",orbit:"GEO",alt:35786,mass:2100,life:40,
    items:{deorbitPlan:"missing",passivation:"missing",collisionAvoidance:"partial",trackability:"done",propellantReserve:"missing",conjunctionScreening:"partial",designForDemise:"missing",dataSharing:"missing",breakupPrevention:"partial",endOfLifeReview:"missing"}}
};
let lang = localStorage.getItem("ara1493-lang") || "en";
if (!I18N[lang]) lang = "en";
let state = JSON.parse(JSON.stringify(PRESETS.exemplary));
const $ = (id) => document.getElementById(id);
const t = (k) => I18N[lang][k] || k;

function renderRows(){
  $("rows").innerHTML = CRITERIA.map(c =>
    '<div class="row"><div class="lab"><b>'+c.label[lang]+'</b><span>'+c.weight+" "+t("weight")+'</span></div>'+
    '<div class="seg" data-crit="'+c.id+'">'+
    ["done","partial","missing"].map(s =>
      '<button type="button" data-s="'+s+'" class="'+(state.items[c.id]===s?"on":"")+'">'+t(s)+"</button>").join("")+
    "</div></div>").join("");
  document.querySelectorAll(".seg").forEach(seg => {
    seg.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      state.items[seg.dataset.crit] = b.dataset.s; renderRows(); assess();
    }));
  });
}
async function assess(){
  const body = { lang, missions: [{ id:"UI-1",
    name: $("f-name").value || "Mission", orbit: $("f-orbit").value,
    altitudeKm: Number($("f-alt").value) || 0, massKg: Number($("f-mass").value) || 0,
    lifetimeYears: Number($("f-life").value) || 0, items: state.items }] };
  try {
    const r = await fetch("/api/assess", { method:"POST",
      headers:{"content-type":"application/json"}, body: JSON.stringify(body) });
    const a = await r.json();
    const m = a.missions[0];
    $("score").textContent = m.score;
    $("band").textContent = t("band_" + m.band);
    $("sat").style.transform = "rotate(" + (m.score * 3.6) + "deg)";
    $("gaps").innerHTML = m.gaps.length
      ? m.gaps.slice(0,5).map(g => "<li><b>"+g.criterionId+"</b> ("+g.lost+" "+t("pointsLeft")+") — "+g.action+"</li>").join("")
      : "<li>"+t("noGaps")+"</li>";
    $("flags").innerHTML = m.flags.length
      ? m.flags.map(f => "<li>"+t("flag_" + f)+"</li>").join("")
      : '<li class="muted">'+t("noFlags")+"</li>";
  } catch (e) { /* local server only; keep last result */ }
}
function applyLang(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1493 · " + t("title");
  document.querySelectorAll("[data-i]").forEach(el => el.textContent = t(el.dataset.i));
  document.querySelectorAll(".langs button").forEach(b =>
    b.classList.toggle("on", b.dataset.lang === lang));
  renderRows(); assess();
}
document.querySelectorAll(".langs button").forEach(b => b.addEventListener("click", () => {
  lang = b.dataset.lang; localStorage.setItem("ara1493-lang", lang); applyLang();
}));
function preset(key){
  state = JSON.parse(JSON.stringify(PRESETS[key]));
  $("f-name").value = state.name; $("f-orbit").value = state.orbit;
  $("f-alt").value = state.alt; $("f-mass").value = state.mass; $("f-life").value = state.life;
  renderRows(); assess();
}
$("p-exemplary").addEventListener("click", () => preset("exemplary"));
$("p-cubesat").addEventListener("click", () => preset("cubesat"));
$("p-legacy").addEventListener("click", () => preset("legacy"));
["f-name","f-orbit","f-alt","f-mass","f-life"].forEach(id =>
  $(id).addEventListener("input", assess));
applyLang();
</script>
</body>
</html>
`;
}
