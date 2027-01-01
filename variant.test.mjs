// What a variant can count on. If one of these has to change, that is a new major version.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { NEWS } from "./news.mjs";
import { version, buildApp, buildPage, loadRules, readChanges, readExtension, readWelcome } from "./index.mjs";
import { ruleChecks } from "./checks.mjs";
import { EXTENSION, SAMPLE } from "./sample-variant.mjs";
const make = variant => { const out = mkdtempSync(join(tmpdir(), "pj-")); buildApp({ out, variant, build: "b1" }); return f => readFileSync(join(out, f), "utf8"); };

test("the core alone keeps its rules", () => ruleChecks(null));
test("a variant's ingredients join in: matched, filtered, cooked, and gone when removed", () => {
  ruleChecks(SAMPLE);
  const R = loadRules(SAMPLE), at = id => R.all.find(x => x.id === id);
  assert.equal(R.all.length, 217); assert.equal(at("walnut"), undefined); assert.ok(R.all.every(x => !x.loves.includes("walnut")));
  assert.equal(at("tomato").meta, "Mine."); assert.equal(R.cols.halloumi, 3); assert.ok(R.icons.halloumi);
  assert.ok(R.fitsCuisine("halloumi", "middleeast") && !R.fitsCuisine("halloumi", "asian"));
  assert.match(JSON.stringify(R.suggest([at("halloumi"), at("tomato"), at("lemon")])[0].steps), /halloumi/i);
});
test("the core's own lists don't change when a variant is loaded", () => { loadRules(SAMPLE); assert.equal(loadRules(null).all.length, 217); assert.ok(loadRules(null).all.some(x => x.id === "walnut")); });
test("wrong ingredients are named, all at once", () => {
  assert.throws(() => readChanges({ add: [{ id: "Bad Id" }, { id: "tomato", name: "x", taste: [1], column: "left", part: "no", loves: ["nothing"] }], remove: ["nope"] }), e => ["needs an id", "is there already", "seven whole numbers", "column must be", "part must be", '"nothing"', "nope: can't be removed"].every(s => e.message.includes(s)) || assert.fail(e.message));
});
test("an icon can't carry code", () => { for (const icon of ['<g><script>1</script></g>', '<g onload="x()"></g>', '<g><image href="https://x"/></g>', "<b></b>"]) assert.throws(() => readChanges({ add: [{ id: "abc", name: "Abc", taste: [0, 0, 0, 0, 0, 0, 0], column: "bulk", part: "soft", icon }] }), /icon must be/); });
test("a patch must match exactly once, or the build stops and says which", () => {
  const p = (find, replace = "x") => ({ patches: [{ find, replace, why: "the footer" }] });
  assert.match(buildPage(p("It all runs on your phone.", "$& Mine.")), /\$& Mine\./);
  assert.throws(() => buildPage(p("not in the page")), /patch 1 \(the footer\).*found 0/); assert.throws(() => buildPage(p("<div")), /found \d\d/);
});
test("name, style and script are in the page, and can't break out of their tags", () => {
  const html = make({ name: "A & <B>", css: "b{}</style><script>evil()</script>", js: 'const s = "</script><script>evil()";' })("index.html");
  assert.match(html, /<title>A &amp; &lt;B&gt;<\/title>/); assert.equal(html.match(/<\/style><script>evil/), null); assert.equal(html.match(/<\/script><script>evil/), null);
});
test("a variant's page runs only its own scripts and reaches only its own address", () => {
  const html = make(SAMPLE)("index.html"), policy = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(policy.match(/sha256-/g).length, html.match(/<script(?![^>]*\ssrc=)/g).length);
  assert.match(policy, /default-src 'none'/); assert.match(policy, /connect-src 'self'/); assert.doesNotMatch(policy, /https?:|unsafe-eval|script-src[^;]*unsafe-inline/);
});
test("the core alone has no feedback button, no policy and no rescue page", () => { const f = make(null), html = f("index.html"); assert.ok(!html.includes("change-this-app") && !html.includes("Content-Security-Policy")); assert.throws(() => f("change.html")); });
test("the rescue page holds nothing of the variant", () => { const html = make(SAMPLE)("change.html"); assert.match(html, /change-this-app/); assert.ok(!html.includes("variant-js") && !html.includes("Squeaky") && !html.includes("Hello from the sample")); });
test("feedback only talks to its own address", () => { for (const url of ["https://x.y/z", "//x.y", ""]) assert.throws(() => make({ feedback: { url, login: "/login" } }), /paths on this address/); });

