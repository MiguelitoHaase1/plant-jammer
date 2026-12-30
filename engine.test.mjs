import { test } from "node:test";
import assert from "node:assert/strict";
import { all as items } from "./all.mjs";
import { cols, icons } from "./more.mjs";
import { pairScores, rank } from "./engine.mjs";
const pairs = pairScores(items), at = n => items.findIndex(x => x.id === n);
const names = (s, wild) => rank(items, pairs, s.split(" ").map(at), wild).map(r => items[r.i].id);
test("every ingredient has seven tastes 0-5 and a name of its own", () => {
  assert.equal(new Set(items.map(x => x.id)).size, items.length);
  for (const x of items) assert.ok(x.taste.length === 7 && x.taste.every(t => t >= 0 && t <= 5) && typeof x.meta === "string", x.id);
});
test("classics come up near the top", () => {
  for (const [s, want] of [["tomato", "basil"], ["beetroot goatcheese", "walnut"], ["mushroom butter", "thyme"], ["strawberry", "basil"], ["sweetpotato lime chili", "coconut"], ["tofu soy", "ginger"]])
    assert.ok(names(s).slice(0, 8).includes(want), `${s} → ${want}: ${names(s).slice(0, 8)}`);
});
test("a clash sinks, and no umami bombs", () => {
  assert.ok(names("strawberry").indexOf("anchovy") > 60);
  assert.ok(names("miso").slice(0, 10).every(n => !["soy", "parmesan", "anchovy"].includes(n)), names("miso").slice(0, 10).join());
});
test("what is in the stack is not offered, and the order of taps doesn't matter", () => {
  assert.ok(!names("tomato basil").includes("basil"));
  assert.deepEqual(names("tomato basil"), names("basil tomato"));
});
test("surprise mode: row 5, 10 and 15 are wild, nothing lost, nothing twice", () => {
  const r = rank(items, pairs, [at("tomato")], true);
  assert.deepEqual(r.flatMap((x, k) => x.wild ? [k] : []), [4, 9, 14]);
  assert.equal(new Set(r.map(x => x.i)).size, items.length - 1);
  for (const s of ["beetroot goatcheese", "tomato", "potato"]) assert.equal(new Set(rank(items, pairs, s.split(" ").map(at), true).filter(x => x.wild).map(x => items[x.i].kin)).size, 3, s);
});
test("every ingredient has an icon and a column, and icons carry no script or fixed colour", () => {
  for (const x of items) {
    assert.ok([0, 1, 2, 3].includes(cols[x.id]), x.id);
    assert.match(icons[x.id], /^<g[\s\S]*currentColor[\s\S]*<\/g>$/, x.id);
    assert.doesNotMatch(icons[x.id], /<script|\son\w+=|="#[0-9a-e]/i, x.id);
  }
});
