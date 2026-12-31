// German covers the whole core. A new or changed English line without a German one fails here, with the line in the message.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { all } from "./all.mjs";
import { CLASSICS, CUISINES, DISHES, advise, byReason, fitsDish, flavour, suggest, word } from "./cook.mjs";
import { pairScores, rank } from "./engine.mjs";
import { DE_NAMES } from "./de-names.mjs";
import { DE_LINES, DE_WORDS, german } from "./de.mjs";
import { buildPage } from "./index.mjs";

const G = german(DE_NAMES, DE_LINES, DE_WORDS); for (const x of all) G.know(x, word(x));
const missing = new Set(), need = (...lines) => { for (const s of lines) if (s && !G.knows(s)) missing.add(s); };
const none = () => { const l = [...missing]; missing.clear(); assert.deepEqual(l.slice(0, 20), [], `${l.length} lines have no German`); };
const sentences = s => s.split(/(?<=[.!?])\s+/), at = new Map(all.map((x, i) => [x.id, i])), pairs = pairScores(all), pair = (a, b) => pairs[at.get(a.id) * all.length + at.get(b.id)];
let seed = 11; const rnd = n => (seed = (seed * 16807) % 2147483647) % n, some = (from, n) => [...new Set(Array.from({ length: n }, () => from[rnd(from.length)]))];

test("every ingredient has a German name and note, and no German name is there twice", () => {
  const rows = DE_NAMES.trim().split("\n").map(l => l.split("|"));
  assert.deepEqual(rows.map(r => r[0]).sort(), all.map(x => x.id).sort());
  for (const r of rows) assert.ok(r.length === 5 && r[1] && r[4], r[0]);
  assert.equal(new Set(rows.map(r => r[1].replace(/~/g, ""))).size, rows.length);
});

test("each German line fills the same gaps as the English one", () => {
  const rows = DE_LINES.trim().split("\n").filter(l => l[0] !== "#");
  for (const l of rows) {
    const [en, de, more] = l.split(" = "); assert.ok(en && de && more === undefined, l);
    const n = (en.match(/\{\w\}/g) ?? []).length; assert.deepEqual([...new Set((de.match(/\{\d/g) ?? []).map(s => +s[1]))].sort(), Array.from({ length: n }, (_, i) => i + 1), l);
  }
  assert.equal(new Set(rows.map(l => l.split(" = ")[0])).size, rows.length, "an English line is there twice");
});

test("every sentence of every kind of recipe has German", () => {
  const dishes = Object.keys(DISHES);
  for (let k = 0; k < 6000; k++) {
    const dish = k % 3 ? dishes[k % dishes.length] : "", picks = some(dish && k % 2 ? all.filter(x => fitsDish(x.id, dish)) : all, 2 + rnd(7));
    for (const s of suggest(picks, { dish })) { need(s.title, s.tip, s.extra && s.extra + ".", s.extra && `Needs ${s.extra}.`, ...s.steps.flatMap(([n, t]) => [n, ...sentences(t)])); }
    const f = flavour(picks, dish); need(f.text, f.why);
  }
  for (const c of CLASSICS) { const picks = c.need.map(g => all[at.get(g[0])]); need(c.name); for (const s of suggest(picks, { dish: c.dish })) need(s.title, ...s.steps.flatMap(([, t]) => sentences(t))); }
  none();
});

test("the filters, the reasons on the tiles and the advice have German", () => {
  need(...Object.values(CUISINES).map(c => c.name), ...Object.values(DISHES).map(d => d.name));
  for (const c of Object.values(CUISINES)) for (const d of Object.values(DISHES)) need(`12 ingredients for ${c.name} ${d.name.toLowerCase()}. Tap the first thing you want to eat.`);
  for (let k = 0; k < 150; k++) {
    need(...rank(all, pairs, some(all, 1 + rnd(4)).map(x => at.get(x.id))).map(r => r.why));
    const a = advise(some(all, 4 + rnd(k % 5 ? 5 : 40)), pair); if (!a) continue;
    need(...byReason(a.drop).map(g => g.why)); if (a.drop.length === 2) need(`${a.drop[0].why} and ${a.drop[1].why}. The recipe leaves them out.`);
  }
  none();
});

test("the grammar: articles go, mit takes the dative, and juice stays juice", () => {
  for (const [en, de] of [
    ["Cut the tomatoes, red onion and asparagus into chunks.", "Tomaten, rote Zwiebel und grünen Spargel in grobe Stücke schneiden."],
    ["with eggs, walnuts and black beans", "mit Eiern, Walnüssen und schwarzen Bohnen"],
    ["Stir the lemon juice and honey into a sauce and spoon it over.", "Zitronensaft und Honig zu einer Soße verrühren und darüberlöffeln."],
    ["fights with egg", "streitet mit Eiern"], ["Tomato. ", "Tomate. "], ["Top with the feta.", "Feta obendrauf geben."],
    [all[0].meta + " Pick 2 more.", "Saftig, süß und sauer. Mag Salz, Fett und ein grünes Kraut. Wähle noch 2."],
  ]) assert.equal(G.tr(en), de);
});

test("food safety is said in German too", () => {
  const of = (...ids) => suggest(ids.map(id => all[at.get(id)]), {})[0].steps.map(s => sentences(s[1]).map(G.tr).join(" ")).join(" ");
  assert.match(of("kidney_beans", "tomato", "onion"), /Getrocknete Bohnen sind erst sicher, wenn sie über Nacht eingeweicht, 10 Minuten sprudelnd gekocht/);
  assert.match(of("rhubarb", "vanilla"), /Alle Blätter wegwerfen: Sie sind giftig\..*Er muss gekocht werden\./);
});

test("an ingredient of a variant keeps its name in a German sentence, and unknown text stays as it is", () => {
  const V = german(DE_NAMES, DE_LINES, DE_WORDS); V.know({ id: "halloumi", name: "Halloumi", meta: "Squeaky." }, "halloumi"); V.know({ id: "feta", name: "Good feta", meta: "Mine." }, "good feta", { name: "Good feta", meta: "Mine." });
  assert.equal(V.tr("Top with the halloumi and good feta."), "Halloumi und Good feta obendrauf geben."); assert.equal(V.tr("Squeaky."), "Squeaky."); assert.equal(V.tr("Mine."), "Mine.");
  assert.equal(V.tr("Wine: something dry."), "Wine: something dry.");
});

test("the words that stand in the page itself have German", () => {
  const html = readFileSync(new URL("page.html", import.meta.url), "utf8"), body = html.slice(html.indexOf("<body>")).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, "");
  need(...[...body.matchAll(/>([^<]*[a-z][^<]*)</gi)].map(m => m[1].trim()).filter(s => s !== "Plant Jammer"), ...[...body.matchAll(/(?:aria-label|title|placeholder)="([^"]+)"/g)].map(m => m[1]));
  none(); assert.match(buildPage(), /PlantJammerLang = \(\(\) =>/);
});
