import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DICIONARIOS, paginaHtml } from "../src/pagina.ts";
import { CRITERIOS } from "../src/sustentabilidade.ts";

const root = new URL("..", import.meta.url);

test("en/pt/es dictionaries have exactly the same keys, none empty", () => {
  const langs = Object.keys(DICIONARIOS).sort();
  assert.deepEqual(langs, ["en", "es", "pt"]);
  const ref = Object.keys(DICIONARIOS.en).sort();
  assert.ok(ref.length >= 25);
  for (const lang of langs) {
    assert.deepEqual(Object.keys(DICIONARIOS[lang]).sort(), ref, lang);
    for (const [k, v] of Object.entries(DICIONARIOS[lang]))
      assert.ok(v.trim().length > 0, `${lang}.${k} empty`);
  }
});

test("every criterion label/action exists in the 3 languages", () => {
  for (const c of CRITERIOS)
    for (const lang of ["en", "pt", "es"] as const) {
      assert.ok(c.label[lang].trim(), `${c.id} label ${lang}`);
      assert.ok(c.action[lang].trim(), `${c.id} action ${lang}`);
    }
});

test("page has selector, localStorage persistence, EN default, lang switching", () => {
  const html = paginaHtml();
  for (const l of ["en", "pt", "es"]) assert.ok(html.includes(`data-lang="${l}"`), l);
  assert.ok(html.includes('localStorage.getItem("ara1493-lang") || "en"'));
  assert.ok(html.includes('localStorage.setItem("ara1493-lang"'));
  assert.ok(html.includes("document.documentElement.lang"));
  assert.ok(html.includes('<html lang="en">'));
  assert.ok(html.includes("#34d399"));
  assert.ok(!html.includes("http://") && !html.includes("https://"), "no external assets");
});

test("the 3 READMEs exist, link each other at the top and show demo.gif", () => {
  const en = readFileSync(new URL("README.md", root), "utf-8");
  const pt = readFileSync(new URL("README.pt-BR.md", root), "utf-8");
  const es = readFileSync(new URL("README.es.md", root), "utf-8");
  for (const [nome, texto] of [["en", en], ["pt", pt], ["es", es]] as const) {
    assert.ok(texto.includes("README.md"), nome);
    assert.ok(texto.includes("README.pt-BR.md"), nome);
    assert.ok(texto.includes("README.es.md"), nome);
    assert.ok(texto.includes("assets/demo.gif"), nome);
    assert.ok(texto.includes("14930"), nome);
  }
  assert.match(en, /not a compliance certification/);
  assert.match(pt, /não é certificação de conformidade/);
  assert.match(es, /no es una certificación de conformidad/);
});
