import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { all } from "./all.mjs";
import { pairScores, rank } from "./engine.mjs";
import { PARTS, part, CUISINES, DISHES, CLASSICS, fitsCuisine, fitsDish, lift, flavour, suggest, advise, complete, extras, joins, WHEEL, feeds, tasteOf, tasteIn, byReason, named, word, cooksWith } from "./cook.mjs";
import { KITCHENS, run } from "./audit.mjs";
const ids = new Set(all.map(x => x.id)), pick = s => s.split(" ").map(id => all.find(x => x.id === id) ?? assert.fail(id));
const pairs = pairScores(all), num = new Map(all.map((x, i) => [x, i])), pair = (a, b) => pairs[num.get(a) * all.length + num.get(b)];
const text = s => s.steps.map(x => x[1]).join(" "), step = (s, name) => s.steps.find(x => x[0] === name)[1], top = (s, o) => suggest(pick(s), o)[0];
const rnd = seed => n => (seed = (seed * 16807) % 2147483647) % n;
// Kitchens a person might really have: one first tap, then things that go with it.
const kitchens = (seed, count, most = 7) => { const r = rnd(seed), out = []; while (out.length < count) { const first = all[r(all.length)], near = all.filter(x => x !== first && pair(x, first) >= 0.58); if (near.length < 6) continue; const p = [...new Set([first, ...Array.from({ length: 2 + r(most - 2) }, () => near[r(near.length)])])]; if (p.length >= 3) out.push(p); } return out; };

test("every ingredient has exactly one part, and every name in the lists exists", () => {
  const listed = Object.values(PARTS).flat();
  assert.equal(new Set(listed).size, listed.length);
  assert.deepEqual([...ids].filter(i => !part[i]), []);
  const used = [...listed, ...Object.values(CUISINES).flatMap(c => c.ids), ...Object.values(DISHES).flatMap(d => [...d.stars, ...(d.no ?? []), ...(d.fruit ?? []), ...(d.only ?? []), ...(d.dark ?? [])]), ...CLASSICS.flatMap(c => [...c.need.flat(), ...c.also.filter(Boolean)])];
  assert.deepEqual([...new Set(used)].filter(i => !ids.has(i)), []);
});
test("no dish leaves out its own stars, and each classic fits its dish", () => {
  for (const [k, d] of Object.entries(DISHES)) assert.deepEqual(d.stars.filter(i => !fitsDish(i, k)), [], k);
  for (const c of CLASSICS) assert.deepEqual(c.need.flat().filter(i => !fitsDish(i, c.dish)), [], c.name);
});
test("every classic is found by name when exactly its ingredients are picked", () => {
  for (const c of CLASSICS) {
    const s = suggest(c.need.map(g => all.find(x => x.id === g[0])), { dish: c.dish })[0];
    assert.equal(s.name, c.name, c.name + " → " + s.title); assert.ok(s.near.own && !s.near.miss); assert.equal(s.real, true, c.name); assert.equal(s.skip.length, 0);
  }
});
test("every filter pair leaves something in at least three columns' worth, and hides what doesn't belong", () => {
  for (const c of ["", ...Object.keys(CUISINES)]) for (const d of ["", ...Object.keys(DISHES)]) {
    const n = all.filter(x => fitsCuisine(x.id, c) && fitsDish(x.id, d)).length;
    assert.ok(n >= 25, `${c}/${d}: ${n}`);
  }
  assert.ok(!fitsCuisine("miso", "mediterranean") && !fitsCuisine("parmesan", "asian") && fitsCuisine("tomato", "nordic"));
  assert.ok(!fitsDish("chocolate", "salad") && !fitsDish("anchovy", "sweet"));
});
test("filters don't hide what belongs: chili in Italy, kidney beans in India, chocolate and berries everywhere", () => {
  for (const [id, c] of [["chili", "mediterranean"], ["mint", "mediterranean"], ["pear", "mediterranean"], ["kidney_beans", "indian"], ["dill", "middleeast"], ["bread", "middleeast"], ["cream", "indian"], ["curry", "asian"], ["cinnamon", "nordic"]]) assert.ok(fitsCuisine(id, c), `${id} in ${c}`);
  for (const c of Object.keys(CUISINES)) for (const id of ["chocolate", "raspberry", "blueberries", "cream", "bread"]) assert.ok(fitsCuisine(id, c), `${id} in ${c}`);
});
test("a filter lifts what is typical and never shows what is hidden", () => {
  const at = id => all.findIndex(x => x.id === id), r = rank(all, pairs, [at("aubergine")], true, i => fitsCuisine(all[i].id, "asian"), i => lift(all[i].id, "asian", ""));
  const names = r.map(x => all[x.i].id);
  assert.ok(names.slice(0, 6).includes("miso"), names.slice(0, 6).join()); assert.ok(!names.includes("parmesan"));
});

