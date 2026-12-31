# Plant Jammer

Tap what you've got. Everything else lines up by how well it goes with it. The app tells you what's missing in the taste and what to leave out, then gives you a recipe.

**Try it:** https://plantjammer.vercel.app

It's one small web app of about 1 MB. There's no server behind it and no AI running when you cook. Open it once and it works without internet. What you pick stays on your phone.

The live version counts how often it's opened, with Vercel Web Analytics and no cookies. That code is only added when Vercel builds the app, so your own copy counts nothing unless you host it there and switch Web Analytics on.

Plant Jammer was a startup from 2016 to 2022. This version was built with Claude in one evening in December 2026.

## Take it

It's yours to use, change, sell or build on, under the [MIT licence](LICENSE). The fonts have their own open licence, see below.

## Run it

You need Node 20 or newer. There's nothing to install for this:

```bash
npm test         # the tests
npm run build    # makes dist/app
npx serve dist/app
```

`dist/app` is plain files, so any web host will do.

`npm install && npm run e2e` walks through the app in real browsers. It needs Playwright and its browsers.

## Make your own version

Keep this as the core and put your changes on top: other ingredients, other colours, your own boxes on the recipe page. See [VARIANTS.md](VARIANTS.md).
Each release has a package you can install: `npm install https://github.com/MiguelitoHaase1/plant-jammer/releases/download/v1.3.2/plant-jammer-1.3.2.tgz`

## Find your way

| File | What's in it |
|---|---|
| `data.mjs`, `more.mjs` | 217 ingredients: seven tastes from 0 to 5, what each one loves and what it fights with. Icons and columns are in `more.mjs` |
| `engine.mjs` | Scores each pair and sorts the list. `pairScores()` is the function to replace if you have better data |
| `cook.mjs` | Cuisines, dishes, what to add, what to drop, and how the recipe steps are written |
| `page.html` | The whole interface |
| `de.mjs`, `de-names.mjs` | German: one line for each English line, and the ingredient names |
| `index.mjs` | Puts it together as one page, then as an app that installs and works offline. `build.mjs` and `build-pwa.mjs` call it |
| `checks.mjs`, `feedback.js`, `sample-variant.mjs` | For variants: checks, the "Change this app" button, and an example |
| `audit.mjs` | Prints what the app says for 113 kitchens. Run it before and after you change a rule |

## Good to know

- The app speaks English and German. It follows the phone's language, and two flags in the welcome and under the filters switch it. The German was written by Claude too. If a line sounds off, tell us or fix it in `de.mjs`.
- The tastes and pairings were written by Claude from general cooking knowledge. Nobody measured them.
- The recipes are put together by rules. They haven't been test-cooked. Use your own judgement, above all with allergies and food safety.

## Credits

The icons, the lemon and the four columns come from the team behind the first Plant Jammer.

Fonts: [Fraunces](https://github.com/undercasetype/Fraunces) and [Work Sans](https://github.com/weiweihuanghuang/Work-Sans), both under the SIL Open Font License (`pwa/fonts/OFL-*.txt`).
