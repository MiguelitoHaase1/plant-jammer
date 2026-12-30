// Reads like a cook would: prints what the app says for a wide set of real kitchens. Run: node audit.mjs [filter] | less
// node audit.mjs first   → the first screen after one tap, top 3 per column
// node audit.mjs data    → every ingredient on one line, for a sweep by eye
import { all } from "./all.mjs";
import { cols } from "./more.mjs";
import { pairScores, rank } from "./engine.mjs";
import * as C from "./cook.mjs";
const n = all.length, at = id => { const i = all.findIndex(x => x.id === id); if (i < 0) throw new Error("no " + id); return i; };
const pairs = pairScores(all), pair = (a, b) => pairs[all.indexOf(a) * n + all.indexOf(b)];
export const KITCHENS = `
weeknight: tomato onion garlic | potato leek butter | mushroom cream thyme garlic | broccoli garlic chili lemon | tofu soy ginger broccoli rice | chickpea tomato onion cumin spinach | lentil carrot onion thyme | zucchini tomato garlic basil parmesan | cauliflower potato curry onion | egg potato onion | sweetpotato blackbean lime chili avocado | aubergine tomato garlic ricotta basil | pumpkin sage butter parmesan | spinach feta egg | rice egg soy spring_onion peas
fridge: carrot cabbage apple mustard | cucumber tomato feta red_onion oregano | kale lemon parmesan almond | beetroot goatcheese walnut | potato egg mustard dill radish | bread tomato basil oliveoil | mushroom egg bread butter | leek peas mint ricotta | red_bell_pepper zucchini aubergine tomato onion garlic | green_beans tomato garlic almond | corn avocado lime coriander tomato | kidney_beans tomato onion chili cumin rice | white_beans kale garlic lemon | brussels_sprouts hazelnut lemon | cabbage soy ginger sesame carrot
cuisine: asian/ tofu miso aubergine sesame ginger | asian/ bok_choy shiitake_mushrooms soy garlic rice | indian/ lentil turmeric ginger garlic tomato coconut | indian/ okra tomato onion cumin | mexican/ pinto_beans corn tomato lime coriander red_onion | middleeast/ aubergine tahini pomegranate mint yoghurt | middleeast/ chickpea couscous apricot almond cinnamon | nordic/ beetroot horseradish creme_fraiche dill rye_bread | nordic/ potato leek dill butter cream | mediterranean/ artichoke lemon parmesan oliveoil arugula | mediterranean/ polenta mushroom thyme parmesan
sweet: strawberry cream vanilla | banana oats honey yoghurt | apple cinnamon oats butter | chocolate hazelnut cream | peach raspberry vanilla | rhubarb strawberry yoghurt honey | pear chocolate almond | mango lime coconut mint | fig goatcheese honey walnut | banana chocolate peanut | blueberries yoghurt oats maple_syrup | orange chocolate | cherry pistachio ricotta honey
breakfast: egg bread avocado | egg tomato spinach feta | oats banana cinnamon walnut | yoghurt honey walnut fig | egg mushroom chives butter | avocado bread lime chili | bread ricotta honey fig
odd: watermelon feta mint | strawberry balsamic basil | tomato strawberry basil | pear parmesan | miso butter corn | banana curry | chocolate chili orange | rice | lemon basil oliveoil | honey vanilla butter | garlic chili oliveoil | cucumber yoghurt dill garlic | avocado grapefruit fennel | rice blackbean | quinoa kale avocado lemon egg | tempeh peanut lime chili coconut | kidney_beans | potato | rhubarb | egg | green_beans | hummus carrot cucumber bread | edamame nori rice soy avocado cucumber | mung_beans ginger turmeric | farro mushroom parsley | barley carrot leek thyme | butter_beans tomato oregano feta | parsnips honey thyme | radicchio pear blue_cheese walnut | tomato mango | strawberry garlic anchovy | spinach strawberry | apple pear banana | cumin paprika turmeric | soy miso fish_sauce
big: tomato onion garlic potato carrot egg butter oliveoil rice chickpea lemon soy honey yoghurt parmesan feta basil cumin chili mustard apple banana spinach walnut chocolate oats | tofu soy ginger broccoli rice carrot cabbage sesame lime coriander chili peanut garlic spring_onion mushroom | tomato mozzarella basil oliveoil garlic parmesan aubergine zucchini red_bell_pepper onion capers black_olives bread arugula lemon | potato carrot beetroot parsnips onion garlic thyme rosemary oliveoil butter honey mustard feta walnut lemon dill | strawberry raspberry blueberries banana apple yoghurt cream honey vanilla oats almond chocolate mint lemon | kidney_beans blackbean chickpea lentil white_beans rice quinoa couscous tomato onion | dish:pasta/ tomato onion garlic potato carrot egg butter oliveoil rice chickpea lemon soy honey yoghurt | dish:soup/ kidney_beans carrot onion tomato potato kale | dish:salad/ potato green_beans egg mustard red_onion | dish:eggs/ mushroom spinach parmesan | dish:tacos/ cauliflower lime chili red_cabbage avocado | dish:pizza/ potato rosemary mozzarella | dish:sweet/ carrot walnut cinnamon cream_cheese | dish:stirfry/ green_beans garlic chili soy | dish:tray/ aubergine tomato chickpea cumin yoghurt | dish:bowl/ sweetpotato kale tahini chickpea lemon | dish:curry/ pumpkin coconut ginger spinach lime
`.trim().split("\n").flatMap(l => { const [group, rest] = l.split(": "); return rest.split(" | ").map(k => {
  const m = k.match(/^(?:(dish:)?(\w+)\/ )?(.*)$/), ids = m[3].split(" ");
  return { group, cuisine: m[2] && !m[1] ? m[2] : "", dish: m[1] ? m[2] : "", ids };
}); });
// The same steps the page takes: advice first, then the taste, what to add and the dishes for what is kept.
export function run({ ids, cuisine = "", dish = "" }) {
  const items = ids.map(i => all[at(i)]), o = { cuisine, dish }, adv = items.length ? C.advise(items, pair, o) : null;
  const basis = adv ? adv.keep : items, aim = dish || (adv ? adv.dish : "");
  const f = C.flavour(basis), slots = basis.length > 1 ? C.complete(basis, all, pair, { cuisine, dish: aim }) : [];
  const also = basis.length > 1 ? C.extras(basis, slots, all, pair, { cuisine, dish: aim }) : [];
  const list = basis.length > 1 ? C.suggest(basis, { cuisine, dish: aim }) : [];
  const more = slots.length ? [...basis, ...slots.map(s => s.options[0])] : null;
  return { items, adv, basis, f, slots, also, list, after: more && { adv: C.advise(more, pair, o), list: C.suggest(more, { cuisine, dish: aim }), f: C.flavour(more), slots: C.complete(more, all, pair, { cuisine, dish: aim }) } };
}
const show = k => {
  const r = run(k), L = [];
  L.push(`\n━━ [${k.group}${k.cuisine ? " " + k.cuisine : ""}${k.dish ? " dish=" + k.dish : ""}] ${k.ids.join(" ")}`);
  if (r.adv) L.push(`  DROP for ${r.adv.dish}: ${r.adv.drop.map(d => `${d.x.id} (${d.why})`).join("; ")}  → keeps ${r.adv.keep.map(x => x.id).join(" ")}`);
  L.push(`  WHEEL ${C.WHEEL.map((w, d) => w.slice(0, 3) + r.f.have[d]).join(" ")} · "${r.f.text}"` + (r.f.why ? ` · why: "${r.f.why}"` : ""));
  for (const s of r.slots) L.push(`  ADD something ${s.name}: ${s.options.map(x => x.id).join(", ")}`);
  if (r.also.length) L.push(`  ALSO ${r.also.map(x => x.id).join(", ")}`);
  if (r.after) L.push(`    after adding: top=${r.after.list[0].title}${r.after.adv ? " · THEN DROP " + r.after.adv.drop.map(d => d.x.id) : ""}${r.after.list[0].skip.length ? " · SKIPS " + r.after.list[0].skip : ""}${r.after.slots.length ? " · STILL ASKS " + r.after.slots.map(s => s.name) : ""}`);
  r.list.forEach((s, j) => {
    L.push(`  ${j + 1}. ${s.title} · ${s.time}${s.extra ? " · needs " + s.extra : ""}${s.near ? ` · ${s.near.miss ? "close to " + s.near.name + ", add " + s.near.miss : "is " + s.near.name}` : ""}${s.skip.length ? " · skips " + s.skip.join(", ") : ""}${s.why ? ` · "${s.why}"` : ""}`);
    if (j === 0 || process.argv.includes("full")) for (const [nm, t] of s.steps) L.push(`       ${nm}: ${t}`);
  });
  return L.join("\n");
};
const first = () => {
  const taps = "tomato potato carrot onion mushroom egg aubergine cauliflower broccoli spinach avocado chickpea lentil tofu rice sweetpotato pumpkin beetroot cabbage kale zucchini red_bell_pepper leek peas corn cucumber asparagus blackbean feta mozzarella strawberry banana apple lemon garlic bread chocolate quinoa kidney_beans green_beans".split(" ");
  const sets = [...taps.map(t => [t]), ..."tomato+mozzarella potato+leek tofu+soy chickpea+tomato egg+spinach strawberry+cream avocado+lime mushroom+garlic beetroot+goatcheese rice+egg".split(" ").map(s => s.split("+"))];
  for (const s of sets) {
    const r = rank(all, pairs, s.map(at), true, () => true, () => 0, i => C.cooksWith(all[i].id, s)), by = [0, 1, 2, 3].map(c => r.filter(x => cols[all[x.i].id] === c).slice(0, 3));
    console.log(`\n${s.join(" + ")}`); by.forEach((l, c) => console.log(`  ${["bulk  ", "splash", "boost ", "top   "][c]} ${l.map(x => `${all[x.i].id}${x.wild ? "*" : ""} (${x.why || "-"})`).join(" · ")}`));
    console.log("  wild  ", r.filter(x => x.wild).map(x => all[x.i].id).join(", "));
  }
};
const data = () => { for (const x of all) console.log(x.id.padEnd(22), x.taste.join(""), "col" + cols[x.id], C.part[x.id].padEnd(7), x.kin.padEnd(9), Object.keys(C.CUISINES).filter(c => C.CUISINES[c].ids.includes(x.id)).map(c => c.slice(0, 3)).join(",").padEnd(16), "♥", x.loves.join(" "), x.clashes.length ? "✗ " + x.clashes.join(" ") : "", "·", x.meta); };
if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv[2];
  if (a === "first") first(); else if (a === "data") data();
  else { const ks = KITCHENS.filter(k => !a || a === "full" || k.group === a); console.log(ks.map(show).join("\n")); console.log(`\n${ks.length} kitchens.`); }
}
