// The installable app: node build.mjs && node build-pwa.mjs → dist/app/. Static files only, no server, no outside requests.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const at = f => new URL(f, import.meta.url), out = f => at("dist/app/" + f);
for (const d of ["", "fonts/", "icons/"]) mkdirSync(out(d), { recursive: true });
let html = readFileSync(at("dist/plantjammer.html"), "utf8");
const swap = (from, to) => { const n = html.split(from).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${from}`); html = html.replace(from, () => to); };
const cut = re => { const m = html.match(re); if (!m) throw new Error("not found: " + re); return m[0]; };
const face = (family, file, weight, style = "normal") => `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};font-display:swap;src:url(fonts/${file}.woff2) format("woff2")}`;
swap(cut(/<link rel="stylesheet"[^>]*fonts\.googleapis[^>]*>/), `<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/192.png"><link rel="apple-touch-icon" href="icons/180.png">
<meta name="theme-color" content="#45DFB1"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Plant Jammer">
<style>${face("Work Sans", "work-sans", "400 600")}${face("Fraunces", "fraunces", 600)}${face("Fraunces", "fraunces-italic", 500, "italic")}</style>
<script>
// What you picked is kept on this phone only.
(() => { const K = "plantjammer", put = f => { try { localStorage.setItem(K, JSON.stringify(f())); } catch {} };
  window.claude = { hot: { snapshot: f => { addEventListener("pagehide", () => put(f)); document.addEventListener("visibilitychange", () => document.hidden && put(f)); }, ready: f => { try { const d = JSON.parse(localStorage.getItem(K)); if (d) f(d); } catch {} } } };
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(e => console.warn("offline use is off:", e.message)));
})();
</script>`);
writeFileSync(out("index.html"), html);
for (const [dir, to] of [["pwa/fonts/", "fonts/"], ["pwa/icons/", "icons/"]]) for (const f of readdirSync(at(dir)).filter(f => /\.(woff2|png|txt)$/.test(f))) copyFileSync(at(dir + f), out(to + f));
writeFileSync(out("manifest.webmanifest"), JSON.stringify({ id: "./", name: "Plant Jammer", short_name: "Plant Jammer", description: "Pick what you have, fine-tune the flavour, get a recipe.", start_url: "./", scope: "./", display: "standalone", background_color: "#45DFB1", theme_color: "#45DFB1",
  icons: [192, 512].flatMap(s => ["any", "maskable"].map(purpose => ({ src: `icons/${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose }))) }, null, 1));
const files = ["index.html", "manifest.webmanifest", ...readdirSync(out("fonts/")).map(f => "fonts/" + f), ...readdirSync(out("icons/")).map(f => "icons/" + f)], hash = createHash("sha256");
files.forEach(f => hash.update(readFileSync(out(f))));
writeFileSync(out("sw.js"), readFileSync(at("pwa/sw.js"), "utf8").replace("__VERSION__", hash.digest("hex").slice(0, 10)).replace("__FILES__", JSON.stringify(["./", ...files.slice(1)])));
