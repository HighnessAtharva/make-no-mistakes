# Make No Mistakes

A fan archive of xQc's AI agent saga. Plain HTML, CSS and JavaScript, no framework and no npm package. [README.md](README.md) holds the data files and the build. [PRODUCT.md](PRODUCT.md) holds the look and the tone.

xQc is a real person. Quote only lines from `data/quotes.json` and `data/sounds.json`, and link the source. Never write a line in his name.

## Run These Checks Before Every Commit

```bash
npm run build && npm test
```

The other three need a running preview on port 4416, from `npx wrangler dev --port 4416`. They also need Playwright, which this repo does not install. Set `PLAYWRIGHT_FROM` to the `package.json` of a project that has it.

```bash
npm run gate && npm run test:site && npm run speed
```

`npm run speed` loads the pages as a mid-range phone and fails over the limits in `speed.budget.json`. The shared scripts come from `backup-config/agent-kit`. Edit them there first, then copy them here.

## Keep the Site Fast and Cheap

1. Keep the first load under the budget. Raise a limit only when the feature is worth it, and write the reason in the `why` field.
2. Add no third-party script, font or tracker. Three exceptions exist. The Substack widget loads after a click. The Tally form on `/lucky-draw` loads after a visitor pastes a link. `site/js/analytics.js` loads Google Analytics by default and honors the off switch.
3. Run `bash scripts/shrink-pictures.sh` after you add a post with a picture, then commit `site/media/t` and `site/media/m`. The build stops when a small copy is missing. It needs `cwebp` and `magick` on this Mac.
4. Give a changed picture, sound or font a new name. Browsers keep pictures and sounds for 30 days and fonts for a year. `scripts/agent-files.mjs` sets this.
5. Keep `js/data.js` small, because the first screen waits for it. The timeline, posts and clips live in `js/vod.json`, which loads when a visitor gets near them.
6. Draw a section the first time it opens, through the `lazy` map in `site/js/app.js`.
7. Stop every animation, timer and sound loop when it leaves the screen or the tab is hidden. Animate `transform` and `opacity` only.

## Keep Search Engines and AI Agents Current

1. The build writes `sitemap.xml`, `llms.txt`, `agents.md`, the Markdown copies and the share pages. Never edit them by hand.
2. Commit `page-dates.json`. It holds the true date of each page, and a date moves only when the words change.
3. Never rename or delete a public address without a redirect. `/sounds`, `/prompt`, `/receipts` and `/shift` are in posts on X.
4. The launcher tells Bing and the other IndexNow engines after each publish. Google reads the sitemap on its own.

## Keep the Newsletter and the Share Loop Quiet

1. The newsletter sits in the footer of both pages. One quiet line also shows after a finished shift and after a copied or shared prompt. Never add a popup or a box in the middle of a task. Say it is not about xQc.
2. Every share goes through `site/js/pass.js`. A new thing to share calls `wirePass`, and never builds its own X link.
3. A shared link opens the same thing: `/shift#3500`, `/prompt#0-1.4-2-1`, `/sounds#pause-it`, `/receipts#2026-12-13`.
4. Offer the shoutout only for the visitor's own work, which means the game and the prompt.
5. Load nothing from X or Substack before a click.
6. The build writes `/lucky-draw` from `src/follow-draw/`. Those files are copies of `backup-config/agent-kit/follow-draw`, so edit them there first. The `FOLLOW_CHANNELS` line in `follow-links.js` picks the channels. The tiles are in `scripts/build.mjs`, and the look is in `site/css/lucky-draw.css`.

## Tell Visitors About Their Data

1. Keep `/privacy` and `/terms` true. Edit `site/privacy.src.html` and `site/terms.src.html` in the same commit as any code that stores or sends data, and move the date on the page.
2. Link both pages in the footer of every page. Google Analytics runs by default, with an off switch at `/privacy#choice`. Never add a consent popup.
3. Cloudflare adds its load speed count outside this repo. The switch does not stop it, and the notice says so.
4. Add Instagram to the notice when `data/instagram.json` gets its first post. A test fails until you do.
