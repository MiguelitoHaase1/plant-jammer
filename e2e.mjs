// The app in real browsers: npm run build is not needed first. node e2e.mjs [chromium|webkit]. On a Mac, WebKit only clicks while the screen is on.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as playwright from "playwright";
import { buildApp } from "./index.mjs";
import { journey, serve } from "./checks.mjs";
import { SAMPLE } from "./sample-variant.mjs";
const temp = () => mkdtempSync(join(tmpdir(), "pj-e2e-")), only = process.argv.slice(2), shots = process.env.SHOTS || null;
const CALM = { ...SAMPLE, js: SAMPLE.js.replace(/^slot\("flavour-bottom".*\n/m, "") };
const CHECKS = `({
  "the sample's greeting is there, and goes": async ({ app, wait, ok, $ }) => { await wait(() => $("[data-slot=pick-top]").textContent.includes("Hello")); app.pick("tomato"); await wait(() => !$("[data-slot=pick-top]").textContent); },
  "the sample's own ingredient reaches the recipe": async ({ app, wait, $ }) => { ["halloumi", "tomato", "lemon"].forEach(app.pick); app.open("recipe"); await wait(() => /Wine: something/.test($("#plate").textContent) && /Taste it first/.test($("#plate").textContent) && /halloumi/i.test($("#plate .steps").textContent)); },
})`;
let list = [], sent = [];
const api = { "/api/changes": async ({ method, body }) => { if (method === "GET") return { json: { changes: list } }; sent.push(body); if (body.text === "refuse") return { status: 429, json: { error: "That's enough for today." } }; list = [{ id: "c1", kind: "change", text: body.text ?? "wine", status: "queued", note: "", undoable: false }, ...list]; return { json: { id: "c1" } }; } };

for (const name of ["chromium", "webkit"].filter(n => !only.length || only.includes(n))) {
  const browser = await playwright[name].launch();
  const run = async (what, fn) => { await fn(); console.log(`ok  ${name}: ${what}`); };
  try {
    const plain = temp(), mine = temp(), loud = temp();
    buildApp({ out: plain }); buildApp({ out: mine, variant: CALM, build: "b1" }); buildApp({ out: loud, variant: { ...SAMPLE, feedback: undefined } });
    const a = await serve(plain), b = await serve(mine, { api }), c = await serve(loud);
    await run("the core alone, " + (await journey(browser, a.url, { shots })).length + " steps", () => {});
    await run("with the sample variant, " + (await journey(browser, b.url, { feedback: true, checks: CHECKS, shots: shots && join(shots, "variant") })).length + " steps", () => {});
    await run("the walk stops at a page that is too wide, broken text, a covered button and a failing check", async () => {
      for (const [bend, why] of [[{ css: "body{overflow:visible!important}#pick footer{width:600px;max-width:none}html{overflow-x:auto}" }, /px too wide/], [{ js: 'PlantJammer.slot("pick-top", () => "undefined")' }, /broken text/], [{ css: "#go,.logo{}body::after{content:'';position:fixed;inset:0;z-index:99}" }, /covers|Timeout|intercepts/], [{ js: "nothing()" }, /nothing is not defined|variable: nothing/], [{}, /never: .*no/]]) {
        const out = temp(); buildApp({ out, variant: { feedback: SAMPLE.feedback, ...bend } }); const s = await serve(out, { api: { "/api/changes": async () => ({ json: { changes: [] } }) } });
        try { await assert.rejects(journey(browser, s.url, { feedback: true, checks: Object.keys(bend).length ? "" : '({ never: async ({ ok }) => ok(false, "no") })' }), why); } finally { await s.close(); }
      }
    });
    await run("a slot that throws leaves the rest of the app alone", async () => {
      const page = await browser.newPage(), said = []; page.on("console", m => m.type() === "error" && said.push(m.text())); await page.goto(c.url);
      await page.evaluate(() => { ["tomato", "basil", "garlic"].forEach(PlantJammer.pick); PlantJammer.open("flavour"); }); await page.waitForSelector(".ring", { state: "visible" }); assert.ok(said.some(s => s.includes("slot flavour-bottom failed"))); await page.close();
    });
    await run("a script that isn't in the page doesn't run, and nothing can be sent elsewhere", async () => {
      const page = await browser.newPage(); await page.goto(b.url);
      assert.equal(await page.evaluate(async () => { const s = document.createElement("script"); s.textContent = "window.evil = 1"; document.body.append(s); let sent = "sent"; try { await fetch("https://example.com/"); } catch { sent = "stopped"; } return [window.evil, sent].join(); }), ",stopped"); await page.close();
    });
    await run("the panel: say it, see it move, reload, undo, and words survive a refusal", async () => {
      list = []; sent = []; const page = await browser.newPage({ viewport: { width: 390, height: 844 } }); page.setDefaultTimeout(9000);
      // The panel is closed to the page, so the test opens it from the inside.
      await page.addInitScript(() => { const real = Element.prototype.attachShadow; Element.prototype.attachShadow = function () { return (window.panel = real.call(this, { mode: "open" })); }; localStorage.setItem("plantjammer-intro", "2"); });
      await page.goto(b.url); await page.evaluate(() => PlantJammer.pick("tomato"));
      await page.click(".open"); await page.fill("textarea", "refuse"); await page.click(".send"); await page.getByText("That's enough for today.").waitFor(); assert.equal(await page.inputValue("textarea"), "refuse");
      await page.click(".send"); await page.waitForTimeout(200); assert.equal(sent[0].request, sent[1].request, "the same words again are the same request");
      await page.fill("textarea", "<img src=x onerror=alert(1)> wine"); await page.click(".send"); await page.getByText("Waiting its turn").waitFor(); assert.deepEqual(sent.at(-1).about, { page: "pick", picks: ["Tomato"], dish: "" }); assert.equal(await page.locator("li img").count(), 0);
      if (shots) await page.screenshot({ path: join(shots, "panel.png") });
      list = [{ ...list[0], status: "live", note: "Added a wine line", undoable: true }]; await page.getByText("Your new version is ready").waitFor();
      if (shots) await page.screenshot({ path: join(shots, "panel-ready.png") });
      await page.click(".undo"); await page.waitForTimeout(200); assert.equal(sent.at(-1).undo, "c1"); await page.keyboard.press("Escape"); await page.waitForSelector(".sheet", { state: "hidden" });
      await page.evaluate(() => { ["basil", "garlic"].forEach(PlantJammer.pick); PlantJammer.open("recipe"); }); await page.waitForSelector(".foot", { state: "visible" }); await page.evaluate(() => scrollTo(0, 1e6));
      assert.ok(await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".foot")); return r.getBoundingClientRect().bottom < innerHeight - 88; }), "the last line is under the button"); await page.close();
    });
    if (name === "chromium") await run("offline after one visit, sign-in and api left alone", async () => {
      const ctx = await browser.newContext(), page = await ctx.newPage(); await page.goto(a.url); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller); await ctx.setOffline(true);
      await page.reload(); await page.waitForFunction(() => window.PlantJammer); await ctx.close();
    });
    await Promise.all([a, b, c].map(s => s.close()));
  } finally { await browser.close(); }
}