const worker = (status, { path = "/", mode = "navigate", saved = true } = {}) => {
  const on = {}, dropped = [], code = readFileSync(new URL("pwa/sw.js", import.meta.url), "utf8").replace("__VERSION__", "v").replace("__FILES__", '["./","manifest.webmanifest"]');
  const answer = status && { ok: status === 200, status, redirected: false, clone: () => answer };
  vm.runInNewContext(code, { URL, Response: { error: () => "error" }, location: new URL("https://a.b/sw.js"), addEventListener: (n, f) => { on[n] = f; }, clients: {}, fetch: async () => { if (!status) throw new Error("offline"); return answer; },
    caches: { match: async () => saved ? "saved" : undefined, open: async () => ({ put() {} }), delete: async n => dropped.push(n) } });
  let got; on.fetch({ request: { method: "GET", url: "https://a.b" + path, mode }, respondWith: p => { got = p; }, waitUntil() {} });
  return { got, dropped };
};
test("offline: the saved app. Signed out: what the server says, and the saved copy goes. Other paths: left alone", async () => {
  assert.equal(await worker(0).got, "saved"); assert.equal(await worker(500).got, "saved"); assert.equal((await worker(200).got).status, 200);
  const out = worker(401); assert.equal((await out.got).status, 401); assert.deepEqual(out.dropped, ["plantjammer-v"]);
  for (const path of ["/login", "/api/changes", "/change.html"]) assert.equal(worker(200, { path }).got, undefined, path);
});
test("everything the package needs is in it", () => { const files = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8")).files; for (const f of ["feedback.js", "page.html", "pwa", "VARIANTS.md"]) assert.ok(files.includes(f) && existsSync(new URL(f, import.meta.url)), f); });
test("the welcome takes plain words, and wrong ones stop the build", () => {
  assert.deepEqual(readWelcome(), {}); const html = make({ ...SAMPLE, welcome: { title: "</script><b>Hi", wishes: ["One"] } })("index.html"); assert.ok(!html.includes("</script><b>Hi") && html.includes('"wishes":["One"]'));
  for (const w of [{ titel: "x" }, { title: "x".repeat(81) }, { wishes: [] }, { wishes: ["a", "b", "c", "d"] }, { wishes: "a" }, { text: 3 }]) assert.throws(() => readWelcome(w), /welcome/, JSON.stringify(w));
});
test("an extension: an extra that is off or wrong is told apart, and only hooks and style get in", () => {
  const html = buildPage(SAMPLE, EXTENSION); assert.match(html, /id="extra-one"/); assert.ok(html.indexOf("extension-css") < html.indexOf("variant-css"), "the variant's style wins"); assert.ok(html.indexOf('id="extra-two"') < html.indexOf('id="variant-js"'));
  assert.ok(!buildPage(SAMPLE).includes("PlantJammerExtras = ")); const [one] = EXTENSION.extras;
  for (const x of [{ patches: [] }, { extras: [one, one] }, { extras: [{ ...one, on: undefined }] }, { extras: [{ ...one, id: 'a"b' }] }, { extras: [{ ...one, js: "" }] }]) assert.throws(() => readExtension(x), /ext/);
});

test("a new x.y.0 says in one plain line what is new, for the note after an update", () => {
  if (version.endsWith(".0")) assert.ok(NEWS[version], `news.mjs has no line for ${version}`);
  for (const [v, line] of Object.entries(NEWS)) assert.ok(/^\d+\.\d+\.\d+$/.test(v) && line.length <= 120, v);
});
