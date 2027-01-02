// A shared link shows a picture. Only for the public app: a personal version is nobody else's business.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildApp } from "./index.mjs";
const make = options => { const out = mkdtempSync(join(tmpdir(), "pj-")); buildApp({ out, ...options }); return { html: readFileSync(join(out, "index.html"), "utf8"), sw: readFileSync(join(out, "sw.js"), "utf8"), picture: join(out, "share.jpg") }; };

test("the public app names its picture, with a full address, early in the page", () => {
  const { html, sw, picture } = make({ site: "https://plantjammer.vercel.app" }), head = html.slice(0, 20000);
  for (const [k, v] of [["og:title", "Plant Jammer"], ["og:url", "https://plantjammer.vercel.app/"], ["og:image", "https://plantjammer.vercel.app/share.jpg"], ["og:image:width", "1200"], ["og:image:height", "630"]]) assert.ok(head.includes(`<meta property="${k}" content="${v}">`), k);
  assert.ok(head.includes('<meta name="twitter:card" content="summary_large_image">'));
  const file = readFileSync(picture), at = file.indexOf(Buffer.from([0xff, 0xc0])); assert.deepEqual([file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)], [1200, 630], "the size it says");
  assert.ok(statSync(picture).size < 300e3, "WhatsApp skips bigger pictures");
  assert.ok(!sw.includes("share.jpg"), "phones don't have to download it");
});
test("no address, or a personal version: no picture", () => {
  for (const options of [{}, { site: "https://x.example", variant: { name: "Mine" } }]) { const { html, picture } = make(options); assert.ok(!html.includes("og:image")); assert.ok(!existsSync(picture)); }
});
test("an address that isn't one stops the build", () => assert.throws(() => make({ site: "plantjammer" }), /site/));
