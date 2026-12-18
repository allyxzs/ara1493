import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let server: Server;
let base = "";

before(async () => {
  server = criarServidor();
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address() as { port: number };
  base = `http://127.0.0.1:${addr.port}`;
});
after(() => server.close());

test("health reports agente and default port 14930", async () => {
  assert.equal(PORTA_PADRAO, 14930);
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara1493", porta: 14930 });
});

test("demo endpoint returns the fictional fleet", async () => {
  const r = await fetch(`${base}/api/demo`);
  const a = await r.json() as { summary: { missionCount: number } };
  assert.equal(a.summary.missionCount, 6);
});

test("POST /api/assess scores a mission and honours lang", async () => {
  const r = await fetch(`${base}/api/assess`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ lang: "pt", missions: [{ id: "X-1", name: "X", items: { deorbitPlan: "done" } }] }),
  });
  assert.equal(r.status, 200);
  const a = await r.json() as { lang: string; missions: { score: number }[] };
  assert.equal(a.lang, "pt");
  assert.equal(a.missions[0].score, 18);
});

test("bad JSON and unknown routes are clean errors", async () => {
  const bad = await fetch(`${base}/api/assess`, { method: "POST", body: "{nope" });
  assert.equal(bad.status, 400);
  const nf = await fetch(`${base}/nope`);
  assert.equal(nf.status, 404);
});

test("page is served as HTML with the language selector", async () => {
  const r = await fetch(`${base}/`);
  const html = await r.text();
  assert.match(r.headers.get("content-type") ?? "", /text\/html/);
  assert.ok(html.includes('data-lang="en"') && html.includes('data-lang="pt"') && html.includes('data-lang="es"'));
});
