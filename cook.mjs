// Cuisines, dish types and the "what to cook" page. Written by Claude. The four steps (prep, heat, balance, finish)
// and the "add something sour" advice follow the first Plant Jammer. No AI runs in the page.
// One rule runs through it all: rate() decides what a dish is worth, and suggest(), advise() and complete() all ask rate().
import { changes } from "./changes.mjs";
const w = s => s.trim().split(/\s+/), setOf = s => new Set(w(s));

// What each ingredient does in a pan. Every ingredient is in exactly one.
export const PARTS = Object.fromEntries(Object.entries({
  grain: "barley brown_rice couscous farro millet polenta quinoa rice",
  pulse: "chickpea lentil blackbean black_eyed_peas butter_beans cannellini_beans kidney_beans mung_beans pinto_beans white_beans edamame",
  protein: "tofu tempeh egg",
  hard: "carrot beetroot potato sweetpotato pumpkin cauliflower butternut_squash daikon kohlrabi parsnips red_potato turnip brussels_sprouts",
  soft: "tomato aubergine mushroom cabbage kale broccoli spinach asparagus peas corn fennel artichoke bamboo_shoots bok_choy cremini_mushrooms green_beans green_bell_pepper green_cabbage okra porcini_mushrooms portobello_mushroom red_bell_pepper red_cabbage savoy_cabbage shiitake_mushrooms yellow_bell_pepper zucchini",
  raw: "cucumber arugula frisee radicchio romaine_lettuce watercress radish avocado",
  aroma: "onion garlic leek ginger chili red_onion shallot lemongrass anchovy",
  spice: "cumin curry allspice caraway_seeds cayenne cinnamon clove fennel_seeds garam_masala mustard_seeds nutmeg paprika pepper saffron star_anise sumac turmeric vanilla cocoa coffee",
  woody: "thyme rosemary sage bay_leaf oregano",
  herb: "basil mint dill coriander parsley chives celery_leaf tarragon spring_onion",
  fat: "butter oliveoil avocado_oil canola_oil ghee grapeseed_oil peanut_oil sunflower_oil",
  sauce: "lemon lime miso soy mustard vinegar balsamic honey grapefruit apple_cider_vinegar brown_sugar champagne_vinegar fish_sauce ketchup maple_syrup oyster_sauce pesto raspberry_vinegar red_wine_vinegar sherry_vinegar tarragon_vinegar white_wine_vinegar worcestershire_sauce wasabi horseradish sesame_oil truffle_oil walnut_oil lemon_zest orange_zest",
  creamy: "ricotta yoghurt cream tahini cottage_cheese cream_cheese creme_fraiche mascarpone mayonnaise coconut hummus",
  cheese: "mozzarella feta parmesan goatcheese blue_cheese gouda",
  crunch: "walnut hazelnut almond peanut pistachio sesame cashew chestnuts chia_seeds pecans poppy_seeds pumpkin_seeds sunflower_seeds oats coconut_old nori",
  fruit: "orange apple pear strawberry mango pomegranate fig peach raspberry watermelon raisin cherry banana pineapple apricot blackberries blueberries cranberry currant grapes kiwi kumquat melon papaya passion_fruit plum rhubarb",
  bits: "capers black_olives green_olive chocolate bread rye_bread",
}).map(([k, v]) => [k, w(v)]));
for (const x of changes.add) PARTS[x.part].push(x.id);
export const part = Object.fromEntries(Object.entries(PARTS).flatMap(([p, ids]) => ids.map(id => [id, p])));

// Typical for a cuisine: moves up. Typical only for others: hidden. In none of them, or in EVERYWHERE: always shown.
export const CUISINES = {
  mediterranean: { name: "Mediterranean", ids: w("mozzarella feta parmesan goatcheese ricotta oliveoil balsamic basil oregano rosemary sage thyme capers anchovy artichoke arugula radicchio frisee fig pesto black_olives green_olive red_wine_vinegar sherry_vinegar white_wine_vinegar cannellini_beans white_beans butter_beans polenta farro couscous saffron mascarpone truffle_oil orange_zest lemon_zest fennel aubergine zucchini tomato garlic pistachio raisin porcini_mushrooms bay_leaf blue_cheese apricot fennel_seeds paprika bread red_bell_pepper lemon walnut_oil mint dill chili pear hazelnut mustard") },
  asian: { name: "East Asian", ids: w("soy miso tofu tempeh sesame ginger chili lime coriander coconut peanut edamame bok_choy daikon bamboo_shoots shiitake_mushrooms fish_sauce oyster_sauce sesame_oil peanut_oil lemongrass wasabi nori mung_beans star_anise rice brown_rice mango pineapple cashew spring_onion papaya garlic mint basil curry") },
  indian: { name: "Indian", ids: w("curry cumin turmeric garam_masala mustard_seeds ginger chili coriander coconut coconut_old ghee yoghurt lentil chickpea mango cinnamon clove okra cashew raisin rice brown_rice mung_beans black_eyed_peas mint lime cayenne fennel_seeds cauliflower spinach onion saffron kidney_beans pistachio") },
  mexican: { name: "Mexican", ids: w("corn blackbean pinto_beans kidney_beans avocado lime chili coriander cumin cocoa chocolate pumpkin_seeds mango pineapple papaya oregano tomato cayenne feta paprika sweetpotato chia_seeds quinoa rice red_onion radish cinnamon green_bell_pepper peanut") },
  middleeast: { name: "Middle Eastern", ids: w("tahini hummus chickpea lentil aubergine yoghurt feta mint parsley pomegranate sumac cumin coriander cinnamon pistachio almond raisin apricot couscous oliveoil allspice saffron walnut fig black_olives green_olive turmeric oregano sesame honey lemon orange cucumber cauliflower clove paprika millet dill chili") },
  nordic: { name: "Nordic", ids: w("dill horseradish mustard rye_bread butter cream creme_fraiche beetroot potato red_potato cabbage savoy_cabbage red_cabbage green_cabbage kale parsnips turnip kohlrabi apple pear leek chives thyme barley oats rhubarb currant blueberries cranberry blackberries raspberry caraway_seeds radish hazelnut goatcheese gouda cottage_cheese apple_cider_vinegar canola_oil cremini_mushrooms chestnuts celery_leaf allspice honey plum brown_sugar tarragon capers cucumber peas cinnamon") },
};
for (const x of changes.add) for (const c of x.cuisines ?? []) CUISINES[c].ids.push(x.id);
const EVERYWHERE = setOf("tomato onion garlic lemon potato carrot cauliflower broccoli spinach pumpkin sweetpotato peas corn cabbage mushroom honey egg butter yoghurt rice lentil chickpea parsley aubergine zucchini almond walnut apple beetroot leek kale oliveoil cucumber red_bell_pepper green_bell_pepper red_onion avocado orange bread chocolate cream raspberry blueberries blackberries plum");
const listed = new Set(Object.values(CUISINES).flatMap(c => c.ids));
export const fitsCuisine = (id, c) => !c || EVERYWHERE.has(id) || !listed.has(id) || CUISINES[c].ids.includes(id);

const low = n => n.toLowerCase();
export const and = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l.at(-1);
const join = (...s) => s.flat().filter(Boolean).join(" ");
const DARK = w("chocolate cocoa coffee vanilla");
// Raw is only offered for what is good and safe raw. Potato, aubergine, green beans, mushrooms and so on are always cooked.
const RAW_OK = setOf("carrot beetroot cauliflower daikon kohlrabi turnip brussels_sprouts tomato cabbage kale broccoli spinach peas corn fennel green_bell_pepper red_bell_pepper yellow_bell_pepper green_cabbage red_cabbage savoy_cabbage zucchini");
const WHOLE = setOf("peas corn spinach edamame pomegranate raisin raspberry blackberries blueberries cranberry currant passion_fruit cherry grapes"); // nothing to cut
const ACID = setOf("lemon lime vinegar balsamic grapefruit apple_cider_vinegar champagne_vinegar raspberry_vinegar red_wine_vinegar sherry_vinegar tarragon_vinegar white_wine_vinegar");
const SAUCY = setOf("tahini yoghurt mayonnaise creme_fraiche cream hummus coconut");
const LATE = setOf("spinach peas corn edamame asparagus bamboo_shoots bok_choy");   // done in two or three minutes
const ONIONS = setOf("onion red_onion shallot leek"), RAW_ONION = setOf("red_onion shallot onion");
const DUST = setOf("sumac pepper nutmeg vanilla cocoa coffee saffron");             // spices that go in at the end, not into hot oil
const CURRY = setOf("curry cumin turmeric garam_masala mustard_seeds cayenne coconut lemongrass"); // what makes a pot a curry
const LENTILS = setOf("lentil mung_beans"), SLOW = setOf("barley farro brown_rice polenta");
const TOAST = setOf("walnut hazelnut almond peanut pistachio sesame cashew chestnuts pecans pumpkin_seeds sunflower_seeds coconut_old");
const SWEETEN = setOf("honey maple_syrup brown_sugar"), HOT = setOf("chili cayenne horseradish wasabi ginger"), COOL = setOf("yoghurt coconut cucumber avocado cream creme_fraiche");
const ROASTS = setOf("beetroot cauliflower brussels_sprouts turnip kohlrabi"), BLANCH = setOf("green_beans asparagus edamame bamboo_shoots bok_choy okra"), BREADS = setOf("bread rye_bread"), BULK = setOf("grain pulse protein hard soft raw");
// How an ingredient is written in a step. "The tomatoes" reads right where "tomato" doesn't.
const WORD = { tomato: "tomatoes", potato: "potatoes", carrot: "carrots", mushroom: "mushrooms", egg: "eggs", sweetpotato: "sweet potatoes", red_potato: "red potatoes", shallot: "shallots", portobello_mushroom: "portobello mushrooms", spring_onion: "spring onions", clove: "cloves", cashew: "cashews", green_olive: "green olives", plum: "plums", apricot: "apricots", cranberry: "cranberries", currant: "currants", kumquat: "kumquats", bay_leaf: "bay leaf", coconut_old: "coconut flakes", bread: "bread", lemon: "lemon", fig: "figs" };
const JUICE = setOf("lemon lime grapefruit"), PASTE = setOf("miso mustard wasabi horseradish pesto");
export const word = x => WORD[x.id] ?? low(x.name);
const names = l => and(l.map(word)), the = l => "the " + names(l), juice = l => "the " + and(l.map(x => JUICE.has(x.id) ? word(x) + " juice" : word(x)));
const say = (l, before, after = ".") => l.length ? before + the(l) + after : "";
const cap = s => s && s[0].toUpperCase() + s.slice(1);

