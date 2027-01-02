// The picture people see when they share the link: node build-share.mjs → pwa/share.jpg, 1200 by 630. Run it again when the app looks different.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serve } from "./checks.mjs";
import { buildApp } from "./index.mjs";

const out = mkdtempSync(join(tmpdir(), "pj-share-")), at = f => fileURLToPath(new URL(f, import.meta.url)), data = (f, type) => `data:${type};base64,${readFileSync(at(f)).toString("base64")}`;
buildApp({ out });
const app = await serve(out), browser = await chromium.launch();
try {
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
  await phone.addInitScript(() => localStorage.setItem("plantjammer-intro", "2"));
  const shot = async () => `data:image/png;base64,${(await phone.screenshot()).toString("base64")}`;
  await phone.goto(app.url); await phone.waitForFunction(() => window.PlantJammer); await phone.waitForTimeout(600);
  const start = await shot();
  await phone.evaluate(() => { ["tomato", "basil", "mozzarella", "bread"].forEach(PlantJammer.pick); PlantJammer.open("recipe"); }); await phone.waitForTimeout(1500);
  const recipe = await shot();
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await card.setContent(`<style>@font-face{font-family:F;src:url(${data("pwa/fonts/fraunces.woff2", "font/woff2")})}@font-face{font-family:W;font-weight:400 600;src:url(${data("pwa/fonts/work-sans.woff2", "font/woff2")})}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#0B5A49;color:#fff;position:relative}
.lemon{position:absolute;left:-52px;top:-112px;width:560px;-webkit-mask:radial-gradient(closest-side,#000 82%,#0000)}h1{position:absolute;left:64px;top:338px;font:600 98px/1 F;letter-spacing:-.02em;white-space:nowrap}p{position:absolute;left:68px;top:452px;width:560px;font:500 36px/1.25 W}b{position:absolute;left:68px;top:556px;color:#45DFB1;font:600 30px/1.2 W}
.ph{position:absolute;width:300px;border:9px solid #04291F;border-radius:44px;overflow:hidden;box-shadow:0 30px 60px -20px #06392e99}.ph img{display:block;width:100%}.a{left:672px;top:84px;transform:rotate(-5deg)}.z{left:900px;top:36px;transform:rotate(5deg)}</style>
<img class="lemon" src="${data("pwa/icons/512.png", "image/png")}"><h1>Plant Jammer</h1><p>Tap what you’ve got. See what goes with it. Get a recipe.</p><b>Free, and works offline</b><div class="ph a"><img src="${start}"></div><div class="ph z"><img src="${recipe}"></div>`);
  await card.evaluate(() => document.fonts.ready); await card.waitForTimeout(200);
  await card.screenshot({ path: at("pwa/share.jpg"), type: "jpeg", quality: 88 });
} finally { await browser.close(); await app.close(); }
