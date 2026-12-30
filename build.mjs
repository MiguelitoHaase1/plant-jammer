// One file, no server: node build.mjs → dist/plantjammer.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const src = f => readFileSync(new URL(f, import.meta.url), "utf8").replace(/^import .*\n/gm, "").replace(/^export /gm, "");
mkdirSync(new URL("dist", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/plantjammer.html", import.meta.url), readFileSync(new URL("page.html", import.meta.url), "utf8").replace("/*DATA*/", () => src("data.mjs").replace("const items =", "const own =") + src("more.mjs") + src("all.mjs")).replace("/*ENGINE*/", () => src("engine.mjs") + src("cook.mjs")));
