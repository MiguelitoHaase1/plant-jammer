// The welcome: who gets it is decided by a few lines at the top of the page, before anything is painted. Run here as they stand in page.html.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("page.html", import.meta.url), "utf8");
const decide = html.match(/INTRO \(HTML\)[^\n]*\n<script>\n([\s\S]*?)<\/script>/)[1];
const shown = ({ hash = "", store = {}, blocked = false } = {}) => {
  const classes = new Set(), localStorage = { getItem: k => { if (blocked) throw new Error("denied"); return store[k] ?? null; } };
  new Function("location", "localStorage", "document", decide)({ hash }, localStorage, { documentElement: { classList: classes } });
  return classes.has("intro");
};
test("a first visit gets the welcome", () => assert.equal(shown(), true));
test("it shows once", () => assert.equal(shown({ store: { "plantjammer-intro": "1" } }), false));
test("saved picks: no welcome", () => assert.equal(shown({ store: { plantjammer: JSON.stringify({ stack: ["tomato"] }) } }), false));
test("saved, but nothing picked: welcome", () => assert.equal(shown({ store: { plantjammer: JSON.stringify({ stack: [], surprise: false }) } }), true));
test("a broken save doesn't stop the page", () => assert.equal(shown({ store: { plantjammer: "{" } }), true));
test("a link to a later step skips it", () => { for (const hash of ["#flavour", "#recipe"]) assert.equal(shown({ hash }), false); });
test("blocked storage: the welcome shows, and a deep link still skips it", () => { assert.equal(shown({ blocked: true }), true); assert.equal(shown({ blocked: true, hash: "#recipe" }), false); });
test("the mascot is in the page once, and small", () => {
  const all = html.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g);
  assert.equal(all.length, 1); assert.ok(all[0].length < 40_000, `${all[0].length} bytes`);
});
test("the three blocks are each there once, and the page asks for nothing outside", () => {
  for (const b of ["INTRO + TOP BAR (CSS)", "INTRO (HTML)", "INTRO (script)"]) assert.equal(html.split(`==== ${b}`).length, 2, b);
  const mine = html.match(/==== INTRO[\s\S]*?==== \/INTRO[^\n]*/g).join("");
  assert.doesNotMatch(mine, /https?:\/\//);
});
