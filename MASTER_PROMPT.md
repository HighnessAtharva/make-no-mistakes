# Make No Mistakes Master Prompt

This file turns the original voice note into a brief an agent can build from. Use it to rebuild the site, extend it, or brief a new agent on the next update.

## What We Are Building

Build a one-page fan archive of xQc's AI agent saga, which ran from 8 December 2026 onward. xQc streamed himself building games by yelling at swarms of AI coding agents. Engineers from OpenAI and xAI joined his calls to coach him. The internet clipped every second of it.

The page has one job: make a visitor who saw one clip watch the whole saga, then share the link. Every fact is real and sourced. The tone is unhinged chat energy. The delusion lives in the tone and never in the facts.

## Who It Is For

- A viewer who saw one clip on X and wants the rest.
- A developer who wants to know whether yelling at agents works.
- A chatter who wants a quote card or a game score to post.

They arrive on a phone, late at night, from an X post or a Discord link. They give the page 8 seconds.

## The Core Interface

The site behaves like a stream VOD with chat replay.

1. **Hero.** A wall of live "agents" types behind the headline MAKE NO MISTAKES. A visitor can click any agent to fire it, and the tally strip counts every firing.
2. **The VOD.** A sticky scrubber shows one bar per day, sized by how hot that day was. Each day holds the sourced events, then the X posts and YouTube clips from that day.
3. **Chat replay.** A side panel fills with chat as the visitor scrolls. Real posts from that day appear as quoted lines that link to the source. Emote noise is marked as simulated.
4. **The dictionary.** A leaderboard of his most repeated phrases, counted from the transcripts. Quote cards open the clip at the exact second.
5. **The sweatshop shift.** A 30 second game. Fire the broken agents, keep the working ones, get a rank, post it to X.
6. **The prompt forge.** Pick a job, the elite rendering words and a threat. The page writes an xQc-grade prompt to copy.
7. **The council.** Believers on one side, doubters on the other, each with a link to their take.
8. **What it tells us.** Five plain takeaways.
9. **The manifesto.** Nine lines that light up as you scroll.
10. **The poteto page.** A separate page that argues, with receipts, why poteto was wrong and xQc is the GOAT.

## Rules for the Content

1. Every event, quote and take carries a source URL. A claim with no source does not ship.
2. Mark a disputed fact as contested on the page.
3. Every X post must pass the public oEmbed check before it ships.
4. Every xQc quote comes from a caption track, with the video id and the second it starts.
5. No duplicate clips. One clip appears once, on the day it happened.
6. Take posts from at least 15 different accounts so the page is a crowd and never one voice.
7. Quote at most a short line from any article. Link to the rest.

## Rules for the Design

1. Dark cobalt void, a red tally light for heat, lime only for chat hype.
2. Big Shoulders Display for the shouting, Atkinson Hyperlegible Next for reading, JetBrains Mono only inside agent terminals.
3. Tweet and video embeds load on click, so the page stays fast on a phone.
4. Every animation has a reduced-motion version.
5. No SaaS template parts: no floating product card, no two-button hero over off-white, no eyebrow labels.

## How the Work Was Split Across Agents

1. **The X miner** found and verified the posts, then wrote `data/tweets.json`.
2. **The YouTube miner** found the clips, pulled caption tracks and wrote `data/videos.json` and `data/quotes.json`.
3. **The historian** built the day by day story with sources and wrote `data/timeline.json`, `data/creators.json` and `data/takes.json`.
4. **The builder** wrote the page, the game, the forge and the build script.
5. **The maintainer** is the scheduled GitHub Action that checks every embed each week and hides the dead ones.

## Twenty Ideas to Push It Further

The first eight shipped in version one. The rest are next.

**Shipped**

1. Fire-an-agent hero with a global firing counter in the tally strip.
2. VOD scrubber with a heat bar per day.
3. Chat replay that reacts to the day on screen.
4. Phrase leaderboard counted from real transcripts.
5. Quote cards that open the clip at the exact second.
6. The 30 second sweatshop game with a share-your-rank post.
7. The prompt forge built from the dictionary of rendering words.
8. A separate poteto page.

**Next**

9. A share card generator that renders any quote as a 1200 by 630 image for X.
10. A live token bill counter that adds up the reported spend day by day.
11. A "who joined the call" wall that shows every engineer who coached him, with their post.
12. A soundboard of his ten loudest lines, each clipped to under 5 seconds.
13. A daily auto-update: an Action that searches X each morning and opens a pull request with new posts to review.
14. A vote button on each day, "W day" or "L day", stored in a free key-value store.
15. A leaderboard of game scores, with names, kept for 7 days.
16. Light easter eggs: type "learn more words" anywhere and the page swaps every heading for a rendering term.
17. A mobile vertical mode that plays the saga as swipeable story cards.
18. An embed of the page itself, so streamers can put the timeline on screen while they react.
19. A "prompt like xQc" browser extension idea, shipped as a joke download page with no real download.
20. An end-of-saga recap video built from the timeline data with the video skill.

## Where It Lives

- Code: `HighnessAtharva/make-no-mistakes` on GitHub.
- Data: the `data/` folder. Edit the JSON, push, and the site rebuilds.
- Site build: `node scripts/build.mjs` writes `site/js/data.js` and the `dist/` folder.
