// The app in real browsers: npm run build is not needed first. node e2e.mjs [chromium|webkit]. On a Mac, WebKit only clicks while the screen is on.
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as playwright from "playwright";
import { buildApp, version } from "./index.mjs";
import { NEWS } from "./news.mjs";
import { journey, serve } from "./checks.mjs";
import { EXTENSION, SAMPLE } from "./sample-variant.mjs";
const temp = () => mkdtempSync(join(tmpdir(), "pj-e2e-")), only = process.argv.slice(2), shots = process.env.SHOTS || null;
const CALM = { ...SAMPLE, js: SAMPLE.js.replace(/^slot\("flavour-bottom".*\n/m, "") };
const CHECKS = `({
  "the sample's greeting is there, and goes": async ({ app, wait, ok, $ }) => { await wait(() => $("[data-slot=pick-top]").textContent.includes("Hello")); app.pick("tomato"); await wait(() => !$("[data-slot=pick-top]").textContent); },
  "the sample's own ingredient reaches the recipe": async ({ app, wait, $ }) => { ["halloumi", "tomato", "lemon"].forEach(app.pick); app.open("recipe"); await wait(() => /Wine: something/.test($("#plate").textContent) && /Taste it first/.test($("#plate").textContent) && /halloumi/i.test($("#plate .steps").textContent)); },
})`;
let list = [], sent = [], live = "", whole = [], held = null;
const api = { "/api/changes": async ({ method, body, query }) => { if (method === "GET") return { json: { changes: query ? whole : list, ...(live && { build: live }) } }; sent.push(body); await held; if (body.text === "refuse") return { status: 429, json: { error: "That's enough for today." } }; list = [{ id: "c1", kind: "change", text: body.text ?? "wine", status: "queued", note: "", undoable: false }, ...list]; return { json: { id: "c1" } }; } };

for (const name of ["chromium", "webkit"].filter(n => !only.length || only.includes(n))) {
  const browser = await playwright[name].launch();
  // PART=1/3: only every third check, so parts can run side by side. Each check stands alone.
  const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number); let nth = 0;
  const run = async (what, fn) => { if (nth++ % parts !== part - 1) return; const steps = await fn(); console.log(`ok  ${name}: ${what}${steps ? `, ${steps.length} steps` : ""}`); };
  try {
    const plain = temp(), mine = temp(), loud = temp(), rich = temp();
    buildApp({ out: plain }); buildApp({ out: mine, variant: CALM, build: "b1" }); buildApp({ out: loud, variant: { ...SAMPLE, feedback: undefined } }); buildApp({ out: rich, variant: { name: "Rich", feedback: SAMPLE.feedback }, extension: EXTENSION });
    const a = await serve(plain), b = await serve(mine, { api }), c = await serve(loud), d = await serve(rich, { api });
    await run("the core alone", () => journey(browser, a.url, { shots }));
    await run("the first page: a few things to start with, then the columns explained once, then the columns", async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" }), on = c => page.evaluate(c => document.documentElement.classList.contains(c), c), snap = async f => { if (shots) { await page.waitForTimeout(1700); await page.screenshot({ path: join(shots, f) }); } }; page.setDefaultTimeout(6000); await page.goto(a.url);
      const names = await page.locator("#start-grid button").allInnerTexts(); assert.equal(names.length, 12); assert.ok(await page.locator("#list").isHidden() && await page.locator(".dock").isHidden() && await page.locator("#intro").isHidden());
      assert.ok((await page.locator("#start-all").boundingBox()).y < 800, "it fits on one screen"); await snap("start.png");
      await page.click("#start-grid button:nth-child(2)"); await page.getByText("Tomato it is. Now add a few more.").waitFor(); assert.ok(await page.locator("#intro-lang").isVisible());
      assert.ok(await page.evaluate(() => { const h = document.getElementById("intro"); return h.scrollHeight <= h.clientHeight + 1; }), "the explanation fits"); await snap("columns.png");
      await page.click("#intro-all"); await page.waitForFunction(() => !document.documentElement.classList.contains("intro")); await page.locator("#list").waitFor(); assert.equal(await page.locator("#picks button").count(), 1); await snap("after.png");
      // Dropping the last one brings the first page back, without the explanation. So does opening the app again.
      await page.click("#picks button"); await page.locator("#start").waitFor(); await page.click("#start-grid button"); await page.locator("#picks").waitFor(); assert.equal(await on("intro"), false); assert.equal(await page.getByText("Reset").count(), 0); assert.equal(await page.evaluate(() => document.activeElement.tagName), "H1", "the tapped tile is gone, so the focus moves on"); await page.click("#picks button"); await page.locator("#start").waitFor();
      await page.reload(); await page.locator("#start-grid button").first().waitFor(); await page.click("#start-all"); await page.locator("#list").waitFor(); assert.ok(await page.locator("#start").isHidden());
      await page.reload(); await page.click("#look"); await page.fill("#find", "haz"); await page.locator("#list .t:not(.gone)", { hasText: "Hazelnut" }).waitFor(); await page.fill("#find", ""); await page.locator("#start").waitFor();
      await page.click("#tune"); await page.selectOption("#dish", "soup"); await page.locator("#list").waitFor(); await page.click("#untune"); await page.locator("#start").waitFor();
      await page.close();
    });
    await run("each new start spins the columns like reels, over tiles that are already in place, and nothing else does", async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" }), reel = page.locator("#reel"); page.setDefaultTimeout(6000); const errors = []; page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(() => { window.reels = 0; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.id === "reel" && window.reels++))).observe(document, { childList: true, subtree: true }); });
      const reels = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(window.reels))))), names = () => page.evaluate(() => PlantJammer.state().picks.map(x => x.name).join());
      const moving = () => page.evaluate(() => document.getAnimations().filter(a => a.effect.target.closest("#reel")).length), gone = () => reel.waitFor({ state: "detached", timeout: 4200 });
      // What a tap does at once, in the same breath: the pick, the order and the green are final before anything moves.
      const tap = name => page.evaluate(name => { [...document.querySelectorAll("#start-grid button")].find(b => b.innerText === name).click(); const top = [...document.querySelectorAll("#list .t:not(.gone)")].filter(b => b.style.transform.endsWith(" 0px)")); return { picks: PlantJammer.state().picks.map(x => x.name).join(), start: document.documentElement.classList.contains("start"), top: top.map(b => b.innerText), good: top.filter(b => b.classList.contains("good")).length }; }, name);
      const left = () => page.evaluate(() => [document.querySelectorAll("#reel").length, document.getAnimations().filter(a => a.effect.target.closest("#pick,.dock")).length, document.getElementById("pick").children.length].join());
      // The very first pick: the welcome lies over the columns, so the reels wait under it and spin when it lifts.
      await page.goto(a.url); await page.locator("#start-grid button").first().waitFor(); const clean = await left();
      await tap("Tomato"); await page.locator("#intro-all").waitFor(); await reel.waitFor({ state: "attached" }); await page.waitForTimeout(500); assert.equal(await moving(), 0, "they wait for the welcome"); assert.equal(await names(), "Tomato");
      await page.click("#intro-all"); assert.ok(await moving() > 4, "they spin as the welcome lifts"); await gone(); assert.equal(await left(), clean, "nothing is left behind");
      // Each new start does it again, without opening the app anew.
      await page.click("#picks button"); await page.locator("#start").waitFor(); assert.equal((await tap("Potato")).picks, "Potato"); assert.equal(await reels(), 2, "every new start"); await gone();
      const anew = async name => { await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { PlantJammer.clear(); }); await page.reload(); await page.locator("#start-grid button").first().waitFor(); const now = await tap(name); await reel.waitFor({ state: "attached" }); return now; };
      const t0 = Date.now(), now = await anew("Potato");
      assert.equal(now.picks, "Potato"); assert.equal(now.start, false); assert.equal(now.top.length, 4); assert.ok(now.good >= 3, "the best fits are on top and green"); assert.ok(await moving() > 4);
      const copy = await page.evaluate(() => { const r = document.getElementById("reel"); return { hidden: r.getAttribute("aria-hidden"), asIs: r.hasAttribute("data-as-is"), reach: r.querySelectorAll("button,a,input,[tabindex]").length, text: [...r.querySelectorAll(".t")].map(d => d.innerText), inList: !!r.closest("#list"), many: r.querySelectorAll("*").length }; });
      assert.equal(copy.hidden, "true"); assert.ok(copy.asIs && !copy.reach && !copy.inList); for (const x of now.top) assert.ok(copy.text.includes(x), `${x.replace("\n", ", ")} lands on top`);
      await gone(); const took = Date.now() - t0; assert.ok(took > 2400 && took < 4600, `it took ${took} ms`); assert.equal(await left(), clean); assert.equal(await reels(), 1);
      // A tap while they spin ends it at once, and picks what is at that spot when they have landed.
      await anew("Carrot"); await page.waitForTimeout(150);
      const spot = await page.evaluate(() => { const y = document.getElementById("list").getBoundingClientRect().top + 128 * 1.5, b = document.elementFromPoint(244, y); return { y, name: b.closest("#list .t")?.dataset.name }; }); assert.ok(spot.name, "the tap reaches the real tile");
      await page.mouse.click(244, spot.y); assert.equal(await reel.count(), 0); assert.equal(await names(), "Carrot," + spot.name);
      // It ends at once when the page turns, is put away, or something else draws the columns.
      for (const end of [() => page.setViewportSize({ width: 844, height: 390 }), () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))), () => page.keyboard.press("Tab"), () => page.click("#home"), () => page.evaluate(() => PlantJammer.pick("leek"))]) {
        await anew("Rice"); await end(); await reel.waitFor({ state: "detached", timeout: 400 });
      }
      // Nowhere else: a tap in the columns, all of them, back to the picks, a search, a filter, a pick from code, opening the app again, coming back from Flavour.
      const before = await reels(); await page.evaluate(() => PlantJammer.clear()); await page.click("#start-all"); await page.locator("#list .t:not(.gone)").first().click(); assert.equal((await names()).split(",").length, 1);
      await page.click("#home"); await page.getByRole("button", { name: "Back to your picks" }).click(); await page.locator("#list").waitFor(); assert.equal(await reels(), before);
      await page.evaluate(() => PlantJammer.clear()); await page.click("#look"); await page.fill("#find", "haz"); await page.locator("#list .t:not(.gone)", { hasText: "Hazelnut" }).waitFor(); await page.fill("#find", ""); await page.click("#look");
      await page.click("#tune"); await page.selectOption("#dish", "soup"); await page.locator("#list").waitFor(); await page.click("#untune"); await page.locator("#start").waitFor();
      await page.evaluate(() => ["potato", "leek", "thyme"].forEach(PlantJammer.pick)); await page.locator("#go").waitFor(); assert.equal(await reels(), before);
      await page.click("#go"); await page.locator("#cook").waitFor(); await page.goBack(); await page.locator("#list").waitFor(); assert.equal(await reels(), before);
      await page.reload(); await page.locator("#list").waitFor(); assert.equal(await reels(), 0);
      // Asked for less motion: the columns are simply there.
      await page.emulateMedia({ reducedMotion: "reduce" }); await page.evaluate(() => PlantJammer.clear()); await page.locator("#start").waitFor(); assert.equal((await tap("Tomato")).picks, "Tomato"); await page.locator("#list").waitFor(); assert.equal(await reels(), 0);
      assert.deepEqual(errors, []); await page.close();
    });
    await run("a later pick is calm: no tile travels, the new order is simply there, and the list comes up out of one short dim", async () => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" }); page.setDefaultTimeout(6000); const errors = []; page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); });
      await page.goto(a.url); await page.locator("#start-grid button").first().waitFor();
      // One frame after a change: where each tile is, where it belongs, and what still moves.
      const after = act => page.evaluate(act => new Promise(done => {
        const tiles = () => [...document.querySelectorAll("#list .t:not(.gone)")], list = document.getElementById("list");
        ({ pick: () => tiles().find(b => b.style.transform.endsWith(" 256px)")).click(), drop: () => document.querySelector("#picks button").click(), find: () => { const f = document.getElementById("find"); f.value = "o"; f.dispatchEvent(new Event("input")); }, dish: () => { const d = document.getElementById("dish"); d.value = "soup"; d.dispatchEvent(new Event("change")); } })[act]();
        requestAnimationFrame(() => { const all = document.getAnimations(), box = list.getBoundingClientRect(); done({
          astray: tiles().filter(b => { const r = b.getBoundingClientRect(), [, c, y] = b.style.transform.match(/\((\d+)%, (\d+)px/); return Math.abs(r.left - box.left - c / 100 * r.width) > 2 || Math.abs(r.top - box.top - y) > 1; }).length,
          moving: all.filter(a => a.effect.target.closest("#list .t")).length, dims: all.filter(a => a.effect.target === list).map(a => a.effect.getKeyframes().map(k => Object.keys(k).filter(p => !/^(offset|computedOffset|easing|composite)$/.test(p)).join()).join("|") + " " + a.effect.getTiming().duration),
          reels: document.querySelectorAll("#reel,#pairing").length, picks: PlantJammer.state().picks.length, scroll: scrollY }); });
      }), act), still = (r, what) => { assert.equal(r.astray, 0, `${what}: every tile is where it belongs`); assert.equal(r.moving, 0, `${what}: no tile moves`); assert.equal(r.reels, 0, `${what}: no reels`); };
      await page.evaluate(() => PlantJammer.pick("potato")); await page.waitForTimeout(300);
      for (const n of [2, 3, 4]) { await page.evaluate(() => scrollTo(0, 600)); const r = await after("pick"); still(r, "pick " + n); assert.equal(r.picks, n); assert.equal(r.scroll, 0, "back at the top, where the best fits are"); assert.deepEqual(r.dims, ["opacity|opacity 240"], "one short dim of the whole list, and nothing else"); await page.waitForTimeout(300); assert.deepEqual((await page.evaluate(() => document.getAnimations().filter(a => a.effect.target.closest("#pick")).length)), 0, "then it is over"); }
      // A tap in the middle of the dim picks what is there.
      const name = await page.evaluate(() => { [...document.querySelectorAll("#list .t:not(.gone)")].find(b => b.style.transform.endsWith(" 256px)")).click(); return document.elementFromPoint(150, document.getElementById("list").getBoundingClientRect().top + 60).closest(".t").dataset.name; });
      await page.mouse.click(150, await page.evaluate(() => document.getElementById("list").getBoundingClientRect().top + 60)); assert.equal(await page.evaluate(() => PlantJammer.state().picks.at(-1).name), name);
      // Taking one away is as calm. A search and a filter change the list at once, with no dim.
      still(await after("drop"), "a removal"); await page.waitForTimeout(300); await page.click("#look"); const found = await after("find"); still(found, "a search"); assert.deepEqual(found.dims, []); await page.fill("#find", ""); await page.click("#look");
      await page.click("#tune"); const soup = await after("dish"); still(soup, "a filter"); assert.deepEqual(soup.dims, []);
      // Asked for less motion: not even the dim.
      await page.emulateMedia({ reducedMotion: "reduce" }); const calm = await after("pick"); still(calm, "less motion"); assert.deepEqual(calm.dims, []);
      assert.deepEqual(errors, []); await page.close();
    });
    await run("each new start says that the food pairing happens now: after the welcome, in German too, and without motion", async () => {
      const open = async (more = {}, old) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "en-GB", ...more }), page = await ctx.newPage(); page.setDefaultTimeout(6000); if (old) await page.addInitScript(() => localStorage.setItem("plantjammer-intro", "2")); await page.goto(a.url); await page.locator("#start-grid button").first().waitFor(); return page; }, tell = page => page.locator("#pairing"), start = (page, n = 1) => page.locator("#start-grid button").nth(n).click(), close = page => page.context().close();
      const page = await open(); await start(page); await page.locator("#intro-all").waitFor(); await page.waitForTimeout(300); assert.equal(await tell(page).count(), 0, "not under the welcome"); await page.click("#intro-all"); await tell(page).getByText(/^Matching tomato with \d{2,} ingredients$/).waitFor(); assert.equal(await page.locator("#reel").count(), 1, "while they spin"); assert.match(await tell(page).innerText(), /^Food pairing/); await page.waitForTimeout(900); if (shots) await page.screenshot({ path: join(shots, "pairing.png") });
      await tell(page).getByText("The best matches are on top now.").waitFor(); assert.ok(await page.locator("#reel").count() === 0); if (shots) await page.screenshot({ path: join(shots, "pairing-done.png") }); await tell(page).waitFor({ state: "detached" });
      await page.click("#home"); await start(page, 0); await tell(page).getByText(/^Matching potato with/).waitFor(); assert.equal(await page.locator("#reel").count(), 1, "a new meal, the same show"); await tell(page).getByText("The best matches are on top now.").waitFor(); await page.reload(); await page.locator("#list").waitFor(); await page.waitForTimeout(200); assert.equal(await tell(page).count(), 0, "opening the app again is no new start"); await close(page);
      // The next pick, or going back, takes it away.
      const old = await open({}, true); await start(old); await tell(old).waitFor(); await old.locator("#list .t").first().dispatchEvent("click"); assert.equal(await tell(old).count(), 0); await close(old);
      const back = await open({}, true); await start(back); await tell(back).waitFor(); await back.click("#home"); assert.equal(await tell(back).count(), 0); await close(back);
      const calm = await open({ reducedMotion: "reduce" }); await start(calm); await calm.locator("#intro-all").waitFor(); assert.equal(await tell(calm).count(), 0); await calm.click("#intro-all"); await tell(calm).getByText("The best matches are on top now.").waitFor(); assert.equal(await calm.locator("#reel").count(), 0); await close(calm);
      const german = await open({ locale: "de-DE" }, true); await start(german); await tell(german).getByText(/^Tomaten im Vergleich mit \d+ Zutaten$/).waitFor(); await tell(german).getByText("Was am besten passt, steht jetzt oben.").waitFor(); await close(german);
    });
    await run("the lemon in the bar goes to the first page: one tap back to the picks, or a new start", async () => {
      for (const [site, own] of [[a, false], [b, true]]) {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" }), picks = () => page.evaluate(() => PlantJammer.state().picks.map(x => x.id).join()); page.setDefaultTimeout(6000); await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); });
        await page.goto(site.url); await page.evaluate(() => ["potato", "leek", "thyme"].forEach(PlantJammer.pick)); await page.locator("#go").waitFor(); await page.click(".logo"); await page.locator("#start-grid button").first().waitFor();
        assert.ok(await page.locator("#intro").isHidden(), "no welcome"); assert.equal(await page.evaluate(() => document.documentElement.className), "start", "no personal welcome either"); assert.ok(await page.locator("#go").isHidden() && await page.locator("#list").isHidden());
        if (shots) await page.screenshot({ path: join(shots, `home-${own ? "own" : "free"}.png`) });
        await page.getByRole("button", { name: "Back to your picks" }).click(); await page.locator("#list").waitFor(); assert.equal(await picks(), "potato,leek,thyme"); assert.ok(await page.locator("#go").isVisible());
        await page.click("#tune"); await page.selectOption("#dish", "soup"); await page.click(".logo"); assert.equal(await page.locator("#start-grid button").count(), 12, "a filter takes nothing off the first page"); await page.click("#tune"); await page.selectOption("#dish", ""); await page.locator("#list").waitFor();
        await page.click(".logo"); await page.click("#look"); await page.fill("#find", "haz"); await page.locator("#list .t:not(.gone)", { hasText: "Hazelnut" }).waitFor(); await page.click("#look");
        await page.locator("#start-grid button", { hasText: "Carrot" }).click(); await page.locator("#list").waitFor(); assert.equal(await picks(), "carrot", "a new start"); assert.ok(await page.locator("#intro").isHidden());
        await page.click("#picks button"); await page.getByRole("button", { name: "or see them all" }).click(); await page.locator("#list").waitFor(); await page.click(".logo"); await page.locator("#start").waitFor(); assert.equal(await page.locator("#start-all").innerText(), "or see them all"); await page.close();
      }
    });
    await run("the first page without animal products still has twelve", async () => {
      const out = temp(); buildApp({ out, variant: { data: { remove: ["egg"] } } }); const s = await serve(out), page = await browser.newPage(); await page.goto(s.url); const ids = await page.locator("#start-grid button").allInnerTexts(); assert.equal(ids.length, 12); assert.ok(!ids.includes("Egg")); await page.close(); await s.close();
    });
    await run("with the sample variant", () => journey(browser, b.url, { feedback: true, checks: CHECKS, shots: shots && join(shots, "variant") }));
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
      await page.addInitScript(() => { const real = Element.prototype.attachShadow; Element.prototype.attachShadow = function () { return (window.panel = real.call(this, { mode: "open" })); }; localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); });
      await page.goto(b.url); await page.evaluate(() => PlantJammer.pick("tomato"));
      await page.click(".open"); await page.fill("textarea", "refuse"); await page.click(".send"); await page.getByText("That's enough for today.").waitFor(); assert.equal(await page.inputValue("textarea"), "refuse");
      await page.click(".send"); await page.waitForTimeout(200); assert.equal(sent[0].request, sent[1].request, "the same words again are the same request");
      await page.fill("textarea", "<img src=x onerror=alert(1)> wine"); await page.click(".send"); await page.click(".past"); await page.getByText("Waiting its turn").waitFor(); assert.deepEqual(sent.at(-1).about, { page: "pick", picks: ["Tomato"], dish: "" }); assert.equal(await page.locator("li img").count(), 0);
      if (shots) await page.screenshot({ path: join(shots, "panel.png") });
      list = [{ ...list[0], status: "live", note: "Added a wine line", undoable: true }]; await page.getByText("Update to your new version").waitFor();
      if (shots) await page.screenshot({ path: join(shots, "panel-ready.png") });
      await page.click(".undo"); await page.waitForTimeout(200); assert.equal(sent.at(-1).undo, "c1"); await page.keyboard.press("Escape"); await page.waitForSelector(".sheet", { state: "hidden" });
      await page.evaluate(() => { ["basil", "garlic"].forEach(PlantJammer.pick); PlantJammer.open("recipe"); }); await page.waitForSelector(".foot", { state: "visible" }); await page.evaluate(() => scrollTo(0, 1e6));
      assert.ok(await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".foot")); return r.getBoundingClientRect().bottom < innerHeight - 88; }), "the last line is under the button"); await page.close();
    });
    const inside = async () => { const page = await browser.newPage({ viewport: { width: 390, height: 844 } }); page.setDefaultTimeout(9000); await page.addInitScript(() => { const real = Element.prototype.attachShadow; Element.prototype.attachShadow = function () { return real.call(this, { mode: "open" }); }; }); return page; };
    await run("the welcome: a wish fills the box, and it shows once", async () => {
      list = []; const page = await inside(); await page.goto(b.url); await page.getByText("Welcome to your personal version of Plant Jammer").waitFor();
      await page.waitForTimeout(1500); if (shots) await page.screenshot({ path: join(shots, "hello.png") });
      assert.ok(await page.evaluate(() => { const h = document.getElementById("change-this-app").shadowRoot.querySelector(".hi"); return h.scrollHeight <= h.clientHeight + 1; }), "the welcome fits on one screen");
      await page.click(".wish button:nth-child(2)"); assert.equal(await page.inputValue("textarea"), "I love garlic. Get rid of coriander"); assert.ok(await page.isEnabled(".send"));
      await page.click(".x"); await page.reload(); await page.waitForFunction(() => window.PlantJammer); await page.waitForTimeout(200); assert.ok(await page.locator(".hi").isHidden());
      await page.click(".open"); await page.locator(".sheet").waitFor(); await page.close();
    });
    await run("a change goes live: the note flies, the button says so, and the new page celebrates once", async () => {
      list = []; const page = await inside(); await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); }); await page.goto(b.url);
      await page.click(".open"); await page.fill("textarea", "Wine tips please"); await page.click(".send"); await page.waitForTimeout(350); if (shots) await page.screenshot({ path: join(shots, "fly.png") });
      const id = sent.at(-1).request; list = [{ id, kind: "change", text: "Wine tips please", status: "working", note: "", undoable: false }]; await page.locator(".stage .now", { hasText: "Building" }).waitFor(); if (shots) await page.screenshot({ path: join(shots, "stage.png") });
      await page.click(".x"); list = [{ ...list[0], status: "live", note: "Every recipe has a wine tip now." }]; await page.locator(".tip", { hasText: "ready" }).waitFor(); if (shots) { await page.waitForTimeout(500); await page.screenshot({ path: join(shots, "ready.png") }); }
      await page.click(".tip"); await page.getByText("Your first change is live!").waitFor(); await page.locator(".yay p", { hasText: "Every recipe has a wine tip now." }).waitFor(); await page.waitForTimeout(1300); assert.ok(await page.locator("canvas").count() > 0, "no confetti"); if (shots) await page.screenshot({ path: join(shots, "yay.png") });
      await page.click(".yay button"); await page.reload(); await page.waitForFunction(() => window.PlantJammer); await page.waitForTimeout(500); assert.ok(await page.locator(".yay").isHidden(), "it celebrates once"); assert.ok(await page.locator(".tip").isHidden()); await page.close();
    });
    await run("Update: shows when something newer is live, stays after the panel was open, and says what is new", async () => {
      list = []; live = "b1"; const page = await inside(), tip = page.locator(".tip.up"), back = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); });
      try {
        await page.goto(b.url); await page.waitForTimeout(400); assert.ok(await page.locator(".tip").isHidden(), "nothing is newer");
        await page.evaluate(() => { ["tomato", "basil"].forEach(PlantJammer.pick); PlantJammer.open("flavour"); }); live = "core-2"; await back(); await tip.waitFor(); assert.match(await tip.innerText(), /New version\s*Update/);
        const box = await tip.boundingBox(), go = await page.locator("#go").boundingBox(); assert.ok(box.x + box.width <= go.x, "it covers the next button"); await page.waitForTimeout(400); if (shots) await page.screenshot({ path: join(shots, "update.png") });
        await page.click(".open"); await page.getByText("Update to your new version").waitFor(); assert.ok(await tip.isHidden()); await page.click(".x"); await tip.waitFor();
        live = "b1"; await tip.click(); await page.locator(".yay h2", { hasText: "Updated" }).waitFor(); assert.equal(await page.locator(".yay p").innerText(), "You’re on the newest version."); assert.equal(await page.locator("canvas").count(), 0); assert.ok(await tip.isHidden());
        assert.deepEqual(await page.evaluate(() => PlantJammer.state().picks.map(x => x.id)), ["tomato", "basil"]);
        await page.evaluate(() => sessionStorage.setItem("plantjammer-updated-from", "1.0.0")); await page.reload(); await page.locator(".yay p", { hasText: NEWS[version] ?? "newest version" }).waitFor(); if (shots) { await page.waitForTimeout(700); await page.screenshot({ path: join(shots, "updated.png") }); }
        await page.reload(); await page.waitForTimeout(500); assert.ok(await page.locator(".yay").isHidden(), "it says so once");
        // His own change: ready while the page is older, and celebrated once the page has it.
        list = [{ id: "c9", kind: "change", text: "Wine tips", status: "working", note: "", undoable: false }]; await back(); await page.locator(".open.busy").waitFor(); live = "c9"; await page.waitForTimeout(300); assert.ok(await tip.isHidden(), "not before it's done");
        list = [{ ...list[0], status: "live", note: "A wine tip on each recipe." }]; await tip.filter({ hasText: "Your change is ready" }).waitFor(); live = "b1"; await tip.click(); await page.getByText("Your first change is live!").waitFor();
      } finally { live = ""; await page.close(); }
    });
    await run("the change log: a number for each, a rank, more confetti for a new rank, and all of them on request", async () => {
      const row = (n, made, more = {}) => ({ id: `r${n}`, kind: "change", text: `Wish ${n}`, status: "live", note: `Did ${n}.`, undoable: n === made, n, made, at: "2026-12-31T14:00:00Z", ...more });
      const page = await inside(), back = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); });
      const land = async (n, made) => { list = [row(n, made - 1, { status: "working", n: null, undoable: false })]; await back(); await page.locator(".open.busy").waitFor(); list = [row(n, made)]; await page.reload(); await page.locator(".yay h2").waitFor(); };
      try {
        list = []; await page.goto(b.url); await page.click(".open"); await page.waitForTimeout(200); assert.ok(await page.locator(".rank").isHidden(), "nothing to count yet"); await page.click(".x");
        await land(1, 1); assert.equal(await page.locator(".yay h2").innerText(), "Your first change is live!"); assert.equal(await page.locator(".won").innerText(), "New rank: Apprentice");
        await land(4, 4); assert.equal(await page.locator(".yay h2").innerText(), "Change number 4 is live!"); assert.equal(await page.locator(".won").innerText(), "1 more to Line cook");
        await land(5, 5); assert.equal(await page.locator(".won").innerText(), "New rank: Line cook"); await page.waitForTimeout(1700); assert.ok(await page.locator("canvas").count() >= 3, "a new rank gets more confetti"); if (shots) await page.screenshot({ path: join(shots, "rank.png") });
        await page.click(".yay button"); whole = [row(0, 14, { id: "f", status: "failed", n: null, text: "Fly" }), ...Array.from({ length: 14 }, (_, i) => row(14 - i, 14))]; list = whole.slice(0, 12);
        await page.click(".open"); await page.locator(".past", { hasText: /14\s*changes made\s*See more/ }).waitFor(); assert.ok(await page.locator(".log").isHidden()); await page.click(".past"); await page.locator(".rank strong", { hasText: "changes made · Sous-chef" }).waitFor(); assert.equal(await page.locator(".rank>b").innerText(), "14"); assert.equal(await page.locator(".rank small").innerText(), "11 more to Head chef");
        assert.equal(await page.locator(".log > ul li").count(), 12); assert.match(await page.locator(".log > ul li").nth(1).innerText(), /^14\s*Wish 14[\s\S]*Live 31 Dec\. Did 14\./); assert.equal(await page.locator(".log > ul li").first().locator("s").count(), 0, "a failed one has no number");
        if (shots) { await page.waitForTimeout(500); await page.screenshot({ path: join(shots, "log.png") }); }
        await page.click(".all"); await page.waitForFunction(() => document.getElementById("change-this-app").shadowRoot.querySelectorAll(".log > ul li").length === 15); assert.ok(await page.locator(".all").isHidden()); assert.equal(await page.locator(".log > ul li s").last().innerText(), "1");
        await back(); await page.waitForTimeout(300); assert.equal(await page.locator(".log > ul li").count(), 15, "the log stays open");
      } finally { list = []; whole = []; await page.close(); }
    });
    const visitor = page => page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); Object.defineProperty(navigator, "languages", { get: () => ["en-GB", "da-DK"] }); });
    const box = page => page.inputValue("textarea"), kind = async (page, id) => { if (await page.locator(".bk").isVisible()) await page.click(".bk"); await page.click(`[data-go=${id}]`); };
    await run("the panel leaves the app in view: a tap on it chooses what to talk about, and nothing in the app reacts", async () => {
      list = []; const page = await inside(); await visitor(page); const picks = () => page.evaluate(() => PlantJammer.state().picks.length);
      try {
        await page.goto(b.url); await page.click(".open"); await page.waitForTimeout(600); assert.ok((await page.locator(".sheet").boundingBox()).y > 400, "half the screen is the app"); assert.ok(await page.locator(".past").isHidden(), "no changes yet"); if (shots) await page.screenshot({ path: join(shots, "glass.png") });
        assert.ok(await page.evaluate(() => document.getElementById("change-this-app").shadowRoot.activeElement?.tagName !== "TEXTAREA"), "the keyboard would cover the app");
        await page.locator("#start-grid button", { hasText: "Tomato" }).click(); await page.locator(".thing", { hasText: "Tomato" }).waitFor(); assert.equal(await picks(), 0); const m = await page.locator(".mark").boundingBox(), t = await page.locator("#start-grid button", { hasText: "Tomato" }).boundingBox(); await page.waitForTimeout(300); assert.ok(Math.abs(m.y - t.y) < 6);
        await page.locator(".idea", { hasText: "stand tomato" }).click(); assert.equal(await box(page), "I can’t stand tomato. Take it out everywhere"); if (shots) { await page.waitForTimeout(600); await page.screenshot({ path: join(shots, "glass-thing.png") }); }
        await page.click(".logo"); await page.locator(".thing", { hasText: "The lemon" }).waitFor(); assert.equal(await box(page), "", "another thing, another idea"); await page.fill("textarea", "Make it dance"); await page.click(".send"); await page.waitForTimeout(300); assert.equal(sent.at(-1).text, "The lemon logo on the pick page: Make it dance"); assert.ok(await page.locator(".thing").isHidden() && await page.locator(".mark").isHidden());
        await page.click("#look"); await page.locator(".thing", { hasText: "Search" }).waitFor(); assert.ok(await page.locator("#findbox").isHidden()); await page.click(".thing"); assert.ok(await page.locator(".cats").isVisible());
        await page.click(".x"); await page.locator("#start-grid button", { hasText: "Tomato" }).click(); assert.equal(await picks(), 1, "closed: the app works again"); await page.evaluate(() => { ["potato", "basil"].forEach(PlantJammer.pick); PlantJammer.open("recipe"); });
        await page.click(".open"); await page.locator(".hero h2").click(); await page.locator(".thing").waitFor(); await page.evaluate(() => scrollTo(0, 500)); await page.locator("#plate .steps li").first().click({ position: { x: 80, y: 10 } }); await page.locator(".idea", { hasText: "small child" }).waitFor();
        await page.keyboard.press("Escape"); await page.waitForSelector(".pack .sheet", { state: "hidden" }); assert.equal(await page.evaluate(() => document.documentElement.classList.contains("editing")), false);
      } finally { list = []; await page.close(); }
    });
    await run("a look is tried on over the live app, goes off when the panel closes, and its css goes along with the wish", async () => {
      list = []; const page = await inside(); await visitor(page); const mint = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mint").trim());
      try {
        await page.goto(b.url); const was = await mint(), seen = new Set([was]); await page.click(".open"); await kind(page, "looks");
        for (const look of await page.locator(".look").all()) { await look.click(); seen.add(await mint()); assert.match(await box(page), /^Turn the whole app into “[^\n]+\.$/); const name = await look.locator("b").innerText(); assert.ok((await box(page)).includes(`“${name}”`)); assert.ok((await page.evaluate(() => getComputedStyle(document.querySelector("#start"), ":before").content)).includes(name), "the new name is on the page"); if (shots) await page.screenshot({ path: join(shots, `look-${seen.size}.png`) }); }
        assert.equal(seen.size, 6, "five looks, all different"); await page.click(".x"); assert.equal(await mint(), was); assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#start"), ":before").content), "none", "the old name is back");
        await page.click(".open"); await kind(page, "looks"); for (const look of await page.locator(".look").all()) { await look.click(); await page.click(".send"); await page.waitForTimeout(150); const said = sent.at(-1).text; assert.ok(said.length <= 2000 && /Start from its css[\s\S]*--mint:[\s\S]*\}\]$/.test(said), `${said.length}: ${said.slice(0, 60)}`); await kind(page, "looks"); }
        await page.click(".bk"); await page.click(".past"); assert.doesNotMatch(await page.locator(".log").innerText(), /--mint/, "the log keeps to the words");
      } finally { list = []; await page.close(); }
    });
    await run("closing keeps what the words are about, ideas of different kinds go together, and a list in the app stays shut", async () => {
      list = []; const page = await inside(); await visitor(page); const mint = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mint").trim()), again = async () => { await page.click(".x"); await page.click(".open"); }, goes = async () => { await page.click(".send"); await page.waitForTimeout(200); return sent.at(-1).text; }, focus = () => page.evaluate(() => document.getElementById("change-this-app").shadowRoot.activeElement?.className), tomato = page.locator("#start-grid button", { hasText: "Tomato" });
      try {
        await page.goto(b.url); const was = await mint(); await page.click(".open"); await tomato.click(); assert.equal(await focus(), "thing", "a screen reader says what was chosen"); await page.locator(".idea", { hasText: "stand tomato" }).click(); await again(); assert.ok(await page.locator(".thing").isVisible() && await page.locator(".mark").isVisible());
        assert.equal(await goes(), "The ingredient “Tomato” on the pick page: I can’t stand tomato. Take it out everywhere");
        await tomato.click(); await page.fill("textarea", "Make it red"); await page.reload(); await page.click(".open"); assert.equal(await box(page), "The ingredient “Tomato” on the pick page: Make it red", "a reload keeps it too"); await page.fill("textarea", "");
        await kind(page, "looks"); assert.equal(await focus(), "sheet"); await page.click(".look:nth-child(1)"); const night = await mint(); await kind(page, "words"); await page.click(".idea >> text=furious"); await kind(page, "food"); await page.click(".bit >> text=Garlic"); await page.click(".idea >> text=Dare me"); await again(); assert.equal(await mint(), night, "the look comes back on"); assert.equal((await box(page)).split("\n").length, 4);
        await kind(page, "looks"); await page.click(".look:nth-child(2)"); assert.doesNotMatch(await box(page), /Night market/); const said = await goes(); assert.match(said, /^Turn the whole app into “Granny Knows Best”[^\n]*\n[^\n]*furious head chef[^\n]*\n[^\n]*I love garlic: [^\n]*\n[^\n]*daring[^\n]*\n\n\[[\s\S]*--mint/); assert.equal(await mint(), was);
        await kind(page, "looks"); await page.click(".look:nth-child(1)"); await page.fill("textarea", "Something else"); assert.equal(await mint(), was, "no words, no look"); assert.equal(await goes(), "Something else"); await page.click(".x");
        await page.evaluate(() => PlantJammer.pick("tomato")); await page.click("#tune"); const field = page.locator("#tunebox select").first(), at = await field.boundingBox(), v = await field.inputValue(); await page.click(".open"); await page.waitForTimeout(500); const now = await field.boundingBox() ?? at; await page.mouse.click(now.x + 20, now.y + 10); await page.locator(".thing").waitFor(); assert.doesNotMatch(await page.locator(".thing").innerText(), /This page/);
        await field.focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("c"); assert.equal(await field.inputValue(), v); assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#cook,main,p")).cursor), "pointer", "an iPhone only sends taps on text that looks tappable");
      } finally { list = []; await page.close(); }
    });
    await run("the box asks about what was tapped, and the panel never covers it", async () => {
      list = []; const page = await inside(); await visitor(page); const asks = text => page.waitForFunction(t => document.getElementById("change-this-app").shadowRoot.querySelector("textarea").placeholder === t, text);
      const free = async what => { await page.waitForTimeout(700); const r = await what.boundingBox(), top = (await page.locator(".pack .sheet").boundingBox()).y, head = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll(".dock")].filter(e => /sticky|fixed/.test(getComputedStyle(e).position)).map(e => e.getBoundingClientRect().bottom))); assert.ok(r.y + r.height <= top && r.y >= head - 2, `${r.y} to ${r.y + r.height}, between ${head} and ${top}`); };
      try {
        await page.goto(b.url); await page.click(".open"); await page.waitForTimeout(600); const low = (await page.locator(".pack .sheet").boundingBox()).y, tile = page.locator("#start-grid button").nth(await page.locator("#start-grid button").evaluateAll((l, y) => l.findLastIndex(e => e.getBoundingClientRect().top < y - 20), low)), t = await tile.boundingBox();
        await page.mouse.click(t.x + t.width - 8, t.y + 8); await page.locator(".thing").waitFor(); await asks("What should change here?"); await free(tile); await page.click(".thing"); await kind(page, "words"); await asks("Or say how it should sound"); await kind(page, "food"); await asks("Or say what you love and hate"); await page.click(".x");
        await page.evaluate(() => { ["tomato", "basil"].forEach(PlantJammer.pick); scrollTo(0, 300); }); await page.click(".open"); await page.waitForTimeout(600); const spot = await page.evaluate(y => { for (let k = y - 12; k > 200; k -= 10) { const e = document.elementsFromPoint(20, k).find(e => e.matches("#list .t")); if (e) { e.id = "low-one"; return k; } } }, (await page.locator(".aim").boundingBox()).y); await page.mouse.click(8, spot); await page.locator(".thing").waitFor(); await free(page.locator("#low-one"));
      } finally { list = []; await page.close(); }
    });
    await run("ideas: they fit what is there, fill the box, keep his own words, and leave out what was asked for", async () => {
      list = []; const vegan = temp(); buildApp({ out: vegan, variant: { feedback: SAMPLE.feedback, data: { remove: ["egg", "butter", "feta", "blue_cheese", "anchovy"] } } }); const v = await serve(vegan, { api }), page = await inside(), texts = p => p.locator(".opts").innerText();
      try {
        await visitor(page); await page.goto(b.url); await page.evaluate(() => PlantJammer.pick("tomato")); await page.click(".open"); await kind(page, "food"); assert.match(await texts(page), /Too much tomato/);
        const chip = n => page.click(`.bit >> text=${n}`), T = "Change the food pairing to my taste.";
        await chip("Garlic"); await chip("Chili"); assert.equal(await box(page), `${T} I love garlic and chili: move them up and pair more things with them.`); await chip("Coriander"); await chip("Coriander"); assert.equal(await box(page), `${T} I love garlic and chili: move them up and pair more things with them. I can’t stand coriander: take it out everywhere.`); if (shots) await page.screenshot({ path: join(shots, "taste.png") });
        await page.click(".idea >> text=Bangkok"); assert.match(await box(page), /coriander: take it out everywhere\.\n.*Bangkok/, "a pairing idea goes together with the list"); await page.fill("textarea", ""); assert.equal(await page.locator(".bit[data-t=love],.bit[data-t=hate]").count(), 0, "no words, no list");
        for (let i = 0; i < 3; i++) await chip("Garlic"); assert.equal(await box(page), "", "three taps: back to nothing");
        await kind(page, "words"); assert.match(await texts(page), /^Cook with my kids[\s\S]*In Danish/); await page.click(".idea >> text=furious"); assert.match(await box(page), /furious head chef/); await page.click(".idea >> text=my kids"); assert.match(await box(page), /^Make every recipe in a way that children can join/, "the next idea takes its place");
        await page.fill("textarea", "My own words"); await page.click(".idea >> text=furious"); assert.match(await box(page), /^My own words\n.*furious head chef.*$/); await page.click(".send"); await page.waitForFunction(() => !/furious/.test(document.getElementById("change-this-app").shadowRoot.querySelector(".opts").textContent)); await kind(page, "words"); assert.doesNotMatch(await texts(page), /furious/);
        const other = await inside(); await visitor(other); await other.goto(v.url); await other.click(".open"); await kind(other, "food"); assert.doesNotMatch(await texts(other), /blue cheese|anchov/i, "what is out of this version is not on the list"); await other.goto(v.url + "change.html"); await other.locator("textarea").waitFor(); assert.ok(await other.locator(".cats").isHidden() && await other.locator(".opts").isHidden()); await other.close();
      } finally { list = []; await page.close(); await v.close(); }
    });
    await run("talking: the words land in the box, and a phone that can't listen points to the keyboard", async () => {
      list = []; const page = await inside(); await page.addInitScript(() => {
        localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1");
        window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { window.ear = this; } stop() { this.onend(); } abort() { this.gone = true; } hear(...l) { this.onresult({ results: l.map(t => [{ transcript: t }]) }); } };
      });
      try {
        await page.goto(b.url); await page.click(".open"); await page.fill("textarea", "Please"); await page.click(".mic"); await page.getByText("Listening. Tap when you’re done").waitFor(); await page.evaluate(() => ear.hear("add a", " timer")); assert.equal(await page.inputValue("textarea"), "Please add a timer"); if (shots) await page.screenshot({ path: join(shots, "listening.png") });
        await page.click(".mic"); await page.getByText("Read it through").waitFor(); assert.ok(await page.isEnabled(".send"));
        await page.click(".mic"); await page.evaluate(() => ear.hear("now")); await page.click(".send"); await page.waitForTimeout(200); assert.equal(sent.at(-1).text, "Please add a timer now"); assert.ok(await page.evaluate(() => { ear.hear("too late"); return ear.gone; })); assert.equal(await page.inputValue("textarea"), "", "nothing lands after it was sent");
        // Slow line: while it's on its way the microphone and the ideas wait, and what he types meanwhile stays.
        let arrive; held = new Promise(go => { arrive = go; }); await page.fill("textarea", "First"); await page.click(".send"); await page.evaluate(() => { window.ear = null; }); await page.click(".mic"); assert.equal(await page.evaluate(() => window.ear), null); await kind(page, "words"); await page.click(".idea"); assert.equal(await page.inputValue("textarea"), "First"); await page.fill("textarea", "Second"); arrive(); await page.waitForFunction(() => document.getElementById("change-this-app").shadowRoot.querySelector(".send").disabled === false); await page.waitForTimeout(300); assert.equal(await page.inputValue("textarea"), "Second"); assert.equal(sent.at(-1).text, "First"); held = null; await page.fill("textarea", "");
        await page.click(".mic"); await page.click(".mic"); await page.getByText("I didn’t hear anything").waitFor(); await page.click(".mic"); await page.evaluate(() => { ear.onerror({ error: "network" }); ear.onend(); }); await page.getByText("The listening stopped").waitFor(); await page.click(".mic"); await page.evaluate(() => { ear.onerror({ error: "not-allowed" }); ear.onend(); }); await page.getByText("The microphone is off").waitFor();
        await page.click(".mic"); await page.evaluate(() => { ear.onerror({ error: "service-not-allowed" }); ear.onend(); window.ear = null; }); await page.getByText("the microphone on your keyboard").waitFor(); await page.click(".mic"); assert.equal(await page.evaluate(() => window.ear), null, "it doesn't try again"); assert.ok(await page.evaluate(() => document.getElementById("change-this-app").shadowRoot.activeElement?.tagName === "TEXTAREA"));
      } finally { list = []; await page.close(); }
    });
    await run("a change that fails says so without confetti, and gives the words back", async () => {
      list = []; const page = await inside(); await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); }); await page.goto(b.url);
      await page.click(".open"); await page.fill("textarea", "Fly to the moon"); await page.click(".send"); await page.waitForTimeout(900); await page.click(".x"); list = [{ ...list[0], id: sent.at(-1).request, status: "failed", note: "An app can't fly." }]; await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await page.locator(".tip", { hasText: "didn’t work" }).click(); await page.click(".again"); assert.equal(await page.inputValue("textarea"), "Fly to the moon"); await page.close();
    });
    await run("less motion: no confetti, and everything still works", async () => {
      list = []; const page = await inside(); await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(b.url); await page.waitForTimeout(900); assert.equal(await page.locator("canvas").count(), 0); await page.click(".go"); await page.fill("textarea", "x"); await page.click(".send"); await page.waitForTimeout(200); assert.equal(await page.locator(".note").count(), 0); await page.close();
    });
    await run("an extension: the switches are in the welcome and in the settings, work at once, and are remembered", async () => {
      list = []; const page = await inside(); await page.goto(d.url); await page.getByText("you get something right away").waitFor(); await page.waitForTimeout(1600); if (shots) await page.screenshot({ path: join(shots, "extras.png") });
      const fits = () => page.evaluate(() => { const h = document.getElementById("change-this-app").shadowRoot.querySelector(".hi"); return h.scrollHeight <= h.clientHeight + 1; }), says = text => page.waitForFunction(t => document.querySelector("[data-slot=pick-bottom]").textContent === t, text);
      assert.ok(await fits(), "step one fits"); await says("Extra one"); const one = page.locator(".hi .extra").first(), two = page.locator(".hi .extra").nth(1);
      assert.equal(await one.getAttribute("aria-checked"), "true"); assert.equal(await two.getAttribute("aria-checked"), "false"); await one.click(); await says(""); await two.click(); await says("Extra two");
      await page.click(".next"); await page.waitForTimeout(700); assert.ok(await fits(), "step two fits"); if (shots) await page.screenshot({ path: join(shots, "ask.png") }); await page.click(".cook"); await page.waitForSelector(".hi", { state: "hidden" });
      await page.reload(); await page.waitForFunction(() => window.PlantJammer); await says("Extra two"); await page.evaluate(() => document.getElementById("intro-skip").click()); await page.waitForTimeout(500);
      await page.click(".open"); assert.equal(await page.locator(".sheet .extra").count(), 0); await page.click(".x"); await page.click("#tune"); await page.locator("#settings button").first().click(); await says("Extra oneExtra two"); if (shots) await page.screenshot({ path: join(shots, "settings.png") }); await page.goto(d.url + "change.html"); await page.locator(".sheet textarea").waitFor(); assert.ok(await page.locator(".sheet .extra").count() === 0, "the rescue page needs no switches"); await page.close();
    });
    await run("German: on a German phone at once, no English left, search in both, and back to English with the picks kept", async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, locale: "de-DE", serviceWorkers: "block", reducedMotion: "reduce" }), page = await ctx.newPage(), said = []; page.on("pageerror", e => said.push(e.message)); page.setDefaultTimeout(9000);
      const look = async (at, id = "") => {
        await page.waitForTimeout(20); if (id && shots) await page.screenshot({ path: join(shots, `german-${id}.png`), fullPage: true });
        const { texts, wide } = await page.evaluate(() => { const texts = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement.closest("script,style")) texts.push(w.currentNode.nodeValue); for (const e of document.querySelectorAll("[aria-label],[placeholder]")) texts.push(e.getAttribute("aria-label") ?? "", e.getAttribute("placeholder") ?? ""); const y = scrollY; scrollTo(99, y); const wide = scrollX; scrollTo(0, y); return { texts, wide }; });
        assert.deepEqual(texts.filter(t => /\b(the|with|and|your|you|add|drop|keep|pick|for|until|something|this|these|it|of|about|serve|how|or|goes|loves|fights|adds|brings)\b/i.test(t)), [], at); assert.ok(wide <= 1, `${at} is ${wide} px too wide`);
      };
      await page.goto(a.url); await page.getByText("Was hast du da?").waitFor(); await look("the first page", "start"); assert.equal(await page.locator("#start-lang [aria-pressed=true]").getAttribute("aria-label"), "Deutsch"); assert.equal(await page.evaluate(() => document.documentElement.lang), "de");
      await page.getByRole("button", { name: "Mit Tomaten anfangen" }).click(); await page.waitForFunction(() => PlantJammer.state().picks[0]?.id === "tomato"); await page.getByText("Willkommen zum").waitFor(); await look("the welcome", "welcome"); await page.click("#intro-all"); await look("the pick page", "pick");
      await page.click("#look"); for (const [q, id] of [["kürb", "Kürbis"], ["pumpk", "Kürbis"]]) { await page.fill("#find", q); await page.locator("#list .t:not(.gone) b", { hasText: id }).first().waitFor(); } await page.click("#look");
      const ids = await page.evaluate(() => PlantJammer.ingredients.map(x => x.id)); let seed = 3; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
      for (let k = 0; k < 40; k++) {
        const picks = k ? Array.from({ length: k % 6 ? 2 + rnd(7) : 20 }, () => ids[rnd(ids.length)]) : ["potato", "leek", "chickpea"];
        await page.evaluate(p => { PlantJammer.clear(); p.forEach(PlantJammer.pick); PlantJammer.open("flavour"); }, picks); await look(`flavour of ${picks}`, k ? "" : "flavour"); await page.evaluate(() => PlantJammer.open("recipe")); await look(`recipe of ${picks}`, k ? "" : "recipe");
      }
      await page.evaluate(() => { PlantJammer.clear(); ["potato", "leek"].forEach(PlantJammer.pick); PlantJammer.open("pick"); }); await page.click("#tune"); await page.click("#lang-switch [lang=en]"); await page.waitForFunction(() => document.documentElement.lang === "en" && window.PlantJammer?.state().picks.length === 2);
      assert.deepEqual((await page.locator("#picks button span").allTextContents()).sort(), ["Leek", "Potato"]); await page.reload(); await page.waitForFunction(() => window.PlantJammer); assert.equal(await page.locator("#home").getAttribute("aria-label"), "Go to the first page"); assert.deepEqual(said, []); await ctx.close();
    });
    await run("a flag on the welcome changes the language and stays on the welcome, in the free app and in a personal version, and on the first page it keeps the picks", async () => {
      const opened = async (url, picks, keys) => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "en-GB", serviceWorkers: "block" }), page = await ctx.newPage(); page.setDefaultTimeout(6000);
        await page.goto(url); if (keys) { await page.evaluate(k => k.forEach(([a, b]) => localStorage.setItem(a, b)), keys); await page.reload(); } await page.waitForFunction(() => window.PlantJammer);
        if (picks.length) await page.evaluate(p => p.forEach(PlantJammer.pick), picks); return { ctx, page };
      };
      const both = async (page, n) => {
        await page.waitForFunction(() => document.querySelector("#intro .intro-cols svg")); const drawn = await page.locator("#intro .intro-cols svg").count();
        for (const [to, text] of [["de", "Willkommen zum"], ["en", "Welcome to"], ["de", "Willkommen zum"]]) {
          await page.click(`#intro-lang [lang=${to}]`); await page.waitForFunction(l => document.documentElement.lang === l && window.PlantJammer, to); await page.waitForTimeout(700);
          assert.ok(await page.locator("#intro-t").isVisible(), `gone after ${to}`); assert.ok((await page.locator("#intro-t").innerText()).startsWith(text)); assert.equal(await page.locator("#intro .intro-cols svg").count(), drawn);
          assert.equal(await page.evaluate(() => PlantJammer.state().picks.length), n);
        }
        await page.click("#intro-all"); await page.waitForFunction(() => !document.documentElement.classList.contains("intro")); await page.reload(); await page.waitForFunction(() => window.PlantJammer); await page.waitForTimeout(200); assert.ok(await page.locator("#intro-t").isHidden(), "the welcome came back by itself");
      };
      const seen = [["plantjammer-intro", "1"], ["plantjammer-yours", "1"]];
      { const { ctx, page } = await opened(a.url, []); await page.click("#start-grid button"); await both(page, 1); await ctx.close(); }
      { const { ctx, page } = await opened(a.url, ["tomato", "basil"], seen); await page.click(".logo"); await page.click("#start-lang [lang=de]"); await page.waitForFunction(() => document.documentElement.lang === "de" && window.PlantJammer?.state().picks.length === 2); await page.click(".logo"); await page.getByRole("button", { name: "Zurück zu deiner Auswahl" }).waitFor(); await ctx.close(); }
      list = []; const { ctx, page } = await opened(b.url, [], [["plantjammer-yours", "1"]]); await page.click("#start-grid button"); await both(page, 1); await ctx.close();
    });
    // On the home screen iOS once pushed the page down by the status bar and left the round buttons half off the screen. So the page takes the whole screen and keeps clear of the edges itself.
    if (name === "chromium") await run("an iPhone's status bar and home bar: nothing sits under them, and both round buttons are whole", async () => {
      for (const [site, own] of [[a, false], [b, true]]) for (const [w, h, i] of [[393, 852, { top: 59, bottom: 34, left: 0, right: 0 }], [852, 393, { top: 0, bottom: 21, left: 59, right: 59 }], [375, 667, { top: 20, bottom: 0, left: 0, right: 0 }]]) {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "en-GB", serviceWorkers: "block", reducedMotion: "reduce" }), page = await ctx.newPage(); page.setDefaultTimeout(6000);
        await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); const real = Element.prototype.attachShadow; Element.prototype.attachShadow = function () { return real.call(this, { mode: "open" }); }; });
        await (await ctx.newCDPSession(page)).send("Emulation.setSafeAreaInsetsOverride", { insets: i });
        await page.goto(site.url); await page.waitForFunction(() => window.PlantJammer); assert.match(await page.locator("meta[name=viewport]").getAttribute("content"), /viewport-fit=cover/);
        await page.evaluate(() => ["potato", "thyme", "goatcheese"].forEach(PlantJammer.pick)); assert.ok(await page.evaluate(() => PlantJammer.state().picks.length) >= 2);
        const clear = async (sel, at) => { const r = await page.locator(sel).first().boundingBox(); assert.ok(r, `${sel} is gone on ${at}`); assert.ok(r.y >= i.top - 1 && r.y + r.height <= h - Math.min(i.bottom, 21) + 1 && r.x >= i.left - 1 && r.x + r.width <= w - i.right + 1, `${sel} on ${at} at ${w}x${h}: ${JSON.stringify(r)}`); };
        for (const at of ["pick", "flavour", "recipe"]) {
          await page.evaluate(p => { PlantJammer.open(p); scrollTo(0, 0); }, at); await page.waitForTimeout(150);
          await clear(at === "pick" ? "#look" : ".steps3 button", at); if (at !== "recipe") await clear("#go", at); if (own) await clear("#change-this-app .open", at);
          if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/edge-${own ? "own" : "free"}-${w}-${at}.png` });
          await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(100); if (at === "pick") await clear(".cols", "pick, scrolled"); if (at !== "recipe") await clear("#go", at + ", scrolled");
          if (process.env.SHOTS && w === 393) await page.screenshot({ path: `${process.env.SHOTS}/edge-${own ? "own" : "free"}-${w}-${at}-scrolled.png` });
        }
        await ctx.close();
      }
    });
    if (name === "chromium") await run("offline after one visit, sign-in and api left alone", async () => {
      const ctx = await browser.newContext(), page = await ctx.newPage(); await page.goto(a.url); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller); await ctx.setOffline(true);
      await page.reload(); await page.waitForFunction(() => window.PlantJammer); await ctx.close();
    });
    await Promise.all([a, b, c, d].map(s => s.close()));
  } finally { await browser.close(); }
}
