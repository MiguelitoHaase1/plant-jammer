// The core as a package. buildApp() makes the app, plain or with a variant on top. VARIANTS.md says what a variant can hold.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import vm from "node:vm";
import { items as own } from "./data.mjs";
import { extra, icons } from "./more.mjs";
import { PARTS, CUISINES, DISHES } from "./cook.mjs";

const at = f => new URL(f, import.meta.url), read = f => readFileSync(at(f), "utf8");
export const version = JSON.parse(read("package.json")).version;
const BASE = Object.freeze([...own, ...extra]), COLUMNS = ["bulk", "splash", "boost", "top"];
const FIELDS = { add: ["id", "name", "taste", "start", "meta", "loves", "clashes", "column", "part", "icon", "like", "cuisines", "dishes", "kin"], change: ["name", "taste", "start", "meta", "loves", "clashes", "column"] };

/** Checks a variant's ingredient changes and fills in what may be left out. Throws one error that names every mistake. */
export function readChanges({ add = [], change = {}, remove = [] } = {}) {
  const wrong = [], say = (id, what) => wrong.push(`${id}: ${what}`), ids = new Set(BASE.map(x => x.id)), names = new Map(BASE.map(x => [x.name.toLowerCase(), x.id])), later = new Set([...ids, ...add.map(x => x?.id)]);
  const list = (id, x, f, from) => { if (x[f] === undefined) return; if (!Array.isArray(x[f])) return say(id, `${f} must be a list`); for (const v of x[f]) if (!from.includes(v)) say(id, `${f} has "${v}", which isn't there`); };
  const check = (id, x, kind) => {
    for (const k of Object.keys(x)) if (!FIELDS[kind].includes(k)) say(id, `has no field "${k}"`);
    if (x.name !== undefined && (typeof x.name !== "string" || !x.name.trim() || x.name.length > 40)) say(id, "name must be 1 to 40 letters");
    if (x.name && names.has(x.name.toLowerCase()) && names.get(x.name.toLowerCase()) !== id) say(id, `the name "${x.name}" is taken`);
    if (x.name) names.set(String(x.name).toLowerCase(), id);
    if (x.taste !== undefined && !(Array.isArray(x.taste) && x.taste.length === 7 && x.taste.every(n => Number.isInteger(n) && n >= 0 && n <= 5))) say(id, "taste must be seven whole numbers from 0 to 5: sweet, sour, salty, bitter, umami, fat, crunch");
    if (x.start !== undefined && !(x.start >= 0 && x.start <= 5)) say(id, "start must be 0 to 5");
    if (x.column !== undefined && !COLUMNS.includes(x.column)) say(id, `column must be one of ${COLUMNS.join(", ")}`);
    list(id, x, "loves", [...later]); list(id, x, "clashes", [...later]);
    const both = (x.loves ?? []).filter?.(v => x.clashes?.includes?.(v)) ?? []; if (both.length) say(id, `both loves and clashes with ${both}`);
  };
  const number = x => x.column === undefined ? {} : { column: COLUMNS.indexOf(x.column) };
  const added = add.map(x => {
    const id = x?.id; if (!/^[a-z][a-z0-9_]{1,39}$/.test(id ?? "")) { say(id ?? "?", "needs an id of small letters, numbers and _"); return x; }
    if (ids.has(id)) say(id, "is there already, use change"); ids.add(id);
    for (const f of ["name", "taste", "column", "part"]) if (x[f] === undefined) say(id, `needs ${f}`);
    check(id, x, "add"); list(id, x, "cuisines", Object.keys(CUISINES)); list(id, x, "dishes", Object.keys(DISHES));
    if (x.part !== undefined && !PARTS[x.part]) say(id, `part must be one of ${Object.keys(PARTS).join(", ")}`);
    if (!x.icon && !icons[x.like]) say(id, "needs an icon, or like: the id of an ingredient whose icon it may borrow");
    if (x.icon && (!/^<g[\s\S]*<\/g>$/.test(x.icon) || /<script|<foreignObject|<image|<use|\son\w+\s*=|href|url\(/i.test(x.icon))) say(id, "icon must be one plain <g>…</g> of shapes, drawn in 152 by 152");
    return { kin: "own-" + x.part, start: 2, meta: "", loves: [], clashes: [], ...x, ...number(x) };
  });
  for (const [id, x] of Object.entries(change)) { if (!ids.has(id)) say(id, "can't be changed, it isn't there"); check(id, x, "change"); }
  for (const id of remove) if (!ids.has(id)) say(id, "can't be removed, it isn't there");
  if (BASE.length + add.length - remove.length < 20) say("remove", "leaves fewer than 20 ingredients");
  if (wrong.length) throw new Error("ingredients: " + wrong.join("; "));
  return { add: added, change: Object.fromEntries(Object.entries(change).map(([id, x]) => [id, { ...x, ...number(x) }])), remove: [...remove] };
}

const source = f => read(f).replace(/^import .*\n/gm, "").replace(/^export /gm, "");
const safeJson = x => JSON.stringify(x).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const parts = changes => ({
  data: `const changes = ${safeJson(changes)};\n` + source("data.mjs").replace("const items =", "const own =") + source("more.mjs") + source("all.mjs"),
  engine: source("engine.mjs") + source("cook.mjs"),
});

/** The rules with a variant's ingredients in them, as the page runs them. For tests. */
export function loadRules(variant) {
  const { data, engine } = parts(readChanges(variant?.data)), names = engine.concat(data).match(/^const (\w+)|^function (\w+)/gm).map(s => s.split(" ")[1]);
  return vm.runInNewContext(`${data}\n${engine}\n;({ ${[...new Set(names)].join(", ")} })`, {}, { filename: "rules.js" });
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const once = (html, from, to, what = from) => { const n = html.split(from).length - 1; if (n !== 1) throw new Error(`${what}: expected once in the page, found ${n} times`); return html.replace(from, () => to); };
const script = js => js.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--");

/** The page as one file. */
export function buildPage(variant) {
  const { data, engine } = parts(readChanges(variant?.data));
  let html = once(once(read("page.html"), "/*DATA*/", data), "/*ENGINE*/", engine);
  // Patches are for what no hook reaches. Each must match exactly once, so a core update that moves the ground stops the build instead of losing the change.
  (variant?.patches ?? []).forEach((p, i) => { if (!p?.find || typeof p.replace !== "string" || !p.why) throw new Error(`patch ${i + 1} needs find, replace and why`); html = once(html, p.find, p.replace, `patch ${i + 1} (${p.why})`); });
  if (variant?.name) { html = once(html, "<title>Plant Jammer</title>", `<title>${esc(variant.name)}</title>`, "title"); html = once(html, ">Plant Jammer</h1>", `>${esc(variant.name)}</h1>`, "h1"); }
  if (variant?.css) html = once(html, "</head>", `<style id="variant-css">\n${variant.css.replace(/<\/(style)/gi, "<\\/$1")}\n</style></head>`, "end of head");
  if (variant?.js) html = once(html, "</body>", `<script type="module" id="variant-js">\n${script(variant.js)}\n</script></body>`, "end of body");
  return html;
}

const face = (family, file, weight, style = "normal") => `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};font-display:swap;src:url(fonts/${file}.woff2) format("woff2")}`;
const PHONE = `
// What you picked is kept on this phone only.
(() => { const K = "plantjammer", put = f => { try { localStorage.setItem(K, JSON.stringify(f())); } catch {} };
  window.claude = { hot: { snapshot: f => { addEventListener("pagehide", () => put(f)); document.addEventListener("visibilitychange", () => document.hidden && put(f)); }, ready: f => { try { const d = JSON.parse(localStorage.getItem(K)); if (d) f(d); } catch {} } } };
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(e => console.warn("offline use is off:", e.message)));
})();
`;
// Count opens with Vercel Web Analytics (no cookies). Offline opens aren't counted, and no picks are sent.
// An app on the home screen stays in memory, so coming back after half an hour counts as a new open.
const COUNT = `
(() => { window.va = (...a) => (window.vaq = window.vaq || []).push(a);
  const open = () => window.va("pageview", { path: matchMedia("(display-mode: standalone)").matches || navigator.standalone ? "/home-screen" : "/" });
  let left = Date.now(); open();
  document.addEventListener("visibilitychange", () => { if (document.hidden) left = Date.now(); else if (Date.now() - left > 18e5) open(); });
})();
`;
/** Only the scripts that are in the page run, and they can reach nothing but this address. */
function withPolicy(html) {
  const hashes = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
  const policy = `default-src 'none'; script-src ${hashes.join(" ")}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'`;
  return once(html, '<meta charset="utf-8">', `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">`, "charset");
}

/**
 * The installable app, static files only, in `out` (emptied first).
 * variant: see VARIANTS.md. count: count opens on Vercel (never with a variant). build: a name for this build, shown to the feedback panel.
 */
export function buildApp({ out, variant = null, count = false, build = version }) {
  if (!out) throw new Error("out: where should the app go?");
  const to = f => join(out, f), feedback = variant?.feedback;
  const panel = ({ url, login, open = false }) => `<script id="feedback">(${script(read("feedback.js").replace(/^\/\/.*\n/gm, "").trim().replace(/;$/, ""))})(${safeJson({ url, login, open, build })})</script>`;
  rmSync(out, { recursive: true, force: true });
  for (const d of ["", "fonts", "icons"]) mkdirSync(to(d), { recursive: true });
  let html = buildPage(variant);
  const fonts = html.match(/<link rel="stylesheet"[^>]*fonts\.googleapis[^>]*>/); if (!fonts) throw new Error("the font link is gone from the page");
  const name = variant?.name ?? "Plant Jammer", short = variant?.short ?? name, color = variant?.color ?? "#45DFB1";
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error("color must look like #45DFB1");
  html = once(html, fonts[0], `<link rel="manifest" href="manifest.webmanifest"${variant ? ' crossorigin="use-credentials"' : ""}><link rel="icon" href="icons/192.png"><link rel="apple-touch-icon" href="icons/180.png">
<meta name="theme-color" content="${color}"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${esc(short)}">
<style>${face("Work Sans", "work-sans", "400 600")}${face("Fraunces", "fraunces", 600)}${face("Fraunces", "fraunces-italic", 500, "italic")}</style>
<script>${PHONE}</script>`);
  if (count && !variant) {
    html = once(html, "</head>", `<script id="count">${COUNT}</script><script defer src="/_vercel/insights/script.js" data-disable-auto-track="1"></script></head>`);
    html = once(html, "It all runs on your phone. ", "It all runs on your phone. The app counts how often it's opened, without cookies and without what you pick. ");
  }
  if (feedback) {
    if (!/^\/[a-z0-9/_-]+$/.test(feedback.url ?? "") || !/^\/[a-z0-9/_-]+$/.test(feedback.login ?? "")) throw new Error("feedback needs url and login, both paths on this address");
    html = once(html, "</body>", `${panel(feedback)}</body>`, "end of body");
  }
  if (variant) html = withPolicy(html);
  writeFileSync(to("index.html"), html);
  // The same panel on a page of its own, with nothing of the variant in it. It still works when a change broke the app.
  if (feedback) writeFileSync(to("change.html"), withPolicy(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Change this app</title></head><body>${panel({ ...feedback, open: true })}</body></html>`));
  for (const [dir, sub] of [["pwa/fonts/", "fonts"], ["pwa/icons/", "icons"]]) for (const f of readdirSync(at(dir)).filter(f => /\.(woff2|png|txt)$/.test(f))) copyFileSync(at(dir + f), to(`${sub}/${f}`));
  writeFileSync(to("manifest.webmanifest"), JSON.stringify({ id: "./", name, short_name: short, description: "Pick what you have, fine-tune the flavour, get a recipe.", start_url: "./", scope: "./", display: "standalone", background_color: color, theme_color: color,
    icons: [192, 512].flatMap(s => ["any", "maskable"].map(purpose => ({ src: `icons/${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose }))) }, null, 1));
  const files = ["index.html", "manifest.webmanifest", ...readdirSync(to("fonts")).map(f => "fonts/" + f), ...readdirSync(to("icons")).map(f => "icons/" + f)], hash = createHash("sha256");
  files.forEach(f => hash.update(readFileSync(to(f))));
  writeFileSync(to("sw.js"), read("pwa/sw.js").replace("__VERSION__", hash.digest("hex").slice(0, 10)).replace("__FILES__", JSON.stringify(["./", ...files.slice(1)])));
  return { out, build, core: version };
}
