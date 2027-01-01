// The first page: whether it shows is decided by a few lines at the top of the page, before anything is painted. Run here as they stand in page.html.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadRules } from "./index.mjs";
const html = readFileSync(new URL("page.html", import.meta.url), "utf8");
const decide = html.match(/INTRO \(HTML\)[^\n]*\n<script>\n([\s\S]*?)<\/script>/)[1];
const shown = ({ saved, stay = false, blocked = false } = {}) => {
  const classes = new Set(), store = (key, v) => ({ getItem: k => { if (blocked) throw new Error("denied"); return k === key ? v ?? null : null; }, removeItem() {} });
  new Function("localStorage", "sessionStorage", "document", decide)(store("plantjammer", saved), store("plantjammer-stay", stay ? "1" : null), { documentElement: { classList: { add: (...c) => c.forEach(x => classes.add(x)) } } });
  return [...classes].join(" ");
};
test("nothing picked: the first page, every time", () => { assert.equal(shown(), "start"); assert.equal(shown({ saved: JSON.stringify({ stack: [], surprise: false, cuisine: "", find: "" }) }), "start"); });
test("picks, a filter or a search from last time: straight to the columns", () => { for (const d of [{ stack: ["tomato"] }, { stack: [], cuisine: "italian" }, { dish: "soup" }, { surprise: true }, { find: "to" }]) assert.equal(shown({ saved: JSON.stringify(d) }), ""); });
test("a broken save or blocked storage doesn't stop the page", () => { assert.equal(shown({ saved: "{" }), "start"); assert.equal(shown({ blocked: true }), "start"); });
test("a flag tapped on the welcome brings the welcome back", () => assert.equal(shown({ saved: JSON.stringify({ stack: ["tomato"] }), stay: true }), "intro stay"));
test("everything on the first page is in the app, is bulk, and is there once", () => {
  const { all, cols } = loadRules(), ids = JSON.parse(html.match(/^const START = (\[.*?\]);/m)[1]);
  assert.ok(ids.length > 12); assert.equal(new Set(ids).size, ids.length); for (const id of ids) { assert.ok(all.some(x => x.id === id), id); assert.equal(cols[id], 0, id); }
});
test("the mascot is in the page once, and small", () => {
  const all = html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g);
  assert.equal(all.length, 1); assert.ok(all[0].length < 40_000, `${all[0].length} bytes`);
});
test("the three blocks are each there once, and the page asks for nothing outside", () => {
  for (const b of ["INTRO + TOP BAR (CSS)", "INTRO (HTML)", "INTRO (script)"]) assert.equal(html.split(`==== ${b}`).length, 2, b);
  const mine = html.match(/==== INTRO[\s\S]*?==== \/INTRO[^\n]*/g).join("");
  assert.doesNotMatch(mine, /https?:\/\//);
});
