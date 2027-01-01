// The core's promises, as checks any variant can run on itself: import { ruleChecks, serve, journey } from "plant-jammer/checks".
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { buildPage, loadRules } from "./index.mjs";

/** The rules hold with this variant's ingredients in them. Throws at the first thing that is wrong. No browser needed. */
export function ruleChecks(variant, extension) {
  const R = loadRules(variant), { all, cols, icons, part, DISHES, CUISINES } = R, ids = new Set(all.map(x => x.id)), at = new Map(all.map((x, i) => [x, i]));
  buildPage(variant, extension);
  assert.equal(ids.size, all.length, "two ingredients share an id");
  for (const x of all) {
    assert.ok([0, 1, 2, 3].includes(cols[x.id]), `${x.id} has no column`); assert.ok(icons[x.id], `${x.id} has no icon`); assert.ok(part[x.id], `${x.id} has no part`);
    for (const id of [...x.loves, ...x.clashes]) assert.ok(ids.has(id), `${x.id} names ${id}, which isn't there`);
  }
  const pairs = R.pairScores(all), pair = (a, b) => pairs[at.get(a) * all.length + at.get(b)];
  let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n, own = (variant?.data?.add ?? []).map(a => all.find(x => x.id === a.id));
  const look = (picks, o) => {
    const where = picks.map(x => x.id).join(" ") + (o.dish ? ` as ${o.dish}` : "");
    for (const s of R.suggest(picks, o)) {
      const text = [s.name, s.title, s.time, s.extra, s.tip, ...s.steps.flat()].filter(Boolean).join(" ");
      assert.doesNotMatch(text, /undefined|NaN|\[object|null/, `${where}: ${text}`);
      assert.ok(!s.real || s.steps.length >= 3, `${where}: a dish with ${s.steps.length} steps`);
      // Safety: dried beans are deadly serious. Everything in the pot that is a bean must come with its warning.
      if (s.real) for (const x of s.inn.filter(x => part[x.id] === "pulse" && !["lentil", "mung_beans", "edamame"].includes(x.id))) assert.match(text, /Dried (beans|ones)/, `${where}: ${x.id} without the bean warning`);
    }
    R.advise(picks, pair, o); R.flavour(picks); R.rank(all, pairs, picks.map(x => at.get(x)), true);
  };
  for (let k = 0; k < 250; k++) look([...new Set(Array.from({ length: 2 + rnd(6) }, () => all[rnd(all.length)]))], {});
  for (const x of own) for (const dish of ["", ...Object.keys(DISHES)]) look([x, ...["tomato", "onion", "lemon"].filter(id => ids.has(id)).map(id => all.find(y => y.id === id))], { dish });
  for (const c of Object.keys(CUISINES)) assert.ok(all.filter(x => R.fitsCuisine(x.id, c)).length > 15, `the ${c} filter is nearly empty`);
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
/** Serves a built app on this machine. api: { "/path": async (request) => ({ status, json }) }, with request = { method, query, body }. */
export async function serve(dir, { api = {}, headers = {} } = {}) {
  const server = createServer(async (req, res) => {
    const { pathname: path, search: query } = new URL(req.url, "http://x");
    if (api[path]) {
      let raw = ""; for await (const c of req) raw += c;
      const { status = 200, json = {} } = await api[path]({ method: req.method, query, body: raw ? JSON.parse(raw) : null });
      return res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(json));
    }
    const file = join(dir, normalize(path === "/" ? "/index.html" : path));
    if (!file.startsWith(join(dir, "/")) || !existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { ...headers, "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  return { url: `http://localhost:${server.address().port}/`, close: () => new Promise(r => { server.closeAllConnections(); server.close(r); }) };
}

/**
 * One walk through the app on a phone-sized page: the first page, three picks with the columns explained after the first, flavour, recipe, and back again with the picks kept.
 * browser: a Playwright browser. feedback: is the "Change this app" button there? checks: the text of a variant's own checks (VARIANTS.md).
 * Nothing outside `url` can be reached. Gives back the names of what was checked.
 */
export async function journey(browser, url, { feedback = false, checks = "", shots = null } = {}) {
  const home = new URL(url).origin, done = [], problems = [];
  const fresh = async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
    await ctx.route(u => u.origin !== home, r => { problems.push("asked for " + r.request().url()); return r.abort(); });
    const page = await ctx.newPage(); page.setDefaultTimeout(8000);
    page.on("pageerror", e => problems.push(e.message)); page.on("console", m => m.type() === "error" && problems.push(m.text()));
    return { ctx, page };
  };
  const { ctx, page } = await fresh();
  const step = async (name, fn) => { try { await fn(); } catch (e) { throw new Error(`${name}: ${e.message.split("\n")[0]}${problems.length ? ` (the page said: ${problems.slice(0, 3).join(" | ")})` : ""}`); } if (problems.length) throw new Error(`${name}: the page said: ${problems.slice(0, 3).join(" | ")}`); done.push(name); };
  const sound = async (at) => {
    // Measured as far as a thumb can push it.
    const wide = await page.evaluate(() => { const y = scrollY; scrollTo(99, y); const x = scrollX; scrollTo(0, y); return x; });
    assert.ok(wide <= 1, `${at} is ${wide} px too wide`);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), /\bundefined\b|\bNaN\b|\[object /, `${at} shows broken text`);
    if (feedback) assert.ok(await page.evaluate(() => { const y = innerHeight - 60, x = Math.max(18, innerWidth / 2 - 302) + 28; return document.elementFromPoint(x, y)?.id === "change-this-app"; }), `on ${at} something covers the Change this app button`);
    if (shots) await page.screenshot({ path: join(shots, `${at}.png`) });
  };
  try {
    await step("it opens, with the welcome", async () => { await page.goto(url); await page.waitForFunction(() => window.PlantJammer && document.querySelector("#list")?.children.length > 19); });
    if (feedback) await step("the personal welcome, first and once", async () => {
      await page.waitForFunction(() => document.documentElement.classList.contains("yours") && document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.id === "change-this-app"); if (shots) { await page.waitForTimeout(300); await page.screenshot({ path: join(shots, "welcome.png") }); }
      await page.keyboard.press("Escape"); await page.waitForFunction(() => !document.documentElement.classList.contains("yours"));
    });
    await step("the pick page", async () => { await page.evaluate(() => document.documentElement.classList.contains("intro") && document.getElementById("intro-skip").click()); await page.waitForFunction(() => !document.documentElement.classList.contains("intro")); await page.waitForSelector("#start-grid button", { state: "visible" }); await sound("start"); await page.click("#start-all"); await sound("pick"); });
    await step("three taps bring the arrow", async () => {
      for (let n = 1; n <= 3; n++) {
        const id = await page.evaluate(() => { const t = [...document.querySelectorAll("#list .t:not(.gone)")].map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => r.top > 0).sort((a, b) => a[1].top - b[1].top || a[1].left - b[1].left)[0]; t[0].id = "journey-tile"; return t[0].id; });
        await page.click("#" + id); await page.evaluate(() => document.getElementById("journey-tile").removeAttribute("id"));
        await page.waitForFunction(k => PlantJammer.state().picks.length === k, n);
        if (n === 1) { await page.waitForFunction(() => document.documentElement.classList.contains("intro")); await page.click("#intro-all"); await page.waitForFunction(() => !document.documentElement.classList.contains("intro")); }
      }
      await page.waitForSelector("#go", { state: "visible" });
    });
    await step("the flavour page", async () => { await page.click("#go"); await page.waitForFunction(() => PlantJammer.state().page === "flavour"); assert.ok(await page.locator(".ring").isVisible(), "the wheel is gone"); await sound("flavour"); });
    await step("a whole recipe", async () => {
      await page.evaluate(() => { PlantJammer.clear(); ["tomato", "onion", "garlic", "potato", "carrot", "lemon"].forEach(id => { try { PlantJammer.pick(id); } catch {} }); PlantJammer.open("recipe"); });
      await page.waitForFunction(() => PlantJammer.state().page === "recipe" && document.querySelectorAll("#plate .steps li").length >= 3); assert.ok((await page.locator("#plate h2").first().innerText()).trim(), "the dish has no name"); await sound("recipe");
    });
    await step("the picks are still there after a reload", async () => { const n = await page.evaluate(() => PlantJammer.state().picks.length); await page.reload(); await page.waitForFunction(k => window.PlantJammer?.state().picks.length === k, n); });
    if (feedback) await step("the rescue page", async () => { await page.goto(new URL("change.html", url).href); await page.waitForSelector("#change-this-app", { state: "attached" }); });
    if (checks) {
      const names = await page.evaluate(`Object.keys(${checks})`);
      // Each check starts as a new phone, past the welcome.
      for (const name of names) await step(name, async () => {
        const { ctx, page } = await fresh();
        try {
          await page.addInitScript(() => { localStorage.setItem("plantjammer-intro", "2"); localStorage.setItem("plantjammer-yours", "1"); }); await page.goto(url); await page.waitForFunction(() => window.PlantJammer); await page.evaluate(() => document.getElementById("start-all").click()); // past the first page too: all ingredients in their columns
          await page.evaluate(`(async () => { const all = ${checks}; const wait = async (fn, what = "it") => { for (let i = 0; i < 60; i++) { const v = await fn(); if (v) return v; await new Promise(r => setTimeout(r, 50)); } throw new Error("waited 3 seconds for " + what); };
            const ok = (v, what) => { if (!v) throw new Error(what || "not true"); }; await all[${JSON.stringify(name)}]({ app: window.PlantJammer, wait, ok, $: s => document.querySelector(s), $$: s => [...document.querySelectorAll(s)] }); })()`);
        } finally { await ctx.close(); }
      });
    }
  } finally { await ctx.close(); }
  return done;
}
