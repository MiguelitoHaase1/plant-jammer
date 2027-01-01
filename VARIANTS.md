# Variants

A variant is your own Plant Jammer: this core as a package, with your changes on top. The core stays as it is, so you can take a newer one later.

```js
import { buildApp } from "plant-jammer";
buildApp({ out: "dist", variant: { name: "My Jammer", css: ":root{--mint:#FFD166}" } });
```

`sample-variant.mjs` uses everything below once. Everything is optional.

| Field | What it does |
|---|---|
| `name`, `short`, `color` | Title, name on the home screen, colour of the phone's bar (`#RRGGBB`) |
| `data` | `{ add, change, remove }`: ingredients, see below |
| `css` | Goes last, so it wins. Colours are variables: `--mint --pale --deep --teal --ink --soft`, columns `--c0` to `--c3` |
| `js` | A module script that runs after the app. It uses `window.PlantJammer`, below |
| `patches` | `[{ find, replace, why }]` on the page's text, for what no hook reaches. Each must match exactly once, or the build stops |
| `welcome` | `{ title, text, wishes }`: the words of the welcome that comes with the button, plain text. `wishes`: one to three things to ask for. They fill the box when tapped |
| `feedback` | `{ url, login }`: turns on the "Change this app" button and the welcome that introduces it. Your server answers at `url`; the calls are listed at the top of `feedback.js`. People can also talk: that needs `microphone=(self)` if your server sends a Permissions-Policy |

## Ingredients

```js
data: {
  add: [{ id: "halloumi", name: "Halloumi", taste: [0, 1, 5, 0, 2, 4, 0], column: "top", part: "cheese", like: "feta",
          start: 4, meta: "Squeaky and salty.", loves: ["tomato", "mint"], clashes: [], cuisines: ["middleeast"], dishes: ["salad"] }],
  change: { tomato: { meta: "The best one." } },
  remove: ["walnut"],
}
```

- `taste`: sweet, sour, salty, bitter, umami, fat, crunch, each 0 to 5. `column`: `bulk`, `splash`, `boost` or `top`.
- `part` decides how it is cooked. Pick the honest one, because safety hangs on it: `pulse` brings the warning about dried beans. The list is
  `PARTS` in `cook.mjs`, cuisines are `CUISINES`, dishes are `DISHES`.
- `icon`: one `<g>…</g>` of shapes in 152 by 152 that uses `currentColor`. Or `like`: borrow the icon of another ingredient.
- `change` takes `name`, `taste`, `start`, `meta`, `loves`, `clashes` and `column`.
- Mistakes stop the build with one message that names them all.

## window.PlantJammer

- `slot(name, state => …)`: fill an empty place. Give back an element, text (shown as plain text) or `null` for nothing. It's asked again at every change.
  Places: `bar` (top bar), `pick-top`, `pick-bottom`, `flavour-top`, `flavour-bottom`, `recipe-top`, `recipe-ingredients`, `recipe-steps`, `recipe-bottom`.
- `alter("recipe", (dish, state) => dish)`: change a dish before it's shown: `name`, `title`, `time`, `extra`, `tip`, `steps` (`[[heading, text], …]`).
- `alter("order", (rows, state) => rows)`: change the order of the ingredients, or leave some out.
- `onDraw(state => …)`: after every change.
- `state()`: `{ page: "pick" | "flavour" | "recipe", picks, cuisine, dish, recipe }`.
- `pick(id)`, `drop(id)`, `clear()`, `open(page)`, `redraw()`, `ingredients`, `ingredient(id)`, `icon(id)`, `el(tag, props, ...children)`.
- `store.get(key, or)`, `store.set(key, value)`: kept on this phone.

A slot or alter that throws is logged and skipped. The app goes on. Don't write into the app's own elements: most are redrawn at every tap.
A variant's page may only run its own scripts and only reach its own address.

## Languages

The app runs in English and in German. German is laid over the finished English page, so your code sees and writes English: `state()`, the recipe and the ids stay the same. In German, your own ingredients keep the name you gave them and the sentence around them is German. Your own texts stay as you wrote them, and so do the welcome of a personal version and the "Change this app" panel. Put `data-as-is` on an element whose text should never be translated.

If you change an English sentence in the core, change its line in `de.mjs` too. A test names every line that has no German.

## An extension: a layer between the core and a variant

`buildApp({ out, variant, extension })`. It holds extras that many people want, each behind a switch the user finds in the welcome and in the settings (the sliders in the top bar).

```js
extension: { css: ".wine{…}", extras: [{ id: "wine", name: "Wine pairing", about: "A wine for every recipe.", icon: '<path d="…"/>', on: true, js: 'PlantJammer.slot("recipe-steps", s => …)' }] }
```

- `on`: how it starts, until someone touches the switch. `icon`: shapes in 24 by 24, drawn with lines.
- `js` gets its own `PlantJammer`, the same as above, that only speaks while the switch is on. So an extra needs no code for being off.
- No patches and no ingredients: an extension only uses hooks, so it can't get in the way of the variant on top of it.

## Checks

```js
import { ruleChecks, serve, journey } from "plant-jammer/checks";
ruleChecks(variant);                       // the cooking and safety rules, with your ingredients in them
await journey(browser, url, { checks });   // a walk through the app in a Playwright browser, then your own checks
```

`checks` is the text of an object with one async function per check. Each starts on a fresh phone and gets `{ app, wait, ok, $, $$ }`:

```js
({ "the wine tip shows": async ({ app, wait, $ }) => { app.pick("tomato"); app.pick("basil"); app.open("recipe"); await wait(() => /Wine/.test($("#plate").textContent)); } })
```

## Versions

The hooks, the slots and the fields above only change with a new major version. The text a patch looks for can change in any version, so keep patches few.
