// A small variant that uses every hook once. The core's tests run on it, and it is a working example.
export const SAMPLE = {
  name: "Sample Jammer", short: "Sample", color: "#FFD166", feedback: { url: "/api/changes", login: "/login" },
  data: {
    add: [{ id: "halloumi", name: "Halloumi", taste: [0, 1, 5, 0, 2, 4, 0], start: 4, meta: "Squeaky and salty.", loves: ["tomato", "mint", "lemon", "watermelon"], column: "top", part: "cheese", like: "feta", cuisines: ["middleeast", "mediterranean"], dishes: ["salad", "tray"] }],
    change: { tomato: { meta: "Mine." } }, remove: ["walnut"],
  },
  css: ":root{--mint:#FFD166}",
  js: `const { slot, alter, onDraw, el, icon, store } = PlantJammer;
slot("pick-top", s => s.picks.length ? null : "Hello from the sample");
slot("recipe-steps", s => s.recipe?.real ? el("p", { textContent: "Wine: something light with " + s.recipe.name }) : null);
slot("flavour-bottom", () => { throw new Error("on purpose"); });
slot("bar", () => icon("tomato"));
alter("recipe", d => ({ ...d, tip: "Taste it first." }));
alter("order", rows => rows);
onDraw(s => store.set("last", s.page));`,
  patches: [{ find: "It all runs on your phone.", replace: "It runs on your phone.", why: "shorter footer" }],
};
