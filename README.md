# Make No Mistakes

A fan archive of xQc's AI agent saga from December 2026. One page plays the saga as a stream VOD: a day by day timeline of real X posts and YouTube clips, a chat replay, a phrase leaderboard, a 30 second game and a prompt generator. A second page argues the case against poteto.

Not made by, endorsed by or connected to xQc, OpenAI, xAI or Anthropic. Every post and clip links to its creator.

## Run It Locally

```bash
node scripts/build.mjs
```

```bash
npx wrangler dev --port 8977
```

Open http://localhost:8977. Wrangler serves `dist/` the way the live site does, so `/poteto` works without `.html`.

## Change the Content

1. Edit a file in `data/`. Each file is plain JSON.
2. Run `node scripts/build.mjs` to rebuild `site/js/data.js`, `site/js/data-poteto.js` and `site/js/vod.json`, and to check for missing fields and pictures.
3. Commit and push. The deploy workflow publishes `dist/` to GitHub Pages.

| File | Holds |
|---|---|
| `data/timeline.json` | One sourced event per item, by day |
| `data/tweets.json` | X posts that passed the oEmbed check |
| `data/videos.json` | YouTube clips |
| `data/quotes.json` | xQc lines from caption tracks, with the second they start |
| `data/creators.json`, `data/takes.json` | Articles and takes, sorted into believers and doubters |
| `data/editorial.json` | Agent jobs, chat noise, forge words, game ranks, takeaways, manifesto |
| `data/dead.json` | Embeds the weekly check found missing. The build hides them |

## AI Agents Get Their Own Files

`scripts/agent-files.mjs` runs inside the build. It writes `index.md`, `poteto.md`, `agents.md`, `llms.txt`, `llms-full.txt`, `site.json` and `timeline.json` into `dist/` from the same data as the pages. Never edit those files by hand.

## Share Pages Come From One Template

`/sounds`, `/prompt`, `/receipts` and `/shift` each hold a preview card, then send the visitor to that part of the site. The list is in `scripts/build.mjs` and the template is `site/partials/share.html`. The cards come from `og/card.html`.

## Checks

[CLAUDE.md](CLAUDE.md) lists the commands to run before a commit.

## Two Workflows Keep It Alive

- `deploy.yml` builds and publishes on every push to `main`.
- `embeds.yml` runs every Monday. It checks each post and video and hides the dead ones.

## Put It on a Subdomain

See `DEPLOY.md`.
