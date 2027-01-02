// The installable app: node build-pwa.mjs → dist/app/. Static files only, no server. Opens are only counted when Vercel builds it.
import { fileURLToPath } from "node:url";
import { buildApp } from "./index.mjs";
buildApp({ out: fileURLToPath(new URL("dist/app", import.meta.url)), count: !!process.env.VERCEL, site: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "plantjammer.vercel.app"}` });