// The sauce at the end: one thing is squeezed, drizzled or spooned; several are stirred together.
const sauceOf = g => [...g.creamy.filter(x => x.id !== "coconut"), ...g.sauce, ...g.acid];
function finish(l, { mix = "into a sauce and spoon it over", over = "over" } = {}) {
  if (!l.length) return "";
  if (l.length > 1) return `Stir ${juice(l)} ${mix}.`;
  const [x] = l;
  return JUICE.has(x.id) ? `Squeeze ${the(l)} ${over}.` : PASTE.has(x.id) ? `Loosen ${the(l)} with a little water and spoon it ${over}.` : part[x.id] === "creamy" ? `Spoon ${the(l)} ${over === "over" ? "on top" : over}.` : ACID.has(x.id) && x.id !== "balsamic" ? `Sprinkle a little of ${the(l)} ${over}.` : `Drizzle ${the(l)} ${over}.`;
}
const SOUR = "A squeeze of lemon or a few drops of vinegar at the end lifts it.";
const oil = (g, or = "a little oil") => g.fat.length ? the(g.fat) : or;

// stars: makes this dish likely. no/fruit: what it leaves out. real(g): is there enough for it to be a dish? cook(g): the steps.
// g holds the picked ingredients by what they do: firm, mid, late (vegetables by cooking time), pulse, tofu, egg, grain, onions, sharp
// (garlic, ginger, chili: they burn), bloom and dust (spices for hot oil, spices for the end), woody, herb, fat, sauce, acid, creamy, cheese, crunch, fruit, bits, raw.
export const DISHES = {
  salad: { name: "Salad", min: 15, stars: w("hazelnut almond pistachio pumpkin_seeds sunflower_seeds pecans bread arugula frisee radicchio romaine_lettuce watercress cucumber radish avocado feta goatcheese mozzarella blue_cheese walnut pomegranate orange pear apple fig watermelon strawberry tomato beetroot balsamic oliveoil lemon mint basil dill peach grapes fennel asparagus lentil red_onion mustard"), no: w("curry clove star_anise polenta porcini_mushrooms ketchup cream coconut garam_masala turmeric oats rhubarb banana"), allFruit: true,
    real: g => g.raw.length + g.firm.length + g.mid.length + g.late.length + g.pulse.length + g.grain.length + g.tofu.length > 0 || g.fruit.length && g.cheese.length + g.creamy.length > 0,
    cook(g) {
      const rawOk = x => RAW_OK.has(x.id), boil = g.firm.filter(x => !rawOk(x)), green = [...g.mid, ...g.late].filter(x => BLANCH.has(x.id)), fry = [...g.mid, ...g.late, ...g.onions.filter(x => x.id === "leek")].filter(x => !rawOk(x) && !green.includes(x)), cooked = [...g.pulse.filter(x => LENTILS.has(x.id)), ...g.grain], thin = g.firm.filter(rawOk), rawOn = g.onions.filter(x => RAW_ONION.has(x.id)), bread = g.bits.filter(x => x.id === "bread"), rye = g.bits.filter(x => x.id === "rye_bread"), roast = thin.filter(x => ROASTS.has(x.id));
      const bowl = [...thin, ...[...g.mid, ...g.late].filter(rawOk), ...g.raw, ...g.fruit, ...rawOn, ...bread], warm = [...boil, ...green, ...fry, ...g.tofu, ...cooked], dress = [...g.sauce, ...g.creamy.filter(x => SAUCY.has(x.id)), ...g.sharp, ...g.bloom, ...g.woody], whole = [...bowl, ...warm, ...g.pulse.filter(x => !cooked.includes(x))];
      return {
        prep: [say(thin, "Slice ", " as thin as you can, or grate."), say([...boil, ...green.filter(x => !WHOLE.has(x.id)), ...fry, ...bowl.filter(x => !thin.includes(x) && !WHOLE.has(x.id) && !rawOn.includes(x) && !bread.includes(x))], "Cut ", " into bite-size pieces."), say(rawOn, "Slice ", " paper thin."), say(bread, "Tear ", " into rough chunks.")],
        heat: [say(boil, "Boil ", " in salted water until tender, 15 to 20 minutes, then drain."), say(fry, "Fry ", ` in ${g.fat.length ? "a little of " + the(g.fat) : "a little oil"} until soft and golden.`), say(green, "Boil ", " in salted water for 3 to 4 minutes, until just tender, then drain."), say(g.tofu, "Fry ", " until crisp on all sides."), say(cooked, "Let ", " cool a little."),
          warm.length ? "" : "No heat needed.", roast.length ? `${warm.length ? "The" : "With more time, roast the"} ${names(roast)} ${warm.length ? "can be roasted instead" : "instead"}: in chunks at 210°C, about 40 minutes.` : ""],
        balance: [`Whisk ${and([g.fat.length ? the(g.fat) : "3 spoons of oil", g.acid.length ? juice(g.acid) : "1 spoon of lemon juice or vinegar", ...dress.map(x => "the " + word(x))])} into a dressing.`, whole.length ? `Toss ${the(whole)} in the dressing.` : ""],
        top: [...g.egg, ...g.cheese, ...g.creamy.filter(x => !SAUCY.has(x.id)), ...g.crunch, ...g.bits.filter(x => !BREADS.has(x.id)), ...g.herb, ...g.dust], side: rye, serve: bread.length ? "Let it sit for 10 minutes, so the bread drinks the dressing." : warm.length ? "Good warm or cold." : "Serve straight away, while it's crisp.", leaves: g.raw.some(x => !["avocado", "cucumber", "radish"].includes(x.id)),
      };
    } },
  pasta: { name: "Pasta", min: 20, stars: w("hazelnut almond pistachio tomato garlic parmesan basil ricotta mozzarella pesto capers anchovy oliveoil mushroom porcini_mushrooms zucchini aubergine cream spinach peas asparagus lemon chili mascarpone black_olives sage walnut broccoli truffle_oil cremini_mushrooms butter"), no: w("cinnamon clove star_anise vanilla cucumber watermelon tahini hummus curry nori daikon edamame rice brown_rice couscous millet quinoa barley oats polenta farro garam_masala turmeric soy fish_sauce oyster_sauce avocado mayonnaise ketchup tofu tempeh egg bread rye_bread lemongrass coconut wasabi radish romaine_lettuce"), fruit: [], extra: "pasta",
    real: g => g.firm.length + g.mid.length + g.late.length + g.pulse.length + g.creamy.length + g.cheese.length > 0 || g.sauce.some(x => x.id === "pesto") || g.sharp.length && g.fat.length,
    cook(g) {
      const veg = [...g.firm, ...g.mid, ...g.pulse], start = [...g.sharp, ...g.bloom, ...g.woody], stir = [...g.creamy, ...g.sauce, ...g.acid];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into small pieces.")],
        heat: [g.onions.length ? `Fry ${the(g.onions)} gently in ${oil(g, "oil")} until soft${start.length ? `, then add ${the(start)} for a minute` : ""}.` : start.length ? `Warm ${the(start)} slowly in ${oil(g, "oil")} until ${g.sharp.length ? "golden, not brown" : "it smells good"}.` : veg.length + g.late.length ? `Heat ${oil(g, "a little oil")} in a wide pan.` : "",
          say(veg, "Add ", g.firm.length ? " and cook with a lid on until tender, about 15 minutes." : " and cook until soft, 10 to 12 minutes."),
          `${veg.length ? "Meanwhile, boil" : "Boil"} the pasta in well-salted water. Save a cup of the water before you drain it.`, say(g.late, "Add ", veg.length ? " to the sauce for the last 2 minutes." : " to the pan for 2 minutes.")],
        balance: [`Toss the pasta ${veg.length + g.late.length + g.onions.length + start.length ? "with the sauce and" : "with"} a splash of its water.`, stir.length ? `Off the heat, stir in ${juice(stir)}.` : "", !g.onions.length && !start.length && !veg.length && !g.late.length && g.fat.length ? say(g.fat, "Add ") : ""],
        top: [...g.cheese, ...g.crunch, ...g.bits, ...g.herb, ...g.raw, ...g.dust], serve: "Serve at once, in warm bowls.",
      };
    } },
  stirfry: { name: "Stir-fry", min: 20, stars: w("soy ginger tofu tempeh sesame sesame_oil bok_choy shiitake_mushrooms broccoli chili lime peanut peanut_oil cashew spring_onion oyster_sauce fish_sauce bamboo_shoots edamame green_beans red_bell_pepper miso garlic carrot cabbage mushroom rice coriander"), no: w("feta mozzarella parmesan goatcheese blue_cheese gouda ricotta mascarpone cream cream_cheese cottage_cheese creme_fraiche yoghurt mayonnaise hummus pesto balsamic polenta couscous bread rye_bread capers black_olives green_olive beetroot potato red_potato arugula romaine_lettuce frisee radicchio watercress avocado oregano rosemary sage thyme bay_leaf dill mustard horseradish truffle_oil walnut_oil ketchup oats farro barley millet"), fruit: w("pineapple mango orange"), extra: "rice or noodles",
    real: g => g.firm.length + g.mid.length + g.late.length + g.tofu.length > 0 || g.grain.length && g.egg.length,
    cook(g) {
      const hot = g.fat.filter(x => x.id !== "butter"), butter = g.fat.filter(x => x.id === "butter"), pour = [...g.sauce, ...g.acid, ...g.creamy], fried = g.grain.some(x => x.id === "rice" || x.id === "brown_rice") && (g.egg.length > 0 || !g.tofu.length && g.firm.length + g.mid.length < 2);
      const last = [...g.late, ...g.pulse, ...g.sharp, ...g.bloom, ...g.woody], main = [...g.firm, ...g.mid, ...g.onions];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.onions, ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into thin, bite-size pieces."), say(g.sharp, "Chop ", " finely."), pour.length > 1 ? `Stir ${juice(pour)} together in a cup.` : ""],
        heat: [`Get a wide pan very hot with ${hot.length ? the(hot) : "a neutral oil"}.`, say(g.tofu, "Fry ", " until crisp, then set it aside."),
          g.firm.length && g.mid.length + g.onions.length ? `Fry ${the(g.firm)} for 3 minutes, then add ${the([...g.mid, ...g.onions])} and fry until just tender.` : say(main, "Fry ", " hard and fast, until just tender."),
          fried ? say(g.grain, main.length ? "Add " : "Fry ", " and fry until hot through.".replace(" and fry", main.length ? " and fry" : "")) : "", g.egg.length ? "Push everything to one side and scramble the eggs in the gap." : "", say(last, "Add ", " for the last minute."), say(g.tofu, "Return ", " to the pan.")],
        balance: [pour.length > 1 ? "Pour in the sauce and toss for a few seconds." : pour.length ? `Add ${juice(pour)} and toss for a few seconds.` : "No sauce on the counter: a splash of soy sauce and a squeeze of lime would do it.", say(butter, "Stir in ")],
        top: [...g.crunch, ...g.herb, ...g.raw, ...g.fruit, ...g.bits, ...g.dust], side: fried ? [] : g.grain, fried, serve: fried ? "Serve at once." : g.grain.length ? "" : "Serve at once, over rice or noodles.",
      };
    } },
  curry: { name: "Curry", min: 30, stars: w("peanut almond coconut_old pistachio curry cumin turmeric garam_masala coconut ginger chili garlic onion chickpea lentil cauliflower spinach sweetpotato pumpkin mustard_seeds yoghurt lime coriander ghee mango tomato cashew lemongrass okra potato rice aubergine kidney_beans mung_beans butternut_squash peas"), no: w("parmesan mozzarella goatcheese blue_cheese gouda feta capers anchovy balsamic pesto rye_bread bread arugula romaine_lettuce frisee radicchio watercress cucumber dill rosemary sage tarragon horseradish mustard ketchup avocado ricotta mascarpone cream_cheese cottage_cheese mayonnaise hummus oats truffle_oil walnut_oil wasabi nori black_olives green_olive polenta couscous"), fruit: w("mango pineapple raisin apricot banana"), dark: w("cocoa chocolate"),
    real: g => g.firm.length + g.mid.length + g.late.length + g.pulse.length + g.tofu.length + g.egg.length > 0,
    cook(g) {
      const coconut = g.creamy.filter(x => x.id === "coconut"), spice = [...g.sharp, ...g.bloom, ...g.woody], pot = [...g.firm, ...g.mid, ...g.pulse], len = g.pulse.filter(x => LENTILS.has(x.id)), lentils = len.length > 0, end = [...g.creamy.filter(x => x.id !== "coconut"), ...g.sauce, ...g.acid];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into bite-size pieces.")],
        heat: [g.onions.length ? `Fry ${the(g.onions)} in ${oil(g, "oil")} until soft and golden.` : `Heat ${oil(g, "a little oil")} in a pot.`, spice.length ? `Add ${the(spice)}${g.all.some(x => CURRY.has(x.id)) ? "" : " and a spoon of curry powder or paste"} and fry for a minute, until it smells good.` : "Add a spoon of curry powder or paste and fry for a minute.",
          pot.length ? `Add ${the(pot)} with ${coconut.length ? lentils ? "the coconut milk and 2 cups of water" : "the coconut milk" : lentils ? "3 cups of water" : "a cup of water"}. Simmer until ${lentils ? the(len) + " are soft, 25 to 30 minutes" : g.firm.length ? "tender, about 20 minutes" : "soft, about 15 minutes"}.` : coconut.length ? "Add the coconut milk and simmer for 10 minutes." : "Add a cup of water and simmer for 10 minutes.",
          say([...g.late, ...g.tofu], "Add ", " for the last 3 minutes.")],
        balance: [end.length ? `Off the heat, stir in ${juice(end)}.` : "", g.sour ? "" : "A squeeze of lemon or lime at the end lifts it."],
        top: [...g.egg, ...g.fruit, ...g.crunch, ...g.herb, ...g.raw, ...g.bits, ...g.cheese, ...g.dust], side: g.grain, serve: g.grain.length ? "" : "Serve with rice or bread.", lentils,
      };
    } },
  soup: { name: "Soup", min: 30, stars: w("bread rye_bread hazelnut pumpkin_seeds almond walnut sunflower_seeds leek potato carrot pumpkin butternut_squash cauliflower lentil tomato onion celery_leaf cream creme_fraiche parsnips miso peas ginger coconut thyme bay_leaf white_beans cannellini_beans barley beetroot kale savoy_cabbage chives sweetpotato mushroom cremini_mushrooms"), no: w("egg feta mozzarella hummus avocado mayonnaise ketchup romaine_lettuce frisee radicchio arugula cucumber couscous radish oats balsamic polenta quinoa millet pesto"), fruit: w("apple pear orange"), extra: "stock",
    real: g => g.firm.length + g.mid.length + g.late.length + g.pulse.length + g.tofu.length > 0,
    cook(g) {
      const start = [...g.sharp, ...g.bloom, ...g.woody], pot = [...g.firm, ...g.mid, ...g.pulse, ...g.grain, ...g.fruit.filter(x => x.id !== "orange")], end = [...g.creamy, ...g.sauce, ...g.acid, ...g.fruit.filter(x => x.id === "orange")], len = g.pulse.filter(x => LENTILS.has(x.id)), lentils = len.length > 0;
      const long = g.firm.some(x => x.id === "beetroot") || g.grain.some(x => SLOW.has(x.id)), chunky = g.grain.length + g.tofu.length + g.pulse.length > 0 || g.woody.some(x => x.id === "bay_leaf");
      return {
        prep: [say([...g.firm, ...g.mid, ...g.late.filter(x => !WHOLE.has(x.id)), ...g.fruit.filter(x => x.id !== "orange")], "Cut ", " into chunks.")],
        heat: [g.onions.length ? `Soften ${the(g.onions)} in ${oil(g, "oil")} over a low heat.` : `Heat ${oil(g, "a little oil")} in a pot.`, say(start, "Add ", " and stir for a minute."),
          pot.length ? `Add ${the(pot)} and cover with stock. Simmer until ${lentils ? the(len) + " are soft" : "soft"}, ${long ? "about 45 minutes" : lentils ? "25 to 30 minutes" : g.firm.length ? "20 to 25 minutes" : "about 15 minutes"}.` : "Pour in the stock and bring it to a simmer.",
          say([...g.late, ...g.tofu], "Add ", pot.length ? " for the last 3 minutes." : " and simmer for 3 minutes."), chunky ? "" : "Blend it smooth, or leave it chunky."],
        balance: [end.length ? `Off the heat, stir in ${juice(end)}.` : "", g.sour ? "" : "A few drops of lemon or vinegar wake it up."],
        top: [...g.egg, ...g.cheese, ...g.crunch, ...g.bits, ...g.herb, ...g.raw, ...g.dust], serve: "Serve hot.", long, lentils, blend: !chunky,
      };
    } },
  tray: { name: "Tray roast", min: 40, stars: w("walnut hazelnut almond pistachio pumpkin_seeds sesame pomegranate carrot beetroot potato sweetpotato pumpkin cauliflower butternut_squash parsnips brussels_sprouts red_onion rosemary thyme garlic oliveoil feta tahini cumin honey aubergine fennel chickpea sage red_bell_pepper yoghurt portobello_mushroom turnip lemon red_potato zucchini"), no: w("cucumber arugula romaine_lettuce frisee watercress coconut cream nori rice brown_rice couscous polenta quinoa millet barley oats farro edamame bamboo_shoots bok_choy mayonnaise ketchup cottage_cheese cream_cheese mascarpone ricotta pesto fish_sauce oyster_sauce wasabi lemongrass radish avocado"), fruit: w("apple pear plum grapes orange fig apricot cranberry pomegranate"),
    real: g => g.firm.length + g.mid.length + g.tofu.length > 0 || g.pulse.some(x => x.id === "chickpea"),
    cook(g) {
      const roastFruit = g.fruit.filter(x => !["pomegranate", "orange"].includes(x.id)), chick = g.pulse.filter(x => x.id === "chickpea"), first = [...g.firm, ...g.onions], then = [...g.mid, ...chick, ...g.tofu, ...roastFruit];
      const quick = [...g.late, ...g.pulse.filter(x => x.id !== "chickpea")], full = [...first, ...then], all = full.length ? full : quick, late = [...g.sharp, ...(full.length ? quick : [])], coat = [...g.bloom, ...g.woody];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.onions, ...roastFruit.filter(x => !WHOLE.has(x.id)), ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into bite-size pieces."), say(g.sharp, "Chop ")],
        heat: !all.length ? ["Nothing here needs the oven yet."] : ["Heat the oven to 210°C.", `Toss ${the(all)} with ${oil(g, "oil")}${coat.length ? ", " + names(coat) : ""} and salt on a big tray, in one layer.`,
          g.firm.length && then.length ? `Start with ${the(first)} alone for 15 minutes. Then add ${the(then)} and roast for 20 to 25 minutes more, until the edges are dark.`.replace(/^Toss.*$/, "") : `Roast for ${g.firm.length ? "35 to 40" : full.length ? "25 to 30" : "10 to 15"} minutes, turning once, until the edges are dark.`,
          say(late, "Stir in ", " for the last 5 to 10 minutes.")],
        balance: [finish([...sauceOf(g), ...(all.length ? [] : [...g.fat, ...coat])]), g.sour ? "" : "It wants something sour: a squeeze of lemon while it's hot, or a few drops of vinegar."],
        top: [...g.egg, ...g.cheese, ...g.fruit.filter(x => !roastFruit.includes(x)), ...g.crunch, ...g.bits, ...g.herb, ...g.raw, ...g.dust], serve: "Serve it from the tray.", firm: g.firm.length > 0,
      };
    } },
  tacos: { name: "Tacos", min: 20, stars: w("peanut avocado lime coriander corn blackbean chili cumin pinto_beans kidney_beans red_onion mango pineapple feta radish tomato sweetpotato cauliflower paprika red_cabbage creme_fraiche pumpkin_seeds cabbage tofu"), no: w("parmesan mozzarella goatcheese blue_cheese gouda pesto balsamic curry miso nori tahini rye_bread bread capers anchovy dill polenta couscous barley farro mustard cream ricotta mascarpone oats horseradish truffle_oil walnut_oil garam_masala turmeric soy fish_sauce oyster_sauce wasabi sage rosemary beetroot coconut"), fruit: w("mango pineapple watermelon pomegranate papaya orange"), extra: "tortillas", dark: ["cocoa"],
    real: g => g.firm.length + g.mid.length + g.late.length + g.pulse.length + g.tofu.length + g.egg.length > 0 || g.raw.some(x => x.id === "avocado") && g.all.length > 2,
    cook(g) {
      const rawOn = g.onions.filter(x => x.id !== "onion" && x.id !== "leek"), pan = [...g.firm, ...g.mid.filter(x => x.id !== "tomato"), ...g.onions.filter(x => !rawOn.includes(x))], more = [...g.pulse, ...g.tofu, ...g.late, ...g.sharp, ...g.bloom, ...g.woody], salsa = [...g.mid.filter(x => x.id === "tomato"), ...rawOn];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.raw, ...g.fruit.filter(x => !WHOLE.has(x.id))], "Cut ", " into small dice."), say(g.onions, "Slice ", " thin."), say(g.sharp, "Chop ")],
        heat: [pan.length ? `Fry ${the(pan)} in ${oil(g)} until soft and browned${g.firm.length ? ", 12 to 15 minutes" : ""}.` : more.length ? `Heat ${oil(g)} in a pan.` : "", say(more, "Add ", pan.length ? " and fry for 2 minutes more." : " and fry for 3 to 4 minutes."), g.egg.length ? "Fry the eggs." : "", "Warm the tortillas in a dry pan."],
        balance: [finish([...sauceOf(g), ...(pan.length + more.length ? [] : g.fat)], { mix: "into a quick sauce", over: "over everything" }), g.sour ? "" : "A squeeze of lime over everything is what it wants."],
        top: [...salsa, ...g.raw, ...g.fruit, ...g.egg, ...g.cheese, ...g.grain, ...g.crunch, ...g.herb, ...g.bits, ...g.dust], serve: "Fill the tortillas at the table.", firm: g.firm.length > 0,
      };
    } },
  pizza: { name: "Pizza or flatbread", min: 25, stars: w("walnut pistachio mozzarella tomato basil parmesan arugula mushroom oregano black_olives artichoke anchovy capers goatcheese fig red_onion truffle_oil pesto ricotta red_bell_pepper potato rosemary blue_cheese pear zucchini"), no: w("soy miso nori curry coconut tofu tempeh cucumber lentil edamame rice brown_rice couscous quinoa millet barley oats farro bread rye_bread tahini hummus yoghurt mayonnaise fish_sauce oyster_sauce wasabi garam_masala turmeric lemongrass radish avocado romaine_lettuce polenta mung_beans carrot beetroot daikon kohlrabi turnip parsnips ginger"), fruit: w("fig pear apple peach pineapple grapes"), extra: "pizza dough",
    real: g => g.cheese.length + g.creamy.length > 0 || g.mid.some(x => x.id === "tomato") || g.sauce.some(x => x.id === "pesto"),
    cook(g) {
      const pesto = g.sauce.filter(x => x.id === "pesto"), spread = [...g.creamy, ...pesto], on = [...g.firm, ...g.mid, ...g.late, ...g.pulse, ...g.onions, ...g.sharp, ...g.fruit, ...g.woody, ...g.bloom, ...g.cheese], after = [...g.sauce.filter(x => x.id !== "pesto"), ...g.acid];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.onions, ...g.sharp, ...g.fruit.filter(x => !WHOLE.has(x.id))], "Slice ", " very thin, so everything cooks through.")],
        heat: ["Heat the oven as hot as it goes, with a tray inside.", `Roll out the dough${g.fat.length ? " and brush it with " + the(g.fat) : ""}.`, say(spread, "Spread it with "), say(on, "Lay ", " on top."), `Bake on the hot tray for 8 to 12 minutes, until the edge is dark.${g.egg.length ? " Crack the eggs on top for the last 5 minutes." : ""}`],
        balance: [after.length ? finish(after) : g.fat.length ? "" : "A thread of olive oil when it comes out does a lot."],
        top: [...g.raw, ...g.herb, ...g.crunch, ...g.bits, ...g.dust], serve: "Let it sit a minute, then cut.",
      };
    } },
  bowl: { name: "Grain bowl", min: 25, stars: w("peanut cashew sunflower_seeds rice brown_rice quinoa barley farro couscous millet polenta edamame avocado tofu tempeh chickpea tahini sesame soy miso sweetpotato kale carrot cucumber egg mango red_cabbage hummus lime pumpkin_seeds nori radish lentil spinach"), no: w("cream mascarpone bread rye_bread ketchup mozzarella blue_cheese gouda"), fruit: w("mango pomegranate orange apple pineapple raisin apricot fig"),
    real: g => g.grain.length + g.pulse.length + g.tofu.length + g.egg.length + g.creamy.filter(x => x.id === "hummus").length > 0 && g.firm.length + g.mid.length + g.late.length + g.raw.length + g.pulse.length + g.tofu.length > 0 || g.firm.length + g.mid.length + g.late.length + g.raw.length > 1,
    cook(g) {
      const rawOn = g.onions.filter(x => x.id !== "onion" && x.id !== "leek"), pan = [...g.firm, ...g.mid.filter(x => x.id !== "tomato"), ...g.onions.filter(x => !rawOn.includes(x))], more = [...g.late, ...g.pulse, ...g.sharp, ...g.bloom, ...g.woody], cold = [...g.mid.filter(x => x.id === "tomato"), ...g.raw, ...g.fruit, ...rawOn];
      const sauce = [...(pan.length + more.length ? [] : g.fat), ...g.creamy, ...g.sauce, ...g.acid];
      return {
        prep: [say([...g.firm, ...g.mid, ...g.raw, ...g.fruit.filter(x => !WHOLE.has(x.id)), ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into bite-size pieces."), say(g.onions, "Slice ", " thin."), say(g.sharp, "Chop ")],
        heat: [pan.length ? `Fry ${the(pan)} in ${oil(g)} until soft and brown at the edges${g.firm.length ? ", 12 to 15 minutes" : ""}.` : "", say(more, pan.length ? "Add " : "Warm ", pan.length ? " for the last 2 minutes." : ` in a pan with ${oil(g)}, 3 to 4 minutes.`), say(g.tofu, "Fry ", " until crisp on all sides."), !pan.length && !more.length && !g.tofu.length ? "Nothing to cook but the grain." : ""],
        balance: [sauce.length > 1 ? `Stir ${juice(sauce)} into a sauce, with a little water if it's thick.` : sauce.length ? "" : "No sauce on the counter: oil, something sour and salt will do.", !g.acid.length && sauce.length > 1 ? "It wants something sour too." : ""],
        top: [...g.egg, ...g.cheese, ...g.crunch, ...g.bits, ...g.herb, ...g.dust], pile: [...pan, ...more.filter(x => !["aroma", "spice", "woody"].includes(part[x.id])), ...g.tofu, ...cold], sauce, firm: g.firm.length > 0,
      };
    } },
  eggs: { name: "Omelette or frittata", min: 15, stars: w("bread rye_bread egg spinach chives feta goatcheese mushroom potato leek onion parmesan gouda asparagus tomato zucchini dill butter peas red_bell_pepper cremini_mushrooms paprika"), no: w("soy nori tahini hummus coconut curry quinoa rice brown_rice couscous millet barley oats farro avocado mustard tofu tempeh polenta miso fish_sauce oyster_sauce wasabi lemongrass balsamic honey maple_syrup brown_sugar beetroot cucumber romaine_lettuce frisee radicchio mayonnaise ketchup"), fruit: [],
    real: g => g.egg.length ? g.all.length > 1 : g.firm.length + g.mid.length + g.late.length + g.cheese.length + g.onions.length > 0,
    cook(g, classic) {
      const wet = classic === "Shakshuka", first = [...g.onions, ...g.firm], then = [...g.mid, ...g.pulse, ...g.sharp, ...g.bloom, ...g.woody], whisk = wet ? [] : g.creamy.filter(x => ["cream", "creme_fraiche", "mascarpone"].includes(x.id)), dot = [...g.cheese, ...g.creamy.filter(x => ["ricotta", "cottage_cheese", "cream_cheese"].includes(x.id))], end = [...g.creamy.filter(x => !whisk.includes(x) && !dot.includes(x)), ...g.sauce];
      return {
        prep: [say(g.firm, "Slice ", " thin."), say([...g.mid, ...g.late.filter(x => !WHOLE.has(x.id))], "Cut ", " into small pieces.")],
        heat: [first.length ? `Fry ${the(first)} in ${oil(g, "butter or oil")} until soft${g.firm.length ? ", 12 to 15 minutes" : ""}.` : `Heat ${oil(g, "butter or oil")} in a pan.`, say(then, "Add ", wet ? " and cook down to a thick sauce, about 10 minutes." : " and cook until soft."), say(g.late, "Add ", " for a minute."),
          wet ? `Make dips in the sauce and crack in the eggs.${dot.length ? " Scatter over " + the(dot) + "." : ""} Cover and cook until the whites are set, 5 to 8 minutes.` : `Whisk the eggs with ${whisk.length ? the(whisk) + " and " : ""}salt and pour them over.${dot.length ? " Scatter over " + the(dot) + "." : ""} Cook on a low heat with a lid on until just set.`],
        balance: [end.length ? `Serve with ${juice(end)}.` : "", g.acid.length ? `A few drops of ${juice(g.acid).slice(4)} on top lift it.` : g.sour ? "" : "A few drops of lemon or vinegar on top lift it."],
        top: [...g.herb, ...g.crunch, ...g.bits, ...g.raw, ...g.dust], serve: wet ? "Eat it from the pan." : "Cut it into wedges.", firm: g.firm.length > 0, wet,
      };
    } },
  toast: { name: "Toast", min: 10, stars: w("walnut pistachio hazelnut sesame pumpkin_seeds bread rye_bread avocado egg tomato mushroom cremini_mushrooms ricotta goatcheese cream_cheese cottage_cheese butter honey fig radish chives mozzarella basil hummus garlic oliveoil chili mascarpone strawberry pear blue_cheese anchovy cucumber feta white_beans cannellini_beans butter_beans banana peanut"), no: w("rice brown_rice quinoa couscous millet barley farro polenta oats coconut curry garam_masala turmeric soy fish_sauce oyster_sauce miso nori wasabi lemongrass tofu tempeh potato sweetpotato red_potato pumpkin butternut_squash parsnips turnip daikon kohlrabi cauliflower brussels_sprouts lentil mung_beans edamame bamboo_shoots bok_choy okra cream ketchup"), fruit: w("fig pear apple strawberry banana peach raspberry blueberries blackberries cherry plum apricot grapes"),
    real: g => g.mid.length + g.late.length + g.raw.length + g.egg.length + g.cheese.length + g.creamy.length + g.fruit.length + g.pulse.length > 0,
    cook(g) {
      const bread = g.bits.filter(x => BREADS.has(x.id)), fresh2 = x => ["tomato", "carrot", "fennel"].includes(x.id), pan = [...g.firm, ...g.mid, ...g.onions, ...g.pulse, ...g.late].filter(x => !fresh2(x)), rub = pan.some(x => part[x.id] !== "aroma") ? [] : g.sharp.filter(x => x.id === "garlic"), more = [...g.sharp.filter(x => !rub.includes(x)), ...g.bloom, ...g.woody];
      const cold = [...[...g.firm, ...g.mid].filter(fresh2), ...g.raw, ...g.fruit], drip = [...(pan.length ? [] : g.fat.filter(x => x.id !== "butter")), ...g.sauce, ...g.acid], spread = [...(pan.length ? [] : g.fat.filter(x => x.id === "butter")), ...g.creamy];
      return {
        prep: [say([...pan.filter(x => !WHOLE.has(x.id) && part[x.id] !== "pulse"), ...cold.filter(x => !WHOLE.has(x.id))], "Slice "), say(more, "Chop ")],
        heat: [pan.length ? `Fry ${the(pan)} in ${oil(g)} until soft and browned${more.length ? ", then add " + the(more) + " for the last minute" : ""}.` : "", g.egg.length ? "Fry the eggs." : "", bread.length ? `Toast ${the(bread)} until golden.` : "Toast thick slices of bread until golden.", say(rub, "Rub the hot toast with the cut side of ")],
        balance: [say(spread, "Spread the toast with "), !pan.length && more.length ? say(more, "Scatter over ") : ""],
        top: [...pan, ...cold, ...g.egg, ...g.cheese, ...g.crunch, ...g.bits.filter(x => !bread.includes(x)), ...g.herb, ...g.dust], drip, serve: "Eat it while the toast is still crisp.", pan: pan.length > 0,
      };
    } },
  sweet: { name: "Dessert", min: 10, stars: w("walnut pecans cashew peanut coconut_old basil balsamic strawberry raspberry chocolate vanilla honey banana peach fig ricotta mascarpone cream yoghurt cherry blueberries blackberries hazelnut almond pistachio mint apple pear cinnamon rhubarb plum apricot maple_syrup oats passion_fruit kiwi melon mango pineapple brown_sugar cocoa coconut"), dark: DARK,
    only: w("honey maple_syrup brown_sugar vanilla chocolate cocoa coffee cinnamon star_anise nutmeg clove allspice pepper ginger chili mint basil lemon lime lemon_zest orange_zest butter thyme rosemary goatcheese ricotta yoghurt cream mascarpone cream_cheese creme_fraiche cottage_cheese coconut tahini balsamic"),
    real: g => g.fruit.length > 0 || g.bits.some(x => x.id === "chocolate") || g.creamy.length && (g.sauce.some(x => SWEETEN.has(x.id)) || g.dust.length + g.crunch.length > 0),
    cook(g) {
      const rhubarb = g.fruit.filter(x => x.id === "rhubarb"), fruit = g.fruit.filter(x => x.id !== "rhubarb"), oats = g.crunch.filter(x => x.id === "oats"), choc = g.bits.filter(x => x.id === "chocolate"), sweet = g.sauce.filter(x => SWEETEN.has(x.id));
      const cream = g.creamy.filter(x => x.id === "cream"), soft = g.creamy.filter(x => x.id !== "cream"), warm = g.fat.length > 0 && fruit.length > 0, spice = [...g.bloom, ...g.sharp, ...g.woody], mousse = choc.length && cream.length;
      const into = [...(rhubarb.length ? [] : sweet), ...g.sauce.filter(x => !SWEETEN.has(x.id)), ...g.acid, ...g.dust.filter(x => x.id !== "cocoa" || g.creamy.length)], dustTop = g.dust.filter(x => !into.includes(x));
      return {
        prep: [say(fruit.filter(x => !WHOLE.has(x.id)), "Cut ", " into bite-size pieces."), say(rhubarb, "Cut ", " into short lengths. Throw away any leaves: they're poisonous.")],
        heat: [say(rhubarb, "Simmer ", ` with ${sweet.length ? the(sweet) : "2 spoons of sugar"} and a splash of water until soft, 8 to 10 minutes. It has to be cooked.`),
          oats.length ? (g.fat.length ? `Fry the oats in ${the(g.fat)} until golden and crisp, then tip them out.` : "Toast the oats in a dry pan until golden.") : "",
          warm ? `Warm ${the(fruit)} in ${oats.length ? "the same pan" : the(g.fat)}${spice.length ? " with " + the(spice) : ""} until soft and glossy, about 5 minutes.` : fruit.length && !rhubarb.length && !choc.length && !oats.length ? "No heat needed." : "",
          choc.length ? `Melt ${the(choc)} gently in a bowl over hot water. Don't let it get too hot.` : "", !warm && !fruit.length && g.fat.length ? say(g.fat, "Melt ") : ""],
        balance: [cream.length ? `Whip the cream${into.length && !soft.length ? " with " + juice(into) : ""} until it just holds its shape.` : "", mousse ? `Let ${the(choc)} cool a little, then fold it into the cream.` : "",
          into.length && soft.length ? `Stir ${juice(into)} into ${the(soft)}.` : into.length && !cream.length ? (g.fruit.length ? `Toss ${the(g.fruit)} with ${juice(into)}.` : `Stir in ${juice(into)}.`) : "", !warm && spice.length ? `Add a little of ${the(spice)}${fruit.length ? " to the fruit" : ""}.` : ""],
        base: g.creamy.length ? `Spoon ${mousse && !soft.length ? "it" : the(mousse ? soft : g.creamy)} into bowls${g.fruit.length ? " and add " + the(g.fruit) : ""}.` : g.fruit.length ? `Put ${the(g.fruit)} in bowls.` : "",
        top: [...(mousse ? [] : choc), ...g.crunch, ...g.cheese, ...g.herb, ...dustTop], serve: g.creamy.length + g.fruit.length ? "" : "Serve in small bowls or glasses.", warm, rhubarb: rhubarb.length > 0, choc: choc.length > 0,
      };
    } },
};
for (const x of changes.add) for (const d of x.dishes ?? []) { DISHES[d].stars.push(x.id); if (x.part === "fruit") DISHES[d].fruit?.push(x.id); }
export const fitsDish = (id, d) => {
  if (!d) return true;
  const D = DISHES[d], p = part[id];
  if (D.only) return D.only.includes(id) || p === "fruit" || (p === "crunch" && id !== "nori");
  if (DARK.includes(id)) return !!D.dark?.includes(id);
  if (D.no.includes(id)) return false;
  return p !== "fruit" || D.allFruit || D.fruit.includes(id);
};
// Is there one dish that takes this ingredient and all of these? A wild card has to pass this: surprising, but cookable.
// A wild card is not an everyday thing, and one dish can hold it together with what is picked.
const EVERYDAY = setOf("tomato potato red_potato egg onion red_onion garlic parsley basil bread peas mushroom corn carrot cabbage red_cabbage rice lemon butter dill coriander oregano paprika vinegar red_wine_vinegar apple_cider_vinegar sherry_vinegar tarragon_vinegar ketchup mayonnaise celery_leaf pepper yellow_bell_pepper kidney_beans chickpea");
export const cooksWith = (id, ids) => !/oil$/.test(id) && !EVERYDAY.has(id) && Object.keys(DISHES).some(d => fitsDish(id, d) && ids.every(j => fitsDish(j, d)));
// How much a filter lifts an ingredient in the ranking.
export const lift = (id, c, d) => (c && CUISINES[c].ids.includes(id) ? 0.14 : 0) + (d && DISHES[d].stars.includes(id) ? 0.14 : 0);

// Dishes people know. Each group in `need` is satisfied by any one of its ids. The first group is the heart of the dish: without it,
// the name isn't even mentioned. One other group may be missing, and then the page offers to add it.
export const CLASSICS = [
  ["Caprese", "salad", "tomato mozzarella basil"], ["Greek salad", "salad", "feta tomato cucumber oregano|black_olives|red_onion", "green_bell_pepper red_bell_pepper"], ["Waldorf-style salad", "salad", "apple walnut mayonnaise|yoghurt|creme_fraiche"], ["Tabbouleh-style salad", "salad", "parsley couscous|quinoa tomato lemon|mint"],
  ["Beetroot and goat cheese salad", "salad", "beetroot goatcheese walnut|hazelnut"], ["Watermelon and feta salad", "salad", "watermelon feta mint|basil|lime"], ["Fattoush", "salad", "bread cucumber tomato sumac|mint"], ["Panzanella", "salad", "bread tomato basil|red_onion|cucumber"], ["Potato salad", "salad", "potato|red_potato mustard|mayonnaise|creme_fraiche dill|chives|red_onion|spring_onion|radish|egg"],
  ["Pasta al pomodoro", "pasta", "tomato garlic basil"], ["Pasta alla norma", "pasta", "aubergine tomato ricotta|basil"], ["Puttanesca", "pasta", "tomato capers anchovy|black_olives"], ["Pasta al limone", "pasta", "lemon parmesan butter|cream"], ["Aglio e olio", "pasta", "garlic chili oliveoil"], ["Creamy mushroom pasta", "pasta", "mushroom|porcini_mushrooms|cremini_mushrooms cream|mascarpone parmesan|thyme|garlic"], ["Pasta with pesto", "pasta", "pesto parmesan|green_beans|peas|tomato|zucchini"],
  ["Mapo-style tofu", "stirfry", "tofu chili ginger|garlic soy|miso"], ["Kung pao-style stir-fry", "stirfry", "peanut|cashew chili soy +tofu|tempeh|broccoli|red_bell_pepper|zucchini|green_beans|cauliflower|aubergine"], ["Fried rice", "stirfry", "rice|brown_rice egg soy", "peas carrot corn"], ["Miso aubergine", "tray", "aubergine miso sesame|honey|ginger"],
  ["Dal", "curry", "lentil|mung_beans turmeric|cumin|curry|garam_masala ginger|garlic|onion"], ["Aloo gobi", "curry", "potato cauliflower turmeric|cumin|curry|garam_masala"], ["Chana masala", "curry", "chickpea tomato garam_masala|cumin|curry"], ["Saag", "curry", "spinach ginger|garlic garam_masala|cumin|curry"], ["Coconut curry", "curry", "coconut lime|lemongrass ginger|chili|curry +tofu|tempeh|chickpea|sweetpotato|pumpkin|butternut_squash|cauliflower|spinach|aubergine|broccoli|potato|carrot|green_beans|red_bell_pepper|zucchini|bok_choy|lentil|peas|mushroom"], ["Chili sin carne", "curry", "kidney_beans|blackbean|pinto_beans tomato chili|cayenne|paprika cumin|cocoa|chocolate|onion", "corn red_bell_pepper green_bell_pepper kidney_beans blackbean pinto_beans"],
  ["Leek and potato soup", "soup", "leek potato cream|butter|creme_fraiche"], ["Tomato soup", "soup", "tomato onion|garlic cream|basil"], ["Borscht", "soup", "beetroot cabbage|green_cabbage|red_cabbage dill|creme_fraiche", "potato carrot"], ["Miso soup", "soup", "miso tofu spring_onion|nori|shiitake_mushrooms"], ["Minestrone", "soup", "white_beans|cannellini_beans|kidney_beans tomato carrot|zucchini|kale|savoy_cabbage", "carrot zucchini kale savoy_cabbage potato green_beans peas"], ["Pumpkin soup", "soup", "pumpkin|butternut_squash ginger|coconut|cream onion|garlic|chili"],
  ["Carrot and ginger soup", "soup", "carrot ginger onion|coconut|orange|garlic"], ["Lentil soup", "soup", "lentil carrot|tomato onion|garlic|cumin"], ["Mushroom soup", "soup", "mushroom|cremini_mushrooms|porcini_mushrooms cream|creme_fraiche thyme|onion|garlic|leek"], ["Pea and mint soup", "soup", "peas mint leek|onion|cream|creme_fraiche"],
  ["Roast cauliflower with tahini", "tray", "cauliflower tahini lemon|pomegranate"], ["Rosemary potatoes", "tray", "potato|red_potato rosemary garlic|oliveoil"], ["Honey roast carrots", "tray", "carrot honey cumin|thyme|butter"], ["Ratatouille", "tray", "aubergine zucchini tomato", "red_bell_pepper yellow_bell_pepper green_bell_pepper"],
  ["Black bean tacos", "tacos", "blackbean lime avocado|coriander|corn"], ["Margherita", "pizza", "tomato mozzarella basil"], ["Fig and goat cheese flatbread", "pizza", "fig goatcheese|blue_cheese honey|arugula|rosemary"], ["Potato and rosemary pizza", "pizza", "potato|red_potato rosemary mozzarella|ricotta|creme_fraiche"],
  ["Poke-style bowl", "bowl", "rice|brown_rice avocado|cucumber soy edamame|mango|sesame"], ["Chickpea and tahini bowl", "bowl", "chickpea tahini lemon|garlic"], ["Polenta with mushrooms", "bowl", "polenta mushroom|cremini_mushrooms|porcini_mushrooms|portobello_mushroom parmesan|butter|thyme|garlic"], ["Hummus bowl", "bowl", "hummus cucumber|carrot|tomato lemon|oliveoil|parsley"],
  ["Shakshuka", "eggs", "egg tomato cumin|paprika|red_bell_pepper|chili"], ["Spanish tortilla", "eggs", "egg potato onion"], ["Spinach and feta frittata", "eggs", "egg spinach feta"], ["Mushroom omelette", "eggs", "egg mushroom|cremini_mushrooms butter|chives|thyme|parsley"],
  ["Avocado toast", "toast", "avocado lime|lemon|chili|egg"], ["Bruschetta", "toast", "tomato garlic"], ["Mushrooms on toast", "toast", "mushroom|cremini_mushrooms|portobello_mushroom garlic|thyme|parsley|butter"], ["Beans on toast", "toast", "white_beans|cannellini_beans|butter_beans tomato"],
  ["Strawberries and cream", "sweet", "strawberry cream vanilla|mint"], ["Quick apple crumble", "sweet", "apple oats butter"], ["Chocolate cream with hazelnuts", "sweet", "chocolate cream hazelnut"], ["Peach melba", "sweet", "peach raspberry vanilla|cream|yoghurt|mascarpone"], ["Honey and nut yoghurt", "sweet", "yoghurt honey walnut|pistachio|almond"],
  ["Strawberries with balsamic", "sweet", "strawberry balsamic basil|mint"], ["Rhubarb compote", "sweet", "rhubarb strawberry|vanilla|ginger|orange|yoghurt|cream|honey"],
].map(([name, dish, need, also = ""]) => ({ name, dish, need: w(need).map(g => g.replace("+", "").split("|")), also: also.split(" "), show: w(need).filter(g => g[0] === "+").flatMap(g => g.slice(1).split("|")) })); // +: needed, and named in the title

// The wheel. Salt isn't on it: anyone can add salt. "Nutritious" is protein, fibre and vegetables, not fat.
export const WHEEL = ["sweet", "sour", "bitter", "umami", "crunchy", "nutritious"];
const NEEDS = ["nutritious", "sour", "umami", "crunchy", "sweet"];
const FEEDS = { pulse: 4, protein: 4, grain: 3, hard: 3, soft: 3, crunch: 3, cheese: 2, raw: 2, fruit: 2 }, FEEDS_MORE = Object.fromEntries([...w("kale spinach broccoli peas edamame lentil chickpea tofu tempeh brussels_sprouts").map(i => [i, 4]), ...w("tahini hummus yoghurt avocado cottage_cheese").map(i => [i, 3]), ...w("nori coconut_old").map(i => [i, 1])]);
export const feeds = id => FEEDS_MORE[id] ?? FEEDS[part[id]] ?? 0;
export const tasteOf = x => [x.taste[0], x.taste[1], x.taste[3], x.taste[4], x.taste[6], feeds(x.id)];
// In a pot, a pan sauce or the oven a vegetable goes soft. Its crunch only counts where it stays raw or is fried fast.
const SOFT_DISH = setOf("soup curry pasta eggs pizza tray toast");
export const tasteIn = (x, d) => { const t = tasteOf(x); if (SOFT_DISH.has(d) && ["hard", "soft", "pulse"].includes(part[x.id])) t[4] = Math.min(t[4], 1); return t; };
// What the picked ingredients taste of together: the strongest one counts, as in rank(). Two nutritious ones feed you better than one.
// dish: the dish they are heading for, if known. why: one line on what makes the mix work.
export function flavour(items, dish = "") {
  const each = items.map(x => tasteIn(x, dish)), have = WHEEL.map((_, d) => Math.max(0, ...each.map(t => t[d])));
  if (each.filter(t => t[5] >= 3).length > 1) have[5] = Math.min(5, have[5] + 1);
  const strong = have.slice(0, 5).map((v, d) => [v, d]).filter(([v]) => v >= 3).sort((a, b) => b[0] - a[0]).map(([, d]) => WHEEL[d]).slice(0, 3);
  const dessert = items.length > 1 && items.every(x => fitsDish(x.id, "sweet")) && have[0] >= 3; // a dessert doesn't miss umami
  // Sweet is only missed against bitter, and where it can go on top. A dessert doesn't miss umami, and a soup gets it from the stock.
  // Crunch is missed in a salad, a bowl, a soup or a tray roast. Nobody misses it in a pasta, a curry or an omelette, and toast is crunch.
  const want = name => name === "sweet" ? have[0] < 2 && have[2] >= 3 && !["pasta", "soup", "curry", "stirfry", "eggs", "pizza"].includes(dish) : !(dessert && ["umami", "nutritious"].includes(name)) && !(dish === "soup" && name === "umami") && !(name === "crunchy" && ["pasta", "curry", "eggs", "pizza", "toast"].includes(dish)) && have[WHEEL.indexOf(name)] < 2;
  const wants = NEEDS.filter(want).map(name => ({ d: WHEEL.indexOf(name), name })), missing = wants.slice(0, 3); // the wheel shows three at most
  const hot = items.some(x => HOT.has(x.id)), fresh = items.some(x => part[x.id] === "herb"), fed = have[5] >= 4 && !dessert;
  const first = strong.length ? cap(and(strong)) + "." + (fed ? " Nutritious too." : "") : fed ? "Mild, but nutritious." : "Mild and quiet so far.";
  return { have, missing, wants, text: join(first, hot && fresh ? "It has heat and fresh herbs." : hot ? "It has some heat." : fresh ? "Herbs make it fresh." : ""), why: why(items) };
}
// Why it works, in one line. The first rule that fits; each names two things on the counter.
function why(items) {
  const best = (f, not) => items.filter(x => x !== not && f(x) > 0).sort((a, b) => f(b) - f(a))[0], t = d => x => x.taste[d] >= 4 ? x.taste[d] : 0, n = x => "the " + word(x);
  const salty = best(t(2)), sweet = best(x => x.taste[2] < 3 ? t(0)(x) : 0, salty), hot = best(x => HOT.has(x.id) ? 1 : 0), cool = best(x => COOL.has(x.id) ? 1 : 0);
  const bitter = best(x => x.taste[3] >= 3 && x.taste[0] < 3 ? x.taste[3] : 0), sweet2 = best(t(0), bitter), fat = best(t(5)), sour = best(t(1), fat), um = best(t(4)), um2 = best(t(4), um);
  if (sweet && salty) return `Sweet ${word(sweet)} against salty ${word(salty)}: that contrast is the point.`;
  if (hot && cool) return `With ${n(cool)}, the heat of ${n(hot)} stays friendly.`;
  if (bitter && sweet2) return `The sweetness of ${n(sweet2)} softens the bitter ${word(bitter)}.`;
  if (fat && sour) return `The acid in ${n(sour)} cuts through ${n(fat)}.`;
  if (um && um2) return `${cap(word(um))} and ${word(um2)} together: double umami.`;
  return "";
}

// What a dish is worth for these ingredients. inn: what it uses. out: what it leaves out. near: the classic it is, or is one step from.
// real: there is enough for it to be a dish at all. suggest(), advise() and complete() all go by this one score.
const HOME = { stirfry: ["asian"], curry: ["indian", "asian"], tacos: ["mexican"], pasta: ["mediterranean"], pizza: ["mediterranean"], tray: ["middleeast", "nordic", "mediterranean"], salad: ["mediterranean", "middleeast", "nordic"], bowl: ["asian", "mexican", "middleeast"], soup: ["nordic", "asian", "mediterranean"], eggs: ["mediterranean", "nordic"], toast: ["nordic", "mediterranean"] };
const SOLID = setOf("protein pulse hard soft raw fruit grain"), solid = x => SOLID.has(part[x.id]);
function sortOut(inn) {
  const P = p => inn.filter(x => part[x.id] === p), veg = [...P("hard"), ...P("soft")], isLate = x => LATE.has(x.id), ar = P("aroma"), sp = P("spice"), sa = P("sauce");
  return { all: inn, sour: inn.some(x => x.taste[1] >= 3), firm: P("hard"), mid: P("soft").filter(x => !isLate(x)), late: [...veg, ...P("pulse")].filter(isLate), pulse: P("pulse").filter(x => !isLate(x)), tofu: P("protein").filter(x => x.id !== "egg"), egg: P("protein").filter(x => x.id === "egg"), grain: P("grain"),
    onions: ar.filter(x => ONIONS.has(x.id)), sharp: ar.filter(x => !ONIONS.has(x.id)), bloom: sp.filter(x => !DUST.has(x.id)), dust: sp.filter(x => DUST.has(x.id)), woody: P("woody"), herb: P("herb"), fat: P("fat"),
    sauce: sa.filter(x => !ACID.has(x.id)), acid: sa.filter(x => ACID.has(x.id)), creamy: P("creamy"), cheese: P("cheese"), crunch: P("crunch"), fruit: P("fruit"), bits: P("bits"), raw: P("raw") };
}
function rate(id, items, { cuisine, dish } = {}) {
  const D = DISHES[id], inn = items.filter(x => fitsDish(x.id, id)), out = items.filter(x => !inn.includes(x)), ids = new Set(inn.map(x => x.id)), g = sortOut(inn);
  const near = CLASSICS.filter(c => c.dish === id && c.need[0].some(i => ids.has(i))).map(c => ({ name: c.name, need: [...c.need, c.also], show: c.show, miss: c.need.filter(n => !n.some(i => ids.has(i))), extra: inn.filter(x => solid(x) && (!c.need.flat().includes(x.id) || c.show.includes(x.id)) && !c.also.includes(x.id)).length - (c.show.length ? 1 : 0) }))
    .filter(c => c.miss.length === 0 || (c.miss.length === 1 && c.need.length >= 4)).sort((a, b) => a.miss.length - b.miss.length || b.need.length - a.need.length || a.extra - b.extra)[0];
  const real = inn.length > 1 && !!D.real(g) && out.length <= (items.length > 5 ? 2 : 1) && out.length < inn.length;
  const score = inn.reduce((s, x) => s + (D.stars.includes(x.id) ? 1 : 0.2), 0) - 1.6 * out.length + (near ? near.miss.length ? 0.6 : 0.7 * (near.need.length - 1) : 0) + (cuisine && HOME[id]?.includes(cuisine) ? 1 : 0)
    - (id === "eggs" && !g.egg.length ? 1.2 : 0) - (id === "toast" && !g.bits.some(x => BREADS.has(x.id)) ? 1.5 : 0) - (id === "curry" && !inn.some(x => CURRY.has(x.id)) ? 1.5 : 0) + (id === "bowl" ? g.grain.length ? 0.5 : -0.5 : 0);
  return { id, score, out, inn, near, real, g, forced: id === dish };
}
// Dishes that are much the same thing to eat. The two alternatives come from other families than the first dish.
const FAMILY = { salad: "cold", bowl: "cold", tacos: "wrap", toast: "bread", pizza: "bread", pasta: "pasta", stirfry: "pan", curry: "pot", soup: "pot", tray: "oven", eggs: "eggs", sweet: "sweet" };
function judge(items, o = {}) {
  const l = Object.keys(DISHES).map(id => rate(id, items, o)).sort((a, b) => b.forced - a.forced || b.real - a.real || b.score - a.score), top = l[0], seen = new Set([FAMILY[top.id]]);
  const first = l.find(r => !r.forced) ?? top, bar = Math.max(1.6, (top.forced ? first.score : top.score) - 2.6);
  return [top, ...l.slice(1).filter(r => r.real && !r.out.length && r.score >= bar && !seen.has(FAMILY[r.id]) && seen.add(FAMILY[r.id])).slice(0, 2)];
}
// The best dishes for what was picked: one, and up to two others that are really different and still good. A chosen dish always comes first.
export function suggest(items, o = {}) { return judge(items, o).map(write); }

// What to leave out. Some people tap everything in their kitchen: then this finds the best dish hiding in there.
// pair(a, b) is the 0..1 match score of two items. Returns null when nothing needs to go.
// Under ten picks only the flavour makers are capped: four vegetables in a tray roast is dinner, four spices is a muddle.
const MOST = 9, CAP = { grain: 1, spice: 3, woody: 2, herb: 3, fat: 2, sauce: 4, creamy: 2, cheese: 2, aroma: 4 }, CAP_FULL = { pulse: 2, protein: 2, hard: 2, soft: 3, raw: 3, crunch: 2, fruit: 2, bits: 2, aroma: 3, herb: 2, sauce: 3, creamy: 1, cheese: 1, fat: 1, woody: 1 };
const TOO_MANY = { grain: "one grain is enough", pulse: "enough beans already", protein: "enough protein already", hard: "enough firm vegetables already", soft: "enough vegetables already", raw: "enough raw greens already", aroma: "enough onion and garlic already", spice: "three spices is plenty", woody: "enough woody herbs already", herb: "enough fresh herbs already", fat: "enough fat already", sauce: "too many sauces", creamy: "enough creamy things already", cheese: "enough cheese already", crunch: "enough crunch already", fruit: "enough fruit already", bits: "enough toppings already" };
export function advise(items, pair, { cuisine, dish } = {}) {
  if (items.length < 4) return null;
  // Every pair once, up front: a whole kitchen of 217 is 23,000 pairs, and each dish below only adds and subtracts.
  const n = items.length, M = new Float32Array(n * n), total = new Float64Array(n), fights = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = pair(items[i], items[j]); M[i * n + j] = M[j * n + i] = p; total[i] += p; total[j] += p; if (p < 0.1) fights.push([i, j]); }
  const trim = d => {
    const drop = [], stars = DISHES[d].stars, sum = Float64Array.from(total), on = new Uint8Array(n).fill(1); let left = n;
    const off = (i, why) => { on[i] = 0; left--; for (let j = 0; j < n; j++) if (on[j]) sum[j] -= M[i * n + j]; drop.push({ x: items[i], why }); };
    items.forEach((x, i) => { if (!fitsDish(x.id, d)) off(i, `doesn't suit ${d === "tacos" ? "tacos" : low(DISHES[d].name)}`); });
    const kept = () => items.filter((_, i) => on[i]), classic = rate(d, kept()).near, core = x => !classic?.miss.length && classic?.need.some(g => g.includes(x.id));
    const worth = i => { const x = items[i]; return (stars.includes(x.id) ? 0.5 : 0) + (part[x.id] === "grain" && ["curry", "bowl", "stirfry"].includes(d) ? 1 : 0) + (core(x) ? 1 : 0) + (cuisine && CUISINES[cuisine].ids.includes(x.id) ? 0.2 : 0) + sum[i] / (left - 1 || 1); };
    const out = (from, why) => { let worst = from[0]; for (const i of from) if (worth(i) < worth(worst)) worst = i; off(worst, typeof why === "function" ? why(worst) : why); };
    for (const [i, j] of fights) if (left > 3 && on[i] && on[j]) out([i, j], k => "fights with " + low(items[k === i ? j : i].name));
    const capTo = caps => { for (const p of Object.keys(caps)) for (let l; left > 3 && (l = items.flatMap((x, i) => on[i] && part[x.id] === p ? [i] : [])).length > caps[p];) out(l, TOO_MANY[p]); };
    capTo(CAP); if (left > MOST) capTo(CAP_FULL);
    while (left > MOST) out(items.flatMap((_, i) => on[i] ? [i] : []), "the dish is full without it");
    const keep = kept(), r = rate(d, keep, { cuisine });
    return { dish: d, keep, drop, real: r.real, score: r.score + (keep.some(x => feeds(x.id) >= 3) ? 1 : 0) - (n <= MOST ? 0.6 : 0.15) * drop.filter(o => o.why.startsWith("doesn't")).length };
  };
  const ways = (dish ? [dish] : Object.keys(DISHES)).map(trim).filter(t => t.keep.length >= 3 && (t.real || dish)).sort((a, b) => b.score - a.score);
  // Dropping has to be clearly better than the best dish that uses everything.
  const asIs = ways.find(t => !t.drop.length);
  return !ways[0]?.drop.length || (asIs && asIs.score > ways[0].score - 0.5) ? null : ways[0];
}

// Can these be added together? Nothing is dropped again, the recipe uses each of them, and the dish stays the dish.
export function joins(items, adds, pair, { cuisine, dish, aim = dish || judge(items, { cuisine })[0].id } = {}) {
  const more = [...items, ...adds]; if (more.length > MOST) return false;
  const top = judge(more, { cuisine, dish })[0];
  return top.id === aim && adds.every(x => top.inn.includes(x)) && !advise(more, pair, { cuisine, dish }) && !advise(more, pair, { cuisine, dish: aim });
}

// What to add. One slot per missing taste, each with up to three ingredients that fit everything picked, best first.
// Later slots assume the best one of the earlier slots is in, so all the first ones can be added together. Often one slot or none.
// Nothing is offered that the advice would then drop, or that the recipe wouldn't use. Sour, crunch and sweet come from small things
// (a squeeze, a topping), so they never turn the dish into another one; only "nutritious" offers a vegetable, a bean or a grain.
export function complete(items, all, pair, { cuisine, dish } = {}) {
  const have = [...items], slots = [], aim = dish || judge(items, { cuisine })[0].id, salady = ["salad", "bowl", "tacos", "toast"].includes(aim);
  const small = x => !BULK.has(part[x.id]) && (part[x.id] !== "fruit" || aim === "salad" || aim === "sweet"), star = x => DISHES[aim].stars.includes(x.id);
  const role = { nutritious: x => BULK.has(part[x.id]), umami: small, sour: small, sweet: x => part[x.id] === "fruit" || SWEETEN.has(x.id) || x.id === "balsamic" || ONIONS.has(x.id) && SOFT_DISH.has(aim), crunchy: x => star(x) && (["crunch", "bits"].includes(part[x.id]) || salady && part[x.id] === "raw") };
  for (const m of flavour(items, aim).wants) {
    if (have.length >= MOST || slots.length === 3) break;
    const now = flavour(have, aim).wants; if (!now.some(x => x.d === m.d)) continue; // an earlier one already brings it
    const fits = all.filter(x => !have.includes(x) && tasteIn(x, aim)[m.d] >= 3 && role[m.name](x) && fitsCuisine(x.id, cuisine) && fitsDish(x.id, aim)).map(x => {
      const p = have.map(y => pair(x, y)), mean = p.reduce((a, b) => a + b, 0) / p.length;
      return { x, low: Math.min(...p), mean, score: mean + 0.2 * Math.min(...p) + 2 * lift(x.id, cuisine, aim) + 0.03 * x.start + 0.12 * now.filter(o => o.d !== m.d && tasteIn(x, aim)[o.d] >= 3 && role[o.name](x)).length };
    }).filter(o => o.low > 0.3 && o.mean >= 0.46).sort((a, b) => b.score - a.score);
    const options = [];
    for (const o of fits) {
      // With the earlier slots' first picks and without them: never dropped again, used in the recipe, and the dish stays the dish.
      if (joins(items, [...have.slice(items.length), o.x], pair, { cuisine, dish, aim }) && (have.length === items.length || joins(items, [o.x], pair, { cuisine, dish, aim }))) options.push(o.x);
      if (options.length === 3) break;
    }
    if (options.length) { slots.push({ name: m.name, options }); have.push(options[0]); }
  }
  return slots;
}

// What else goes well, when no taste is missing or next to what is: up to three, each another kind of thing, all of them fine together
// with the first pick of every slot. Only small things this dish is known for, or the one a classic lacks. A plate of seven is left alone.
// Oil is in every recipe already, a second cheese or cream is no news, and fruit outside a dessert is a wild card.
const PLENTY = 7, ONE = setOf("cheese creamy fat");
export function extras(items, slots, all, pair, { cuisine, dish } = {}) {
  const top = judge(items, { cuisine, dish })[0], aim = dish || top.id, firsts = slots.map(s => s.options[0]), offered = new Set([...items, ...slots.flatMap(s => s.options)]), out = [];
  if (!top.real) return out;
  const kinds = new Set([...items, ...firsts].map(x => part[x.id])), miss = suggest(items, { cuisine, dish })[0].near?.miss;
  const fits = all.filter(x => !offered.has(x) && x.id !== "oliveoil" && (x.id === miss || DISHES[aim].stars.includes(x.id) && !BULK.has(part[x.id]) && (part[x.id] !== "fruit" || aim === "sweet") && !(ONE.has(part[x.id]) && kinds.has(part[x.id]))) && fitsCuisine(x.id, cuisine) && fitsDish(x.id, aim)).map(x => {
    const p = items.map(y => pair(x, y)), mean = p.reduce((a, b) => a + b, 0) / p.length;
    return { x, low: Math.min(...p), mean, score: mean + (x.id === miss ? 1 : 0) - (kinds.has(part[x.id]) ? 0.25 : 0) + 0.03 * x.start };
  }).filter(o => o.low > 0.3 && o.mean >= 0.6).sort((a, b) => b.score - a.score);
  for (const { x } of fits) {
    if (out.length === 3 || items.length + firsts.length + out.length >= PLENTY) break;
    if (!out.some(y => part[y.id] === part[x.id]) && joins(items, [...firsts, ...out, x], pair, { cuisine, dish, aim }) && joins(items, [x], pair, { cuisine, dish, aim })) out.push(x);
  }
  return out;
}

// One line a cook would say over your shoulder. The first that fits.
const TIPS = [
  [(s, has) => s.fried, "Rice from the day before, kept cold in the fridge, fries best."],
  [(s, has) => has("kidney_beans") || has("white_beans") || has("cannellini_beans"), "Canned beans are already cooked. Only dried ones need the hard boil."],
  [(s, has) => s.id === "salad" && has("kale"), "Rub the kale with the dressing for a minute. It turns soft and sweet."],
  [(s, has) => has("bay_leaf") || has("lemongrass") || has("star_anise"), "Fish out the whole spices and stalks before you serve."],
  [(s, has) => has("aubergine") && ["pasta", "curry", "stirfry", "tacos", "bowl", "eggs"].includes(s.id), "Aubergine drinks oil. Give it a little more when the pan looks dry, and time to go really soft."],
  [(s, has) => (has("mushroom") || has("cremini_mushrooms") || has("shiitake_mushrooms") || has("portobello_mushroom")) && ["pasta", "stirfry", "toast", "eggs", "bowl", "tacos", "salad"].includes(s.id), "Give the mushrooms room and leave them alone at first. Crowded, they steam."],
  [(s, has) => has("tofu") && s.id !== "soup" && s.id !== "curry", "Press the tofu in a clean towel first. Dry tofu crisps, wet tofu sticks."],
  [(s, has) => s.id === "stirfry", "Have everything cut before the pan goes on. After that it takes minutes."],
  [(s, has) => s.id === "pasta", "The starch in the pasta water is what makes the sauce cling."],
  [(s, has) => s.id === "tray", "Give everything room on the tray. Crowded vegetables steam and never brown."],
  [(s, has) => s.id === "soup" && s.blend, "Hot soup spits in a blender. Fill it half way and hold the lid down."],
  [(s, has) => s.id === "curry" && s.bloom, "Spices burn fast. Have the water ready before they go in."],
  [(s, has) => s.id === "eggs" && !s.wet, "Take it off while the middle still wobbles a little. It sets on its own."],
  [(s, has) => has("avocado"), "Cut the avocado last, so it stays green."],
  [(s, has) => has("beetroot"), "Beetroot stains. Cut it last, and rinse the board at once."],
  [(s, has) => s.id === "sweet" && has("strawberry") && !s.warm, "A spoon of sugar on the cut strawberries ten minutes ahead draws out their juice."],
  [(s, has) => s.id === "pizza", "A very hot tray under the dough is what makes the base crisp."],
  [(s, has) => s.id === "tacos", "Warm tortillas bend. Cold ones crack."],
  [(s, has) => s.id === "salad" && s.leaves, "Dress it at the last minute, so the leaves stay crisp."],
];

function write({ id, inn, out, near, g, real }) {
  const D = DISHES[id], c = D.cook(g, near && !near.miss.length ? near.name : ""), has = i => inn.some(x => x.id === i), dry = g.pulse, lentils = dry.filter(x => LENTILS.has(x.id)), beans = dry.filter(x => !LENTILS.has(x.id)), inPot = c.lentils && ["soup", "curry"].includes(id);
  const boiled = ["salad", "bowl", "curry", "tray"].includes(id) ? g.egg : [], toast = id === "sweet" ? g.crunch.filter(x => TOAST.has(x.id)) : inn.filter(x => TOAST.has(x.id)), cooksGrain = g.grain.length > 0 && id !== "soup";
  const prep = join(c.prep, id === "pizza" || id === "salad" || id === "stirfry" || id === "tray" || id === "tacos" || id === "bowl" || id === "toast" ? "" : say([...g.onions, ...g.sharp], "Chop "), id === "salad" ? say(g.sharp, "Chop ", " finely.") : "",
    say(g.tofu, "Pat ", " dry and cut it into cubes."), cooksGrain ? say(g.grain, "Cook ", " as the pack says.") : "",
    say(beans, "Drain and rinse ", beans.some(x => x.id !== "chickpea") ? " from a can. Dried beans aren't safe to eat until they've soaked overnight, boiled hard for 10 minutes and then simmered soft." : " from a can. Dried ones need a night's soak and an hour's boil first."),
    say(lentils, inPot ? "Rinse " : "Boil ", inPot ? "." : " until soft, 20 to 25 minutes, and drain. Or rinse them from a can."),
    boiled.length ? "Boil the eggs for 8 minutes, cool them under the tap and peel." : "", say(toast, "Toast ", " in a dry pan until they smell nutty.".replace("they smell", toast.length === 1 && !word(toast[0] ?? {}).endsWith("s") ? "it smells" : "they smell"))) || "Get everything out and ready.";
  // The last sentence of Balance is about salt, the one taste the wheel leaves to you.
  const salty = inn.filter(x => x.taste[2] >= 4), salt = id === "sweet" ? "Taste. A small pinch of salt makes it taste sweeter." : id === "toast" && inn.every(x => BREADS.has(x.id) || fitsDish(x.id, "sweet")) ? "Taste. A few flakes of salt on top are good here." : id === "soup" && !salty.length ? "Taste before you salt: stock is salty already." : salty.length ? `Taste before you salt: ${the(salty.slice(0, 2))} ${salty.length > 1 || word(salty[0]).endsWith("s") && !["hummus", "couscous", "asparagus"].includes(word(salty[0])) ? "are" : "is"} salty already.` : "Taste, and salt it well: nothing here is salty yet.";
  const besides = ["soup", "eggs", "tray"].includes(id) ? c.top.filter(x => BREADS.has(x.id)) : [], side = [...(c.side ?? []), ...besides]; c.top = c.top.filter(x => !besides.includes(x));
  const topped = c.top.length ? `${id === "pizza" || id === "toast" ? (id === "toast" ? "Pile on " : "Finish with ") : "Top with "}${the(c.top)}.` : "", piled = c.pile ? join(`Fill bowls with ${g.grain.length ? the(g.grain) : "the grain"}${c.pile.length ? ", then " + the(c.pile) + (c.pile.length > 1 ? ", each in its own pile" : "") : ""}.`, c.sauce.length > 1 ? "Spoon the sauce over." : c.sauce.length ? finish(c.sauce) : "") : c.base ?? "";
  const dripped = c.drip?.length ? finish(c.drip, { mix: "together and drizzle it over" }) : "", sided = side.length ? `Serve with ${the(side)}.` : "";
  const steps = [["Prep", prep], ["Heat", join(c.heat) || "No heat needed."], ["Balance", join(c.balance, salt)], ["Finish", join(piled, topped, dripped, sided, sided && id !== "tray" ? "" : c.serve)]];
  // Whatever the dish text above didn't use still gets a place. The dishes are written so that this stays empty; a test checks that.
  const lost = inn.filter(x => !named(steps.map(s => s[1]).join(" "), [x]).length);
  if (lost.length) steps[3][1] = join(say(lost, "Add ", " too."), steps[3][1]);
  // The title: the classic by name if this is it, or the dish with its three main ingredients, the ones you would name at the table.
  const order = ["protein", "pulse", "hard", "soft", "raw", "fruit", "grain", "cheese", "creamy", "woody", "aroma", "herb", "crunch", "bits", "sauce", "spice", "fat"], rank = x => (solid(x) ? 0 : 10) - (D.stars.includes(x.id) && solid(x) ? 1 : 0) + order.indexOf(part[x.id]) / 100;
  const aside = x => side.includes(x) || BREADS.has(x.id) || id === "eggs" && x.id === "egg" || ONIONS.has(x.id) && x.id !== "leek" || part[x.id] === "fat" && x.id !== "butter";
  const mains = [...inn].filter(x => !aside(x)).sort((a, b) => rank(a) - rank(b)), solids = mains.filter(solid), char = mains.filter(x => !solid(x)), nice = char.filter(x => ["cheese", "creamy", "woody", "herb", "crunch"].includes(part[x.id]));
  const lead = solids.length >= 3 ? solids.slice(0, 3) : solids.length === 2 ? [...solids, ...nice.slice(0, 1)] : [...solids, ...char].slice(0, 3);
  const own = near && !near.miss.length && near.extra <= 2, rest = own ? mains.filter(x => solid(x) && (!near.need.flat().includes(x.id) || near.show.includes(x.id))).slice(0, 2) : lead.length ? lead : inn.slice(0, 3);
  const name = own ? near.name : D.name, title = name + (rest.length ? (name.includes(" with ") ? " and " : " with ") + names(rest) : "");
  const cooked = id === "salad" ? [...g.firm, ...g.mid, ...g.late].some(x => !RAW_OK.has(x.id)) || g.tofu.length + g.grain.length + lentils.length + g.egg.length > 0 : id === "toast" ? c.pan : id === "sweet" ? c.warm || c.choc : false;
  const min = Math.max(D.min + (id === "salad" && cooked ? g.firm.some(x => !RAW_OK.has(x.id)) ? 15 : 10 : 0) + (["pasta", "tacos", "bowl", "tray", "curry"].includes(id) && g.firm.length ? 10 : 0) + (id === "eggs" && g.firm.length ? 15 : 0) + (id === "eggs" && c.wet ? 10 : 0) + (id === "soup" ? c.long ? 20 : g.firm.length ? 5 : g.mid.length + g.pulse.length + g.grain.length ? 0 : -10 : 0) + (id === "curry" && c.lentils ? 10 : 0) + (id === "tray" && !g.firm.length && !g.mid.length ? -10 : 0) + (id === "toast" && cooked ? 5 : 0) + (id === "sweet" ? c.rhubarb ? 10 : cooked ? 5 : 0 : 0),
    cooksGrain && id !== "pasta" ? g.grain.some(x => SLOW.has(x.id)) ? 45 : 25 : 0, lentils.length && !inPot ? 30 : 0);
  const extra = [id === "curry" && !inn.some(x => CURRY.has(x.id)) ? "curry powder or paste" : "", id === "stirfry" || id === "curry" ? g.grain.length ? "" : id === "curry" ? "rice or bread" : "rice or noodles" : id === "bowl" ? g.grain.length ? "" : "a grain, like rice or quinoa" : id === "eggs" ? g.egg.length ? "" : "eggs" : id === "toast" ? g.bits.some(x => BREADS.has(x.id)) ? "" : "good bread" : D.extra ?? ""].filter(Boolean).join(", and ");
  const s = { id, leaves: c.leaves, fried: c.fried, blend: c.blend, bloom: g.bloom.length > 0, wet: c.wet, warm: c.warm };
  return { id, inn, out, name, time: min + " min", title, lead: own ? [...near.need.map(n => inn.find(x => n.includes(x.id))).filter(Boolean), ...rest].slice(0, 3) : rest, extra, steps, real,
    tip: TIPS.find(([f]) => f(s, has))?.[1] ?? "", skip: out.map(word), near: near ? { name: near.name, miss: near.miss[0]?.[0] ?? null, own } : null };
}

// For the page. The drops grouped by reason, in the order they came.
export const byReason = drop => [...drop.reduce((m, o) => m.set(o.why, [...(m.get(o.why) ?? []), o.x]), new Map())].map(([why, list]) => ({ why, list }));
// Which of these ingredients a step names, in reading order. Longest names first, so "olive oil" isn't also "oil".
export function named(text, items) {
  let t = low(text); const hit = [], esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  for (const x of [...items].sort((a, b) => b.name.length - a.name.length)) {
    const n = low(x.name), i = t.search(new RegExp("(?<![a-zà-ÿ])(" + esc(word(x)) + "|" + esc(n) + "s?)(?![a-zà-ÿ])"));
    if (i >= 0) { hit.push([i, x]); const len = t.slice(i).startsWith(word(x)) ? word(x).length : n.length; t = t.slice(0, i) + "#".repeat(len) + t.slice(i + len); }
  }
  return hit.sort((a, b) => a[0] - b[0]).map(h => h[1]);
}
