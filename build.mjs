// One file, no server: node build.mjs → dist/plantjammer.html
import { mkdirSync, writeFileSync } from "node:fs";
import { buildPage } from "./index.mjs";
mkdirSync(new URL("dist", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/plantjammer.html", import.meta.url), buildPage());