// ---- The golden set: real kitchens, and the dish a cook would expect. [picks, dish, title, options]
const GOLDEN = [
  ["tomato mozzarella basil", "salad", "Caprese"], ["cucumber tomato feta red_onion oregano", "salad", "Greek salad"], ["beetroot goatcheese walnut", "salad", "Beetroot and goat cheese salad"],
  ["potato egg mustard dill radish", "salad", "Potato salad"], ["watermelon feta mint", "salad", "Watermelon and feta salad"], ["bread tomato basil oliveoil", "salad", "Panzanella"],
  ["radicchio pear blue_cheese walnut", "salad", "Salad with radicchio, pear and blue cheese"], ["carrot cabbage apple mustard", "salad", "Salad with apple, carrots and pointed cabbage"],
  ["tomato onion garlic", "pasta", "Pasta with tomatoes and garlic"], ["aubergine tomato garlic ricotta basil", "pasta", "Pasta alla norma"], ["garlic chili oliveoil", "pasta", "Aglio e olio"],
  ["mushroom cream thyme garlic", "pasta", "Creamy mushroom pasta"], ["zucchini tomato garlic basil parmesan", "pasta", "Pasta al pomodoro with zucchini"], ["pumpkin sage butter parmesan", "pasta", "Pasta with pumpkin, parmesan and sage"],
  ["tofu soy ginger broccoli rice", "stirfry", "Stir-fry with tofu and broccoli"], ["rice egg soy spring_onion peas", "stirfry", "Fried rice"], ["cabbage soy ginger sesame carrot", "stirfry", "Stir-fry with carrots, pointed cabbage and sesame seeds"],
  ["chickpea tomato onion cumin spinach", "curry", "Chana masala with spinach"], ["cauliflower potato curry onion", "curry", "Aloo gobi"], ["lentil turmeric ginger garlic tomato coconut", "curry", "Dal with tomatoes"],
  ["kidney_beans tomato onion chili cumin rice", "curry", "Chili sin carne"], ["pumpkin coconut ginger spinach lime", "curry", "Coconut curry with pumpkin and spinach"],
  ["potato leek butter", "soup", "Leek and potato soup"], ["lentil carrot onion thyme", "soup", "Lentil soup"], ["leek peas mint ricotta", "soup", "Pea and mint soup"], ["kidney_beans carrot onion tomato potato kale", "soup", "Minestrone"],
  ["carrot honey thyme potato", "tray", "Honey roast carrots with potatoes"], ["red_bell_pepper zucchini aubergine tomato onion garlic", "tray", "Ratatouille"], ["brussels_sprouts hazelnut lemon", "tray", "Tray roast with brussels sprouts, hazelnuts and lemon"],
  ["aubergine tahini pomegranate mint yoghurt", "tray", "Tray roast with aubergine, pomegranate and tahini"],
  ["sweetpotato blackbean lime chili avocado", "tacos", "Black bean tacos with sweet potatoes"], ["pinto_beans corn tomato lime coriander red_onion", "tacos", "Tacos with pinto beans, corn and tomatoes"],
  ["fig goatcheese honey walnut", "pizza", "Fig and goat cheese flatbread"], ["tomato mozzarella basil", "pizza", "Margherita", { dish: "pizza" }],
  ["edamame nori rice soy avocado cucumber", "bowl", "Poke-style bowl"], ["quinoa kale avocado lemon egg", "bowl", "Grain bowl with eggs, kale and avocado"], ["polenta mushroom thyme parmesan", "bowl", "Polenta with mushrooms"],
  ["chickpea couscous apricot almond cinnamon", "bowl", "Grain bowl with chickpeas, couscous and apricots"],
  ["egg potato onion", "eggs", "Spanish tortilla"], ["spinach feta egg", "eggs", "Spinach and feta frittata"], ["egg tomato cumin", "eggs", "Shakshuka"], ["egg mushroom chives butter", "eggs", "Mushroom omelette"],
  ["egg bread avocado", "toast", "Avocado toast"], ["avocado bread lime chili", "toast", "Avocado toast"], ["bread ricotta honey fig", "toast", "Toast with figs, ricotta and honey"], ["hummus carrot cucumber bread", "toast", "Toast with cucumber, carrots and hummus"],
  ["strawberry cream vanilla", "sweet", "Strawberries and cream"], ["apple cinnamon oats butter", "sweet", "Quick apple crumble"], ["chocolate hazelnut cream", "sweet", "Chocolate cream with hazelnuts"], ["rhubarb strawberry yoghurt honey", "sweet", "Rhubarb compote"],
  ["yoghurt honey walnut fig", "sweet", "Honey and nut yoghurt with figs"], ["mango lime coconut mint", "sweet", "Dessert with mango, coconut milk and mint"], ["chocolate chili orange", "sweet", "Dessert with orange, chili and dark chocolate"],
  ["strawberry balsamic basil", "sweet", "Strawberries with balsamic"], ["banana oats honey yoghurt", "sweet", "Dessert with banana, yoghurt and oats"],
];
test("golden kitchens: the dish and the title a cook would expect", () => {
  for (const [s, dish, title, o] of GOLDEN) { const r = top(s, o); assert.equal(r.id + ": " + r.title, dish + ": " + title, s); assert.equal(r.real, true, s); assert.equal(r.skip.length, 0, s); }
});
test("the audit kitchens are all there, and none of them breaks", () => {
  assert.ok(KITCHENS.length >= 60, String(KITCHENS.length));
  for (const k of KITCHENS) { const r = run(k); for (const s of r.list) assert.doesNotMatch(text(s) + s.title, /undefined|null|NaN|  |\.\.|the the|\[object/, k.ids.join(" ")); }
});

// ---- The words
const BAD = /undefined|false|null|NaN|  |\.\.|with \.|and \.|, \.|the the|\[object| ,|the and|^ | $|:\.|\.,/;
test("every picked ingredient gets its own place in the steps, whatever the mix and whatever the dish", () => {
  const r = rnd(7);
  for (let k = 0; k < 500; k++) {
    const p = [...new Set(Array.from({ length: 2 + r(8) }, () => all[r(all.length)]))];
    for (const d of Object.keys(DISHES)) {
      const s = suggest(p, { dish: d })[0], t = text(s);
      for (const x of p) assert.ok(s.skip.includes(word(x)) || named(t, [x]).length, `${d}: ${x.name} is lost. ${t}`);
      assert.doesNotMatch(t, /Add the [^.]* too\./, d + ": the fallback line was needed. " + t);   // each dish is written to place everything itself
      for (const [nm, st] of s.steps) assert.ok(st.length > 3 && !BAD.test(st), `${d} ${nm}: "${st}"`);
      assert.doesNotMatch(s.title, BAD); assert.match(s.time, /^\d+ min$/);
      assert.deepEqual(s.steps.map(x => x[0]), ["Prep", "Heat", "Balance", "Finish"]);
    }
  }
});
test("steps read like a recipe: 'the eggs', 'the spring onions', juice from a lemon", () => {
  assert.match(text(top("egg potato onion")), /Whisk the eggs/); assert.doesNotMatch(text(top("egg potato onion")), /\begg\b(?!s)/);
  assert.match(step(top("rice egg soy spring_onion peas"), "Finish"), /the spring onions/);
  assert.match(step(top("broccoli garlic chili lemon"), "Balance"), /stir in the lemon juice/);
  assert.match(step(top("brussels_sprouts hazelnut lemon"), "Balance"), /Squeeze the lemon over/);
  assert.match(step(top("carrot honey thyme potato"), "Balance"), /Drizzle the honey over/);
  assert.match(step(top("aubergine tahini pomegranate mint yoghurt"), "Balance"), /Stir the tahini and yoghurt into a sauce/);
  assert.match(step(top("cucumber yoghurt dill garlic"), "Balance"), /Whisk 3 spoons of oil, 1 spoon of lemon juice or vinegar, the yoghurt and the garlic into a dressing/);
});
test("a step shows the icons of the ingredients it names, in reading order, each once", () => {
  const its = pick("oliveoil egg tomato garlic rice lemon"), got = t => named(t, its).map(x => x.id);
  assert.deepEqual(got("Chop garlic. Fry tomato in olive oil."), ["garlic", "tomato", "oliveoil"]);
  assert.deepEqual(got("Boil the eggs for 8 minutes. Add the tomatoes and the lemon juice."), ["egg", "tomato", "lemon"]);
  assert.deepEqual(got("Get the pan very hot with a neutral oil. A price to pay for licorice."), []);
  assert.deepEqual(got("Add rice, then more rice."), ["rice"]);
  for (const s of suggest(pick("tomato onion garlic potato rice chickpea yoghurt cumin spinach"))) { // nothing that is used goes unseen
    const seen = new Set(s.steps.flatMap(([, t]) => named(t, s.inn)));
    assert.deepEqual(s.inn.filter(x => !seen.has(x)).map(x => x.id), [], s.id);
  }
});
test("the title leads with what you'd name at the table: no oil, no onion, the classic by its name", () => {
  for (const p of kitchens(3, 300)) for (const s of suggest(p)) {
    if (s.near?.own) { assert.ok(s.title.startsWith(s.near.name), s.title); continue; }
    const lead = s.lead.map(x => x.id), solids = s.inn.filter(x => ["protein", "pulse", "hard", "soft", "raw", "fruit"].includes(part[x.id]));
    assert.ok(lead.length <= 3 && s.title.startsWith(DISHES[s.id].name + " with "), s.title);
    if (solids.length >= 2) assert.ok(lead.every(i => !["fat", "spice", "sauce"].includes(part[i]) && i !== "onion"), s.title);
  }
  assert.equal(top("potato leek butter", { dish: "eggs" }).title, "Omelette or frittata with potatoes, leek and butter"); // butter only when little else is there
  assert.equal(top("tomato onion garlic oliveoil").title, "Pasta with tomatoes and garlic");
});

// ---- Food safety. Nothing in the text may be unsafe when followed to the letter.
const BEANS = "kidney_beans white_beans cannellini_beans butter_beans pinto_beans blackbean black_eyed_peas".split(" ");
test("dried beans: every dish says they must soak and boil hard before they go in", () => {
  for (const b of BEANS) for (const d of Object.keys(DISHES)) { if (!fitsDish(b, d)) continue;
    const s = top(b + " tomato onion garlic", { dish: d });
    assert.match(step(s, "Prep"), new RegExp(`Drain and rinse the ${word(pick(b)[0])} from a can\\. Dried beans aren't safe to eat until they've soaked overnight, boiled hard for 10 minutes and then simmered soft\\.`), b + " in " + d);
  }
  assert.match(step(top("chickpea tomato cumin"), "Prep"), /Dried ones need a night's soak and an hour's boil first/);
  assert.match(step(top("lentil carrot onion thyme"), "Heat"), /Simmer until the lentils are soft, 25 to 30 minutes/);
  assert.match(step(top("lentil feta tomato", { dish: "salad" }), "Prep"), /Boil the lentils until soft, 20 to 25 minutes/);
});
test("nothing that must be cooked is served raw", () => {
  for (const id of ["potato", "red_potato", "sweetpotato", "pumpkin", "butternut_squash", "parsnips"]) assert.match(step(top(id + " lemon feta", { dish: "salad" }), "Heat"), new RegExp(`Boil the ${word(pick(id)[0])} in salted water until tender`), id);
  for (const id of ["aubergine", "mushroom", "shiitake_mushrooms", "cremini_mushrooms", "portobello_mushroom", "artichoke"]) assert.match(step(top(id + " lemon feta", { dish: "salad" }), "Heat"), new RegExp(`Fry the ${word(pick(id)[0])} in a little oil until soft and golden`), id);
  for (const id of ["green_beans", "asparagus", "okra", "bok_choy"]) assert.match(step(top(id + " lemon feta", { dish: "salad" }), "Heat"), new RegExp(`Boil the ${word(pick(id)[0])} in salted water for 3 to 4 minutes`), id);
  // In every dish that takes them, these go through a line that cooks them.
  const cooks = /\b(Boil|Fry|Simmer|Roast|Bake|Toss|Add|Lay|Start with|Warm)\b[^.]*/g;
  for (const id of ["potato", "aubergine", "green_beans", "mushroom", "pumpkin"]) for (const d of Object.keys(DISHES)) { if (!fitsDish(id, d)) continue;
    const s = top(id + " onion garlic oliveoil", { dish: d }), w = word(pick(id)[0]), heat = step(s, "Heat");
    assert.ok((heat.match(cooks) ?? []).some(l => l.includes(w)), `${id} in ${d}: ${heat}`);
  }
});
test("rhubarb is only a dessert, always cooked, and the leaves are named", () => {
  for (const d of Object.keys(DISHES)) assert.equal(fitsDish("rhubarb", d), d === "sweet", d);
  const s = top("rhubarb strawberry yoghurt honey");
  assert.match(step(s, "Prep"), /Throw away any leaves: they're poisonous/); assert.match(step(s, "Heat"), /Simmer the rhubarb with the honey .* until soft, 8 to 10 minutes\. It has to be cooked/);
  assert.doesNotMatch(text(top("rhubarb cream")), /raw/);
});
test("eggs are always cooked through, and never go into a dessert", () => {
  assert.equal(fitsDish("egg", "sweet"), false);
  for (const d of Object.keys(DISHES)) { if (!fitsDish("egg", d)) continue;
    const t = text(top("egg tomato spinach onion", { dish: d }));
    assert.match(t, /Boil the eggs for 8 minutes|Whisk the eggs with salt and pour them over[^]*until just set|crack in the eggs[^]*until the whites are set|Fry the eggs|scramble the eggs|Crack the eggs on top for the last 5 minutes/, d + ": " + t);
  }
});
test("rice: the fried rice tip says to keep yesterday's rice cold", () => assert.match(top("rice egg soy spring_onion peas").tip, /kept cold in the fridge/));

// ---- Real cooking
test("garlic doesn't burn: last in a stir-fry, late on a tray, gently in a pasta", () => {
  assert.match(step(top("broccoli tofu garlic soy", { dish: "stirfry" }), "Heat"), /Add the garlic for the last minute/);
  assert.match(step(top("potato carrot garlic rosemary", { dish: "tray" }), "Heat"), /Stir in the garlic for the last 5 to 10 minutes/);
  assert.match(step(top("garlic chili oliveoil"), "Heat"), /Warm the garlic and chili slowly in the olive oil until golden, not brown/);
  assert.match(step(top("tomato onion garlic"), "Heat"), /Fry the onion gently in oil until soft, then add the garlic for a minute/);
});
test("delicate things come at the right moment", () => {
  assert.match(step(top("chickpea tomato onion cumin spinach"), "Heat"), /Add the spinach for the last 3 minutes/);            // not simmered for 20
  assert.match(step(top("potato leek peas", { dish: "soup" }), "Heat"), /Add the peas for the last 3 minutes/);
  assert.match(step(top("tofu miso spring_onion", { dish: "soup" }), "Balance"), /Off the heat, stir in the miso/);             // miso doesn't boil
  assert.match(step(top("chickpea tomato cumin yoghurt onion", { dish: "curry" }), "Balance"), /Off the heat, stir in the yoghurt/);
  assert.match(step(top("sweetpotato blackbean lime chili avocado"), "Finish"), /Top with the avocado/);
  assert.match(step(top("tomato garlic basil"), "Finish"), /Top with the basil/);
  assert.match(step(top("beetroot goatcheese walnut"), "Prep"), /Toast the walnuts in a dry pan/);
  assert.match(step(top("tofu soy ginger broccoli"), "Heat"), /Fry the tofu until crisp, then set it aside\..*Return the tofu to the pan/);
  assert.match(step(top("miso butter corn", { dish: "stirfry" }), "Heat"), /a neutral oil/); assert.match(step(top("miso butter corn", { dish: "stirfry" }), "Balance"), /Stir in the butter/); // butter burns in a very hot pan
});
test("small things done the way a cook does them: bread, pastes, cream in eggs, garlic on toast", () => {
  const pan = top("bread tomato basil oliveoil");
  assert.match(step(pan, "Finish"), /Let it sit for 10 minutes, so the bread drinks the dressing/);                               // panzanella is not served "while it's crisp"
  const rye = top("beetroot horseradish creme_fraiche dill rye_bread", { dish: "salad" });
  assert.doesNotMatch(step(rye, "Balance"), /rye bread/); assert.match(step(rye, "Finish"), /Serve with the rye bread/);          // rye bread isn't tossed in dressing
  assert.doesNotMatch(step(top("carrot cabbage apple mustard"), "Heat"), /roast/);                                                // a slaw is a slaw
  assert.match(step(top("beetroot goatcheese walnut"), "Heat"), /With more time, roast the beetroot instead/);
  assert.match(step(top("aubergine miso tofu ginger sesame", { dish: "tray" }), "Balance"), /Loosen the miso with a little water and spoon it over/); // miso doesn't drizzle
  assert.match(step(top("potato leek cream butter dill", { dish: "eggs" }), "Heat"), /Whisk the eggs with the cream and salt/);
  assert.match(step(top("tomato onion garlic", { dish: "toast" }), "Heat"), /Rub the hot toast with the cut side of the garlic/);
  assert.equal(top("leek peas mint ricotta").time, "20 min");                                                                     // peas need 3 minutes, not 30
});
test("firm vegetables go in before soft ones", () => {
  assert.match(step(top("carrot cabbage soy ginger"), "Heat"), /Fry the carrots for 3 minutes, then add the pointed cabbage/);
  assert.match(step(top("potato zucchini tomato rosemary", { dish: "tray" }), "Heat"), /Start with the potatoes alone for 15 minutes\. Then add the zucchini and tomatoes/);
  assert.match(step(top("egg potato onion mushroom"), "Heat"), /Fry the onion and potatoes .* until soft, 12 to 15 minutes\. Add the mushrooms/);
});
test("the pasta sauce starts first, and fried rice gets its rice, eggs and peas in that order", () => {
  const h = step(top("aubergine tomato garlic ricotta basil"), "Heat"); assert.ok(h.indexOf("Add the aubergine") < h.indexOf("boil the pasta"), h);
  assert.match(step(top("rice egg soy spring_onion peas"), "Heat"), /Fry the rice until hot through\. Push everything to one side and scramble the eggs in the gap\. Add the peas for the last minute\./);
});
test("rice is served with a curry, not stirred in; in fried rice it is fried", () => {
  const s = top("tomato onion garlic potato rice chickpea yoghurt cumin spinach", { dish: "curry" });
  assert.doesNotMatch(step(s, "Heat"), /rice/); assert.match(step(s, "Finish"), /Serve with the rice/); assert.match(s.title, /chickpeas/); assert.equal(s.extra, "");
  assert.match(step(top("rice egg soy spring_onion"), "Heat"), /rice/);
});
test("the time fits what is in it", () => {
  const min = (s, o) => parseInt(top(s, o).time);
  assert.ok(min("beetroot onion dill", { dish: "soup" }) >= 45); assert.ok(min("barley carrot leek thyme") >= 45); assert.ok(min("potato carrot rosemary", { dish: "tray" }) >= 50);
  assert.ok(min("egg potato onion") >= 30); assert.equal(min("spinach feta egg"), 15); assert.ok(min("lentil carrot onion thyme") >= 35); assert.ok(min("rhubarb cream") >= 20);
  assert.ok(min("butternut_squash sage butter", { dish: "pasta" }) >= 30); assert.ok(min("brown_rice tofu soy broccoli", { dish: "bowl" }) >= 45);
});
test("salt: the last line of Balance knows what is salty already", () => {
  assert.match(step(top("cucumber tomato feta red_onion oregano"), "Balance"), /Taste before you salt: the feta is salty already\./);
  assert.match(step(top("tofu soy ginger broccoli"), "Balance"), /the soy sauce is salty already/);
  assert.match(step(top("tomato onion garlic"), "Balance"), /Taste, and salt it well: nothing here is salty yet\./);
  assert.match(step(top("potato leek butter"), "Balance"), /stock is salty already/);
  assert.match(step(top("strawberry cream vanilla"), "Balance"), /A small pinch of salt makes it taste sweeter/);
});
test("sour: the hint is only there when nothing sour is", () => {
  assert.match(step(top("potato leek butter"), "Balance"), /A few drops of lemon or vinegar wake it up/);
  assert.doesNotMatch(step(top("potato leek butter lemon"), "Balance"), /wake it up/);
  assert.doesNotMatch(step(top("chickpea tomato onion cumin spinach"), "Balance"), /lemon or lime/); // tomato is sour enough
});

// ---- A dish has to be a dish
test("a dish that isn't one is not offered, and says so when it is all there is", () => {
  for (const [s, never] of [["strawberry cream vanilla", ["pasta", "salad", "curry", "soup", "tray", "stirfry"]], ["banana oats honey yoghurt", ["curry", "salad"]], ["mango lime coconut mint", ["curry", "tacos"]], ["chocolate hazelnut cream", ["pasta", "soup"]],
    ["tomato onion garlic", ["curry"]], ["watermelon feta mint", ["tray", "tacos"]], ["orange chocolate", ["salad", "stirfry"]], ["corn avocado lime coriander tomato", ["curry"]], ["pear chocolate almond", ["pizza", "salad"]]])
    assert.deepEqual(suggest(pick(s)).map(x => x.id).filter(d => never.includes(d)), [], s);
  for (const s of ["cumin paprika turmeric", "soy miso fish_sauce", "lemon basil oliveoil", "honey vanilla butter", "banana curry"]) assert.equal(top(s).real, false, s);
  assert.equal(suggest(pick("cumin paprika turmeric")).length, 1);
});
test("you also need: right, and never something that is picked", () => {
  assert.equal(top("mushroom spinach parmesan", { dish: "eggs" }).extra, "eggs"); assert.equal(top("spinach feta egg").extra, "");
  assert.equal(top("tofu soy ginger broccoli").extra, "rice or noodles"); assert.equal(top("tofu soy ginger broccoli rice").extra, "");
  assert.equal(top("avocado lime chili", { dish: "toast" }).extra, "good bread"); assert.equal(top("avocado bread lime chili").extra, "");
  assert.equal(top("chickpea tomato cumin").extra, "rice or bread"); assert.equal(top("potato carrot cumin", { dish: "curry" }).extra, "rice or bread"); assert.match(step(top("potato carrot garlic", { dish: "curry" }), "Heat"), /Add the garlic and a spoon of curry powder or paste/);
  assert.equal(top("potato carrot", { dish: "curry" }).extra, "curry powder or paste, and rice or bread"); assert.match(step(top("potato carrot", { dish: "curry" }), "Heat"), /Add a spoon of curry powder or paste/);
  assert.equal(top("sweetpotato kale tahini chickpea lemon", { dish: "bowl" }).extra, "a grain, like rice or quinoa"); assert.equal(top("potato leek butter").extra, "stock");
  for (const p of kitchens(9, 300)) for (const s of suggest(p)) for (const x of s.inn) assert.ok(!new RegExp(`\\b${x.name.toLowerCase()}\\b`).test(s.extra) || ["rice", "bread"].includes(x.id) && s.id === "curry" && x.id === "bread", `${s.title}: needs ${s.extra}, has ${x.name}`);
});
test("the other dishes are really other dishes: real, nothing left out, a different kind of meal, and not always two", () => {
  const FAMILY = { salad: "cold", bowl: "cold", tacos: "wrap", toast: "bread", pizza: "bread", pasta: "pasta", stirfry: "pan", curry: "pot", soup: "pot", tray: "oven", eggs: "eggs", sweet: "sweet" }, counts = [0, 0, 0, 0];
  for (const p of kitchens(13, 400)) {
    const l = suggest(p); counts[l.length]++;
    assert.ok(l.length >= 1 && l.length <= 3);
    assert.equal(new Set(l.map(s => FAMILY[s.id])).size, l.length, l.map(s => s.id).join());
    for (const s of l.slice(1)) { assert.equal(s.real, true, s.title); assert.equal(s.skip.length, 0, s.title); assert.ok(s.inn.length >= 2); }
  }
  assert.ok(counts[1] > 20 && counts[2] > 20 && counts[3] > 20, counts.join());
  assert.equal(suggest(pick("beetroot goatcheese walnut"), { dish: "pizza" })[0].id, "pizza"); // a chosen dish always comes first
});
test("a classic is named only when it's honestly it, and 'just add' really completes it", () => {
  assert.equal(top("mushroom cream garlic", { dish: "soup" }).near?.name, "Mushroom soup");           // not "close to tomato soup, add tomato"
  assert.equal(top("fig goatcheese honey walnut", { dish: "salad" }).near, null);                     // not "beetroot salad, add beetroot"
  assert.equal(top("kidney_beans tomato onion cumin rice").near?.name, "Chili sin carne");            // not "chana masala, add chickpeas"
  assert.equal(top("tomato onion garlic potato carrot chickpea cumin spinach cauliflower", { dish: "curry" }).near.own, false); // too much else in it: a take on it
  let n = 0;
  for (const p of [...kitchens(21, 400), ...KITCHENS.filter(k => k.ids.length > 1).map(k => pick(k.ids.join(" ")))]) for (const s of suggest(p)) {
    if (!s.near?.miss) continue; n++;
    const x = all.find(y => y.id === s.near.miss), more = [...p, x], after = suggest(more, { dish: s.id })[0];   // the page opens that dish after the tap
    assert.equal(after.near?.name, s.near.name, `${s.title} + ${x.id}`); assert.equal(after.near.miss, null); assert.ok(after.inn.includes(x));
    assert.ok(!advise(more, pair, { dish: s.id })?.drop.some(d => d.x === x), `${s.title}: ${x.id} is added, then dropped`);
  }
  assert.ok(n > 30, String(n));
});

// ---- The wheel
test("flavour names what is there and what is missing", () => {
  const f = flavour(pick("beetroot goatcheese honey"));
  assert.match(f.text, /Sweet/); assert.ok(f.missing.every(m => f.have[m.d] < 2));
  assert.equal(flavour(pick("lemon miso butter walnut honey soy")).missing.length, 0);
});
test("the wheel has no salty and no rich, and oil doesn't count as nutritious", () => {
  assert.deepEqual(WHEEL, ["sweet", "sour", "bitter", "umami", "crunchy", "nutritious"]);
  assert.equal(feeds("oliveoil"), 0); assert.ok(feeds("lentil") >= 4);
  assert.doesNotMatch(flavour(pick("soy butter feta oliveoil")).text, /salty|rich/i);
  assert.equal(flavour(pick("lemon basil oliveoil")).missing[0].name, "nutritious");
  assert.equal(flavour(pick("tomato lentil spinach")).text, "Sour and umami. Nutritious too."); assert.equal(flavour(pick("potato leek butter")).text, "Mild and quiet so far.");
});
test("the wheel tastes the dish, not the raw ingredients: a carrot in a soup isn't crunchy", () => {
  const p = pick("lentil carrot onion thyme");
  assert.ok(flavour(p, "salad").have[4] >= 3); assert.ok(flavour(p, "soup").have[4] < 2);
  assert.ok(flavour(p, "soup").missing.some(m => m.name === "crunchy")); assert.ok(!flavour(p, "curry").missing.some(m => m.name === "crunchy")); // a soup wants a topping, a curry doesn't miss it
  assert.ok(!flavour(pick("leek potato cream"), "soup").missing.some(m => m.name === "umami"));  // the stock brings it
  assert.ok(!flavour(pick("strawberry cream vanilla"), "sweet").missing.some(m => ["umami", "nutritious"].includes(m.name)));
  assert.ok(flavour(pick("kale lemon parmesan"), "salad").missing.some(m => m.name === "sweet")); assert.ok(!flavour(pick("broccoli garlic chili lemon"), "pasta").missing.some(m => m.name === "sweet"));
});
test("why it works: one true line about two things on the counter", () => {
  assert.equal(flavour(pick("watermelon feta mint")).why, "Sweet watermelon against salty feta: that contrast is the point.");
  assert.equal(flavour(pick("chili yoghurt chickpea")).why, "With the yoghurt, the heat of the chili stays friendly.");
  assert.equal(flavour(pick("kale apple walnut")).why, "The sweetness of the apple softens the bitter kale.");
  assert.equal(flavour(pick("butter lemon asparagus")).why, "The acid in the lemon cuts through the butter.");
  assert.equal(flavour(pick("mushroom parmesan thyme")).why, "Parmesan and mushrooms together: double umami.");
  assert.equal(flavour(pick("potato leek")).why, "");
  for (const p of kitchens(17, 300)) { const f = flavour(p); if (f.why) assert.ok(named(f.why, p).length === 2 && !BAD.test(f.why), f.why); }
});

// ---- What to drop
test("a good small mix gets no advice to drop anything", () => {
  for (const s of ["beetroot goatcheese walnut honey dill", "tomato mozzarella basil oliveoil", "leek potato cream thyme", "tofu soy ginger broccoli sesame", "red_bell_pepper zucchini aubergine tomato onion garlic", "potato carrot beetroot parsnips rosemary oliveoil",
    "butter oliveoil garlic mushroom thyme parsley", "tahini yoghurt aubergine lemon mint", "mozzarella parmesan tomato basil"]) assert.equal(advise(pick(s), pair), null, s);
  for (const k of KITCHENS.filter(k => k.ids.length <= 6 && !k.dish)) { const a = advise(pick(k.ids.join(" ")), pair, k); assert.ok(!a || a.drop.every(d => /fights|doesn't suit/.test(d.why)), k.ids.join(" ") + ": " + a?.drop.map(d => d.why)); }
});
test("one that fights or doesn't belong is named", () => {
  const a = advise(pick("tomato mozzarella basil oliveoil chocolate"), pair);
  assert.deepEqual(a.drop.map(d => d.x.id), ["chocolate"]); assert.ok(a.drop[0].why);
  assert.deepEqual(advise(pick("tofu soy ginger rice lime coriander parmesan"), pair).drop.map(d => d.x.id), ["parmesan"]);
  assert.deepEqual(advise(pick("strawberry banana yoghurt honey oats onion garlic"), pair).drop.map(d => d.x.id).sort(), ["garlic", "onion"]);
});
test("a whole kitchen comes down to one dish: at most nine left, no fights, everything accounted for", () => {
  const r = rnd(11);
  const kitchen = pick("tomato onion garlic potato carrot egg butter oliveoil rice chickpea lemon soy honey yoghurt parmesan feta basil cumin chili mustard apple banana spinach walnut chocolate oats");
  for (const p of [kitchen, all, ...Array.from({ length: 150 }, () => [...new Set(Array.from({ length: 10 + r(30) }, () => all[r(all.length)]))])]) {
    const a = advise(p, pair); assert.ok(a); assert.ok(a.keep.length >= 3 && a.keep.length <= 9, String(a.keep.length));
    assert.equal(new Set([...a.keep, ...a.drop.map(d => d.x)]).size, p.length); assert.ok(a.drop.every(d => d.why));
    if (a.keep.length > 3) for (const x of a.keep) for (const y of a.keep) assert.ok(x === y || pair(x, y) >= 0.1, x.id + " " + y.id);
    assert.equal(advise(a.keep, pair, { dish: a.dish }), null, "asks to drop again");
    const s = suggest(a.keep, { dish: a.dish })[0];
    assert.equal(s.skip.length, 0); assert.equal(s.real, true, a.keep.map(x => x.id).join(" ") + " as " + a.dish);
  }
  assert.equal(advise(kitchen, pair, { dish: "curry" }).dish, "curry");
});
test("advice never drops what makes the dish", () => {
  const a = advise(pick("tomato mozzarella basil oliveoil garlic parmesan aubergine zucchini red_bell_pepper onion capers black_olives bread arugula lemon ricotta"), pair);
  const s = suggest(a.keep, { dish: a.dish })[0];
  if (s.near?.own) for (const g of CLASSICS.find(c => c.name === s.near.name).need) assert.ok(g.some(i => a.keep.some(x => x.id === i)));
  for (const p of kitchens(23, 200, 9)) { const a = advise(p, pair); if (!a) continue; const before = suggest(p, { dish: a.dish })[0].near, after = suggest(a.keep, { dish: a.dish })[0].near;
    if (before && !before.miss) assert.ok(after && !after.miss, `${p.map(x => x.id)} as ${a.dish}: was ${before.name}, dropped ${a.drop.map(d => d.x.id)}`); }
});
test("two that fight are seen as fighting: on the tile, and in the advice", () => {
  const at = id => all.findIndex(x => x.id === id), soy = pick("soy")[0], moz = pick("mozzarella")[0];
  assert.ok(pair(soy, moz) < 0.1);
  assert.equal(rank(all, pairs, [at("soy")]).find(r => r.i === at("mozzarella")).why, "fights with soy sauce");
  const a = advise(pick("tomato mozzarella basil oliveoil soy"), pair);
  assert.deepEqual(a.drop.map(d => [d.x.id, d.why]), [["soy", "fights with mozzarella"]]);
  assert.ok(pair(pick("honey")[0], pick("garlic")[0]) > 0.3 && pair(pick("apple")[0], pick("garlic")[0]) > 0.3); // honey and garlic is a glaze, not a fight
  const big = advise(pick("tomato mozzarella basil oliveoil chocolate tofu soy ginger rice egg potato lemon"), pair);
  assert.ok(!(big.keep.includes(soy) && big.keep.includes(moz)), big.keep.map(x => x.id).join(" "));
});
test("the page groups drops by reason, in the order they came", () => {
  const [a, b, c] = pick("butter parmesan oliveoil"), g = byReason([{ x: a, why: "enough fat already" }, { x: b, why: "doesn't suit curry" }, { x: c, why: "enough fat already" }]);
  assert.deepEqual(g, [{ why: "enough fat already", list: [a, c] }, { why: "doesn't suit curry", list: [b] }]);
  assert.deepEqual(byReason([]), []);
});

// ---- What to add, and that the pages agree
test("what to add: fits, brings what's missing, is a small thing unless food is missing, and is never dropped again", () => {
  const counts = [0, 0, 0, 0];
  for (const p of kitchens(5, 300)) {
    const adv = advise(p, pair), basis = adv ? adv.keep : p, aim = adv ? adv.dish : "", dishNow = suggest(basis, { dish: aim })[0].id;
    const slots = complete(basis, all, pair, { dish: aim }), adds = slots.map(s => s.options[0]); counts[slots.length]++;
    assert.equal(new Set([...basis, ...adds]).size, basis.length + adds.length); assert.ok(basis.length + adds.length <= 9);
    assert.deepEqual(slots.map(s => s.name), flavour(basis, dishNow).wants.map(m => m.name).filter(n => slots.some(s => s.name === n)));   // only what is missing, in that order
    for (const s of slots) for (const x of s.options) {
      assert.ok(tasteIn(x, dishNow)[WHEEL.indexOf(s.name)] >= 3, `${x.id} isn't ${s.name}`); assert.ok(basis.every(y => pair(x, y) > 0.3));
      assert.equal(["grain", "pulse", "protein", "hard", "soft", "raw"].includes(part[x.id]), s.name === "nutritious" || part[x.id] === "raw", `${x.id} for ${s.name}`);
      // Each one on its own: not dropped by the advice, used by the recipe, and the dish stays the dish.
      const more = [...basis, x], after = suggest(more, { dish: aim })[0];
      assert.equal(advise(more, pair, { dish: aim }), null, `${x.id} is offered, then dropped`); assert.ok(after.inn.includes(x), `${x.id} is offered, then not used`);
      assert.equal(after.id, dishNow, `${x.id} turns ${dishNow} into ${after.id}`); assert.ok(named(text(after), [x]).length);
    }
    if (adds.length) { // and all the first ones together
      const more = [...basis, ...adds], after = suggest(more, { dish: aim })[0];
      assert.equal(advise(more, pair, { dish: aim || dishNow }), null); for (const x of adds) assert.ok(after.inn.includes(x));
      const again = complete(more, all, pair, { dish: aim }).map(s => s.name); for (const s of slots) assert.ok(!again.includes(s.name), `asks for ${s.name} again`);
    }
  }
  assert.ok(counts[0] && counts[1] && counts[2], counts.join()); // not always, and sometimes several
});
test("no loops and no nagging: adding what is offered ends in two rounds at most, and a full dish is left alone", () => {
  for (const p of kitchens(31, 150)) {
    const adv = advise(p, pair), dish = adv?.dish ?? ""; let have = adv?.keep ?? p, rounds = 0;   // as the page does it: the advice names the dish
    for (let s; (s = complete(have, all, pair, { dish })).length && rounds < 5; rounds++) have = [...have, ...s.map(x => x.options[0])];
    assert.ok(rounds <= 2, `${p.map(x => x.id)}: ${rounds} rounds`); assert.ok(have.length <= 9); assert.equal(advise(have, pair, { dish }), null);
  }
  assert.deepEqual(complete(pick("beetroot goatcheese walnut honey dill lemon"), all, pair), []);
  assert.deepEqual(complete(pick("cucumber tomato feta red_onion oregano"), all, pair), []);
  assert.deepEqual(complete(pick("tomato onion garlic potato rice chickpea yoghurt cumin spinach"), all, pair), []); // nine is full
  assert.ok(complete(pick("tomato mozzarella basil"), all, pair).length <= 1);
});
test("what is offered suits the dish: lemon for a soup, nuts for a salad, never a tomato to make it sour", () => {
  const offer = (s, o) => Object.fromEntries(complete(pick(s), all, pair, o).map(x => [x.name, x.options.map(y => y.id)]));
  assert.deepEqual(offer("potato leek butter"), { sour: ["creme_fraiche", "capers", "mustard"], crunchy: ["hazelnut", "bread", "rye_bread"] });
  assert.ok(offer("tofu soy ginger broccoli rice").sour.includes("lime")); assert.ok(offer("strawberry cream vanilla").crunchy.every(i => part[i] === "crunch"));
  assert.equal(offer("tomato onion garlic").crunchy, undefined);                       // a pasta doesn't miss crunch
  assert.ok(offer("lemon basil oliveoil").nutritious.every(i => feeds(i) >= 3));
});

// ---- The first screen
test("wild cards: three per screen, each bringing something else, and each one cookable with what is picked", () => {
  const at = id => all.findIndex(x => x.id === id);
  for (const s of ["tomato", "potato", "egg", "rice", "tofu soy", "strawberry", "avocado lime", "mushroom garlic", "beetroot goatcheese", "chickpea tomato"]) {
    const st = s.split(" ").map(at), wild = rank(all, pairs, st, true, () => true, () => 0, i => cooksWith(all[i].id, st.map(j => all[j].id))).filter(r => r.wild).map(r => all[r.i]);
    assert.equal(wild.length, 3, s);
    for (const x of wild) { assert.ok(cooksWith(x.id, s.split(" ")), `${x.id} with ${s}`); assert.ok(st.every(j => pair(x, all[j]) > 0.3 && pair(x, all[j]) < 0.85), `${x.id} with ${s}`); }
  }
  assert.ok(!cooksWith("rhubarb", ["tomato"]) && !cooksWith("ketchup", ["tofu", "soy"]) && cooksWith("peanut", ["tomato"]));
});

// ---- Speed, and the one file
test("fast: rank under 1 ms, a whole page under 20 ms, also with all 217 picked", () => {
  const slow = process.env.CI ? 5 : 1; // GitHub's shared machines are slow, and not always equally
  const time = (f, reps) => { f(); const t = performance.now(); for (let k = 0; k < reps; k++) f(); return (performance.now() - t) / reps / slow; };
  const pageOf = p => () => { const a = advise(p, pair), b = a ? a.keep : p, l = suggest(b, { dish: a?.dish }); flavour(b, l[0].id); complete(b, all, pair, { dish: a?.dish }); };
  const st = pick("tomato onion garlic potato rice").map(x => num.get(x));
  assert.ok(time(() => rank(all, pairs, st, true, () => true, () => 0, i => cooksWith(all[i].id, st.map(j => all[j].id))), 200) < 1);
  for (const p of [pick("potato leek butter"), pick("tomato onion garlic potato rice chickpea yoghurt cumin spinach"), all.slice(0, 30), all]) { const ms = time(pageOf(p), 5); assert.ok(ms < 20, `${p.length} picks: ${ms.toFixed(1)} ms`); }
});
test("the modules join into one script without clashing names, as build.mjs does it", () => {
  const src = f => readFileSync(new URL(f, import.meta.url), "utf8").replace(/^import .*\n/gm, "").replace(/^export /gm, "");
  const page = readFileSync(new URL("page.html", import.meta.url), "utf8"), script = page.slice(page.indexOf('<script type="module">') + 22, page.lastIndexOf("</script>"));
  const code = script.replace("/*DATA*/", () => src("data.mjs").replace("const items =", "const own =") + src("more.mjs") + src("all.mjs")).replace("/*ENGINE*/", () => src("engine.mjs") + src("cook.mjs"));
  assert.doesNotThrow(() => new vm.Script(code, { filename: "built.js" }));
});

test("sweet spices stay out of pasta, and spices alone are not a dish", () => {
  const of = s => s.split(" ").map(id => all.find(x => x.id === id));
  assert.ok(!fitsDish("cinnamon", "pasta") && !fitsDish("clove", "pasta"));
  assert.equal(suggest(of("cumin cinnamon clove"))[0].real, false);
});

test("what else goes well: works alone and all together, never what is there or offered already, and a full plate is left alone", () => {
  const counts = [0, 0, 0, 0];
  for (const p of kitchens(7, 200)) {
    const adv = advise(p, pair), basis = adv ? adv.keep : p, dish = adv ? adv.dish : "", o = { dish }, slots = complete(basis, all, pair, o), also = extras(basis, slots, all, pair, o);
    counts[also.length]++; if (!also.length) continue;
    const firsts = slots.map(s => s.options[0]), known = [...basis, ...slots.flatMap(s => s.options)], more = [...basis, ...firsts, ...also], after = suggest(more, o)[0];
    assert.ok(also.every(x => !known.includes(x))); assert.ok(more.length <= 7);
    assert.equal(after.id, suggest(basis, o)[0].id); assert.equal(advise(more, pair, o), null); assert.ok(also.every(x => after.inn.includes(x) && basis.every(y => pair(x, y) > 0.3)));
    for (const x of also) assert.ok(joins(basis, [x], pair, o), x.id);
  }
  assert.ok(counts[0] && counts[2], counts.join());
});
test("more than one is offered when it's a good idea", () => {
  const n = (s, o) => { const p = pick(s), slots = complete(p, all, pair, o); return [...slots.flatMap(x => x.options), ...extras(p, slots, all, pair, o)].map(x => x.id); };
  assert.ok(n("tomato onion garlic").includes("basil") && n("tomato onion garlic").length > 1);
  assert.ok(n("sweetpotato blackbean lime chili avocado").includes("coriander") && n("sweetpotato blackbean lime chili avocado").includes("peanut"));
  assert.ok(!n("cucumber tomato feta red_onion oregano").includes("peach"));
  assert.deepEqual(n("cumin cinnamon clove").filter(i => part[i] === "herb"), []);
  assert.equal(joins(pick("tomato mozzarella basil"), pick("soy"), pair), false);
});
