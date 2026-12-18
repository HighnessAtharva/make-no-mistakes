# Deploy to a Subdomain of atharvashah.com

The repo already deploys itself to GitHub Pages on every push. Pick one of two ways to serve it on your own subdomain. The Cloudflare way is faster and gives you Cloudflare's cache and analytics.

## Pick a Subdomain

1. `makenomistakes.atharvashah.com` is the pick. It is the meme, and people search it.
2. `swarm.atharvashah.com` is short and easy to say on stream.
3. `sweatshop.atharvashah.com` is the funniest, with some brand risk.
4. `generational.atharvashah.com` is the compliment chat keeps repeating.
5. `learnmorewords.atharvashah.com` is the poteto joke.

## Let Cloudflare Pages Build From GitHub

1. Open the Cloudflare dashboard and go to Workers & Pages, then Create, then Pages, then Connect to Git.
2. Pick the repo `HighnessAtharva/make-no-mistakes`.
3. Set the build command to `node scripts/build.mjs` and the output folder to `dist`.
4. Press Save and Deploy. You get a `*.pages.dev` link in about a minute.
5. Open the project, go to Custom domains, and add `makenomistakes.atharvashah.com`. Cloudflare adds the DNS record for you, because atharvashah.com already sits in your account.
6. Every push to `main` now redeploys on Cloudflare too.

## Point Your DNS at GitHub Pages

1. In the repo, go to Settings, then Pages, and set Source to GitHub Actions. The deploy workflow handles the rest.
2. In Cloudflare DNS for atharvashah.com, add a CNAME record. Name: `makenomistakes`. Target: `highnessatharva.github.io`. Proxy status: DNS only (grey cloud).
3. Back in GitHub Pages settings, type `makenomistakes.atharvashah.com` as the custom domain and tick Enforce HTTPS once the certificate is ready.

## Check It Worked

```bash
curl -sI https://makenomistakes.atharvashah.com | head -3
```

A `200` line means it is live.

## Turn On Analytics

Both tools load from `site/js/analytics.js`. Each one stays off until its ID is filled in, and neither loads on localhost.

1. Google Analytics 4: create a GA4 property and a Web data stream for `https://makenomistakes.atharvashah.com`. Copy the Measurement ID (`G-XXXXXXXXXX`) into `GA_ID`.
2. PostHog: create a project and copy the Project API key (`phc_...`) into `POSTHOG_KEY`. Set `POSTHOG_HOST` to the EU host if the project lives in the EU region.
3. Run `node scripts/build.mjs`, commit and push. Deploy takes about 1 minute.
4. Open the live site, click a tab and play a clip. GA4 Realtime and the PostHog Activity view show the visit within a minute.

Custom events sent to both tools: `tab_open`, `clip_play`, `jump_to_day`, `pick_day`, `share`, `copy_link`, `copy_prompt`, `game_start`, `bot_open`, `bot_message`, `outbound_click`, `konami`.

PostHog runs with in-memory persistence, so it sets no cookie. GA4 sets cookies, so add a consent banner before you promote the site to EU readers.
