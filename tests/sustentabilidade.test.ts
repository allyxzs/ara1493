import { test } from "node:test";
import assert from "node:assert/strict";
import { avaliar, bandaDaNota, CRITERIOS, ErroSustentabilidade, fracaoDoItem } from "../src/sustentabilidade.ts";
import { executarDemo, relatorio } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

const missao = (items: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
  ({ id: "T-1", name: "Test Mission", items, ...extra });
const tudo = (v: string) => Object.fromEntries(CRITERIOS.map((c) => [c.id, v]));

test("weights sum to exactly 100 and ids are unique", () => {
  assert.equal(CRITERIOS.reduce((s, c) => s + c.weight, 0), 100);
  assert.equal(new Set(CRITERIOS.map((c) => c.id)).size, CRITERIOS.length);
});

test("all done scores 100 exemplary, all missing scores 0 critical", () => {
  const a = avaliar([missao(tudo("done"))]);
  assert.equal(a.missions[0].score, 100);
  assert.equal(a.missions[0].band, "exemplary");
  assert.equal(a.missions[0].gaps.length, 0);
  const b = avaliar([missao(tudo("missing"))]);
  assert.equal(b.missions[0].score, 0);
  assert.equal(b.missions[0].band, "critical");
  assert.equal(b.missions[0].gaps.length, CRITERIOS.length);
});

test("partial earns half the weight; gaps sorted by points lost", () => {
  const a = avaliar([missao({ deorbitPlan: "partial" })]); // rest absent = missing
  const m = a.missions[0];
  assert.equal(m.score, 9); // half of 18
  assert.equal(m.gaps[0].criterionId, "collisionAvoidance"); // 14 lost, tie with passivation broken by id
  assert.ok(m.gaps.every((g, i, arr) => i === 0 || arr[i - 1].lost >= g.lost));
});

test("item states accept bool, fraction and PT/ES words", () => {
  assert.equal(fracaoDoItem(true, "x"), 1);
  assert.equal(fracaoDoItem(false, "x"), 0);
  assert.equal(fracaoDoItem(0.25, "x"), 0.25);
  assert.equal(fracaoDoItem("pronto", "x"), 1);
  assert.equal(fracaoDoItem("parcial", "x"), 0.5);
  assert.equal(fracaoDoItem(undefined, "x"), 0);
  assert.throws(() => fracaoDoItem("maybe", "x"), ErroSustentabilidade);
  assert.throws(() => fracaoDoItem(2, "x"), ErroSustentabilidade);
});

test("band thresholds", () => {
  assert.equal(bandaDaNota(90), "exemplary");
  assert.equal(bandaDaNota(75), "strong");
  assert.equal(bandaDaNota(55), "developing");
  assert.equal(bandaDaNota(35), "at-risk");
  assert.equal(bandaDaNota(34.9), "critical");
});

test("context flags fire from supplied numbers", () => {
  const a = avaliar([missao(tudo("missing"), { altitudeKm: 820, massKg: 900, lifetimeYears: 40 })]);
  const f = a.missions[0].flags;
  assert.ok(f.includes("long-lived-after-mission"));
  assert.ok(f.includes("congested-band-without-full-cam"));
  assert.ok(f.includes("heavy-without-full-demise-design"));
  assert.ok(f.includes("no-disposal-path"));
  assert.ok(f.includes("breakup-risk-unpassivated"));
  const clean = avaliar([missao(tudo("done"), { altitudeKm: 550, massKg: 100, lifetimeYears: 3 })]);
  assert.deepEqual(clean.missions[0].flags, []);
});

test("input shapes: array, {missions}, single object; validation errors", () => {
  assert.equal(avaliar(missao(tudo("done"))).summary.missionCount, 1);
  assert.equal(avaliar({ missions: [missao(tudo("done"))] }).summary.missionCount, 1);
  assert.throws(() => avaliar([]), ErroSustentabilidade);
  assert.throws(() => avaliar([missao({ nope: "done" })]), /unknown criterion/);
  assert.throws(() => avaliar([missao(tudo("done")), missao(tudo("done"))]), /duplicate/);
  assert.throws(() => avaliar([{ name: "x", items: {} }]), ErroSustentabilidade);
  assert.throws(() => avaliar([missao(tudo("done"), { altitudeKm: -1 })]), ErroSustentabilidade);
});

test("demo is deterministic, ranked, with honest disclaimer in 3 languages", () => {
  const a = executarDemo("en"), b = executarDemo("en");
  assert.deepEqual(a, b);
  assert.equal(a.summary.missionCount, 6);
  assert.equal(a.summary.bestMissionId, "TUG-6");
  assert.equal(a.summary.weakestMissionId, "LEG-4");
  assert.match(a.disclaimer, /not a compliance certification/);
  assert.match(executarDemo("pt").disclaimer, /não é certificação/);
  assert.match(executarDemo("es").disclaimer, /no es una certificación/);
  assert.match(relatorio(executarDemo("pt")), /Sustentabilidade Espacial/);
  assert.match(relatorio(executarDemo("es")), /Sostenibilidad Espacial/);
});

test("grafico is deterministic SVG mentioning every demo mission", () => {
  const g = gerarGrafico();
  assert.equal(g, gerarGrafico());
  assert.ok(g.startsWith("<svg"));
  for (const m of executarDemo().missions) assert.ok(g.includes(m.id), m.id);
});
