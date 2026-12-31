import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const here = new URL(".", import.meta.url);
const build = vercel => {
  const env = { ...process.env }; delete env.VERCEL; if (vercel) env.VERCEL = "1";
  for (const f of ["build.mjs", "build-pwa.mjs"]) execFileSync(process.execPath, [f], { cwd: here, env });
  return readFileSync(new URL("dist/app/index.html", here), "utf8");
};

test("a build outside Vercel counts nothing", () => {
  const html = build(false);
  assert.ok(!html.includes("_vercel") && !html.includes("your phone. The app counts how often"));
});

test("on Vercel it counts an open, and a return after half an hour, and never sends the picks", () => {
  const html = build(true), code = html.match(/<script id="count">([\s\S]*?)<\/script>/)[1];
  assert.match(html, /your phone\. The app counts how often it.s opened/);
  assert.match(html, /data-disable-auto-track/);
  const run = (standalone, hidden = false) => {
    let now = 1.8e12, on; const doc = { hidden, addEventListener: (_, f) => (on = f) };
    const show = () => { doc.hidden = false; on(); }, w = { document: doc, matchMedia: () => ({ matches: standalone }), navigator: {}, Date: { now: () => now } }; w.window = w;
    vm.runInNewContext(code, w);
    return { show, sent: () => JSON.parse(JSON.stringify(w.vaq.map(a => [...a]))), away: min => { doc.hidden = true; on(); now += min * 6e4; show(); } };
  };
  const a = run(false);
  assert.deepEqual(a.sent(), [["pageview", { path: "/" }]]);
  a.away(5); assert.equal(a.sent().length, 1);
  a.away(31); assert.equal(a.sent().length, 2);
  assert.deepEqual(run(true).sent(), [["pageview", { path: "/home-screen" }]]);
  const tab = run(false, true); tab.show(); assert.equal(tab.sent().length, 1, "opened in a background tab");
  build(false);
});
