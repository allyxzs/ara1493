// main.ts — CLI of ARA 1493 Space Sustainability Planner.
//
//   bin/ara1493 demo [--json] [--lang en|pt|es]
//   bin/ara1493 assess exemplo/missoes.json [--json] [--lang en|pt|es]
//   bin/ara1493 grafico [file.svg]
//   bin/ara1493 serve [--porta 14930]
//   bin/ara1493 --version

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { avaliar, ErroSustentabilidade, normalizarLang, CRITERIO_IDS } from "./sustentabilidade.ts";
import { executarDemo, relatorio } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 1493 · Space Sustainability Planner ${VERSAO}
A clean-orbit checklist — local and private.

Ten weighted debris-mitigation practices (deorbit plan, passivation,
collision avoidance, trackability, propellant reserve, conjunction
screening, design for demise, data sharing, breakup prevention and an
end-of-life review) become a 0–100 score per mission, the gaps that
cost the most points, concrete next steps and context flags.
Planning aid only: not a compliance certification, no regulation is
checked, no orbit is propagated, no re-entry is modelled.

Usage:
  ./bin/ara1493 demo                            offline demo (fictional missions)
  ./bin/ara1493 demo --json --lang pt           demo as JSON, in Portuguese
  ./bin/ara1493 assess exemplo/missoes.json     assess missions from a JSON file
  ./bin/ara1493 assess file.json --json         full assessment as JSON
  ./bin/ara1493 grafico                         print assets/grafico.svg
  ./bin/ara1493 grafico out.svg                 write the chart to out.svg
  ./bin/ara1493 serve                           checklist at http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1493 --version                       version
  ./bin/ara1493 help                            this help

Input JSON: an array of missions, {"missions":[...]} or one mission.
Each mission: id, name, optional orbit/altitudeKm/massKg/lifetimeYears,
and items keyed by criterion (${CRITERIO_IDS.join(", ")})
with values done|partial|missing, true|false or a 0..1 fraction.
Absent items count as missing. --lang en|pt|es (default en).
`;

function opcao(args: string[], nome: string): string | undefined {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : undefined;
}

export function main(argv: string[]): number {
  const [cmd, ...rest] = argv;
  const langBruto = opcao(rest, "--lang");
  if (langBruto !== undefined && !["en", "pt", "es"].includes(langBruto)) {
    console.error("error: --lang must be en, pt or es");
    return 2;
  }
  const lang = normalizarLang(langBruto);
  try {
    if (cmd === "--version" || cmd === "-v" || cmd === "version") {
      console.log(`ara1493 ${VERSAO}`);
    } else if (cmd === undefined || cmd === "help" || cmd === "--help" || cmd === "-h") {
      console.log(AJUDA);
    } else if (cmd === "demo") {
      const demo = executarDemo(lang);
      console.log(rest.includes("--json") ? JSON.stringify(demo, null, 2) : relatorio(demo).trimEnd());
    } else if (cmd === "assess" || cmd === "avaliar" || cmd === "check") {
      const file = rest.find((a, i) => !a.startsWith("--") && rest[i - 1] !== "--lang");
      if (!file) throw new ErroSustentabilidade("usage: ara1493 assess <missions.json> [--json] [--lang en|pt|es]");
      let parsed: unknown;
      try { parsed = JSON.parse(readFileSync(file, "utf-8")); }
      catch (e) { throw new ErroSustentabilidade(`could not read JSON from ${file}: ${(e as Error).message}`); }
      const a = avaliar(parsed, lang);
      console.log(rest.includes("--json") ? JSON.stringify(a, null, 2) : relatorio(a, file).trimEnd());
    } else if (cmd === "grafico") {
      const svg = gerarGrafico();
      const file = rest.find((a) => !a.startsWith("--"));
      if (file) { writeFileSync(file, svg); console.log(`wrote ${file}`); }
      else process.stdout.write(svg);
    } else if (cmd === "serve") {
      const porta = Number(opcao(rest, "--porta") ?? opcao(rest, "--port") ?? PORTA_PADRAO);
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535)
        throw new ErroSustentabilidade("--porta must be an integer 1..65535");
      servir(porta);
    } else {
      console.error(`unknown command: ${cmd}\n\n${AJUDA}`);
      return 2;
    }
    return 0;
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
