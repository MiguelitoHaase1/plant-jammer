// Plant Jammer, fast. Everything is worked out up front; a tap only adds numbers up.
export const DIMS = ["sweet", "sour", "salty", "bitter", "umami", "fat", "crunch"];
const WANT = [0.45, 1, 0.5, 0.25, 0.9, 0.8, 0.82];  // how much a dish misses each one
const TOO_MUCH = [0.7, 0.8, 1, 0.8, 0.8, 0.6, 0.15]; // how much it hurts to pile it on
const LABEL = ["adds sweetness", "adds acid", "adds salt", "adds a bitter edge", "adds umami", "adds richness", "brings crunch"];

// Pair scores 0..1, from the "loves" and "clashes" in data.mjs and more.mjs. Better data? Replace this one function.
export function pairScores(items) {
  const at = new Map(items.map((x, i) => [x.id, i])), n = items.length, m = new Float32Array(n * n).fill(0.38);
  const both = (a, b, v) => { m[a * n + b] = v; m[b * n + a] = v; };
  const need = (from, id) => { if (!at.has(id)) throw new Error(`${from} names unknown ingredient ${id}`); return at.get(id); };
  items.forEach((x, i) => items.forEach((y, j) => { if (i < j && x.kin === y.kin) both(i, j, 0.5); }));
  items.forEach((x, i) => x.loves.forEach(id => both(i, need(x.id, id), 0.9)));
  items.forEach((x, i) => x.loves.forEach(id => { if (items[at.get(id)].loves.includes(x.id)) both(i, at.get(id), 1); }));
  items.forEach((x, i) => x.clashes.forEach(id => both(i, need(x.id, id), 0.05))); // a clash. Stored as a 32-bit float it is a hair above 0.05, so ask "< 0.1", never "<= 0.05"
  return m;
}

// ok(i): may it be shown? plus(i): a lift from the filters. good(i): may it be a wild card? (the page asks: is there a dish that takes it and the picks?)
export function rank(items, pairs, stack, surprise = false, ok = () => true, plus = () => 0, good = () => true) {
  const n = items.length, have = new Float32Array(7), inStack = new Set(stack);
  for (const s of stack) for (let d = 0; d < 7; d++) have[d] = Math.max(have[d], items[s].taste[d]);
  const rows = [];
  for (let i = 0; i < n; i++) {
    if (inStack.has(i) || !ok(i)) continue;
    const taste = items[i].taste;
    let sum = 0, low = 1, best = -1, bestFit = 0;
    for (const s of stack) {
      const p = pairs[s * n + i]; sum += p; if (p < low) low = p;
      if (p > bestFit) { bestFit = p; best = s; }
    }
    const fit = stack.length ? 0.6 * (sum / stack.length) + 0.4 * low : 0.5; // one bad pair drags it down
    let gap = 0, over = 0, top = -1, topGain = 0;
    for (let d = 0; d < 7; d++) {
      const gain = Math.max(0, taste[d] - have[d]) / 5 * WANT[d];
      gap += gain; if (gain > topGain) { topGain = gain; top = d; }
      if (have[d] >= 4 && taste[d] >= 4) over += TOO_MUCH[d];
    }
    // A herb brings a smell the seven tastes can't show. Only the first one counts as new.
    const fresh = items[i].kin === "herb" && !stack.some(s => items[s].kin === "herb");
    if (fresh) gap += 0.7;
    // What it adds only counts as far as it fits.
    const score = stack.length ? fit + 0.32 * Math.min(gap, 1.2) * fit - 0.25 * over + plus(i) : items[i].start / 5 + 2 * plus(i);
    // The reason on the tile. After one tap everything on top loves that one thing, so say what it brings. With more picked, say which one
    // it loves.
    const loved = bestFit >= 0.85;
    const why = !stack.length ? "" : low < 0.1 ? "fights with " + items[stack.find(s => pairs[s * n + i] < 0.1)].name.toLowerCase()
      : loved && stack.length > 1 && topGain < 0.5 ? "loves " + items[best].name.toLowerCase() : topGain >= 0.3 ? LABEL[top] : fresh && low > 0.3 ? "adds a herb"
      : loved ? "loves " + items[best].name.toLowerCase() : "";
    rows.push({ i, score, fit, gap, why, wild: false, link: bestFit, top });
  }
  rows.sort((a, b) => b.score - a.score || a.i - b.i);
  if (!surprise || !stack.length) return rows;
  // One wild card per five rows. Surprising: not a match you'd think of, so outside the first rows and no hand-written love. Good: it is
  // family of something picked, or at least nothing picked fights it. Which three depends on what is picked, so they change.
  const mix = stack.reduce((a, s) => a + s * 7919, 17), odd = r => ((r.i * 2654435761 + mix) >>> 0) % 1000 / 1000;
  const by = (a, b) => b.gap + 0.6 * odd(b) - a.gap - 0.6 * odd(a) || a.i - b.i, late = rows.slice(10).filter(r => r.fit > 0.3 && r.link < 0.85 && good(r.i));
  const wild = [...late.filter(r => r.link >= 0.55).sort(by), ...late.filter(r => r.link < 0.55 && r.fit < 0.62).sort(by)] // without a link only to fill up
    .filter((r, k, l) => l.findIndex(x => x.top === r.top || items[x.i].kin === items[r.i].kin) === k).slice(0, 3); // three that bring different things
  const calm = rows.filter(r => !wild.includes(r));
  wild.forEach((r, k) => calm.splice(4 + k * 5, 0, { ...r, wild: true }));
  return calm;
}
