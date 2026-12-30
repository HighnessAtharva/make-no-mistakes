// Builds site/js/data.js, data-poteto.js and vod.json from data/*.json and copies the site into dist/. Needs no npm package.
// Usage: node scripts/build.mjs [--check]
import { askHtml } from "./ask-ai.js";
import { readFileSync, writeFileSync, existsSync, rmSync, cpSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { writeDiscovery } from "./agent-discovery.mjs";
import { writeAgentFiles } from "./agent-files.mjs";
import { datePages } from "./sitemap-dates.mjs";
import { drawHtml } from "../src/follow-draw/render.mjs";
import { channelNames } from "../src/follow-draw/follow-links.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const files = ["timeline", "tweets", "videos", "quotes", "creators", "takes", "editorial"];
const saga = {};
const problems = [];

for (const f of files) {
  const p = join(root, "data", `${f}.json`);
  if (!existsSync(p)) { problems.push(`missing data/${f}.json`); saga[f] = f === "editorial" ? {} : []; continue; }
  try { saga[f] = JSON.parse(readFileSync(p, "utf8")); }
  catch (e) { console.error(`data/${f}.json is not valid JSON: ${e.message}`); process.exit(1); }
}

// de-duplicate by id or url
const dedupe = (arr, key) => { const seen = new Set(); return arr.filter((x) => { const k = x[key] || x.url; if (seen.has(k)) return false; seen.add(k); return true; }); };
saga.tweets = dedupe(saga.tweets, "id");
saga.videos = dedupe(saga.videos, "id");
saga.quotes = dedupe(saga.quotes, "text");
// optional deny list of embeds that died (written by check-embeds.mjs)
const deadPath = join(root, "data", "dead.json");
if (existsSync(deadPath)) {
  const dead = new Set(JSON.parse(readFileSync(deadPath, "utf8")));
  saga.tweets = saga.tweets.filter((t) => !dead.has(t.id));
  saga.videos = saga.videos.filter((v) => !dead.has(v.id));
}
for (const t of saga.tweets) if (!t.id || !t.url || !t.date) problems.push(`tweet missing id/url/date: ${JSON.stringify(t).slice(0, 80)}`);
for (const v of saga.videos) if (!v.id || !v.date) problems.push(`video missing id/date: ${v.title}`);
for (const e of saga.timeline) if (!e.date || !e.title || !(e.sources || []).length) problems.push(`timeline item without date/title/source: ${e.title}`);

// merge the cached X posts (written by scripts/cache_tweets.mjs) so cards render without X's widget
const cachePath = join(root, "data", "tweets_cache.json");
if (existsSync(cachePath)) {
  const cache = JSON.parse(readFileSync(cachePath, "utf8"));
  let hit = 0;
  const decode = (v) => (v == null ? v : v.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" }[e])));
  for (const t of saga.tweets) if (cache[t.id]) {
    const x = structuredClone(cache[t.id]);
    x.text = decode(x.text);
    if (x.quote) x.quote.text = decode(x.quote.text);
    t.x = x; hit++;
  }
  if (hit < saga.tweets.length) problems.push(`${saga.tweets.length - hit} posts have no cache, run node scripts/cache_tweets.mjs`);
}

// optional Instagram posts: [{ "url": "https://www.instagram.com/reel/CODE/", "date": "2026-12-10", "author": "handle" }]
const igPath = join(root, "data", "instagram.json");
saga.instagram = existsSync(igPath) ? JSON.parse(readFileSync(igPath, "utf8")) : [];
// soundboard clips, written by scripts/cut_sounds.py
const sbPath = join(root, "data", "sounds.json");
saga.sounds = existsSync(sbPath) ? JSON.parse(readFileSync(sbPath, "utf8")) : [];

// every picture needs the small copies the page shows
const missing = saga.tweets.flatMap((t) => [t.x?.avatar && ["t", t.x.avatar], ...(t.x?.media || []).filter((m) => m.poster).flatMap((m) => [["t", m.poster], ["m", m.poster]])]).filter(Boolean)
  .map(([dir, p]) => p.replace(/^media\/x\/(.+)\.\w+$/, `media/${dir}/$1.webp`)).filter((p) => !existsSync(join(root, "site", p)));
if (missing.length) { console.error(`${missing.length} small pictures are missing, such as site/${missing[0]}. Run bash scripts/shrink-pictures.sh and commit the result.`); process.exit(1); }

// the page gets only the fields it draws
const slim = ({ id, url, date, category, likes, author_handle, author_name, text, x }) => (x
  ? { id, url, date, category, likes, x: { name: x.name, handle: x.handle, avatar: x.avatar, verified: x.verified, text: x.text, likes: x.likes, replies: x.replies,
      media: (x.media || []).map((m) => ({ type: m.type, poster: m.poster, w: m.w, h: m.h, mp4: m.mp4 ? 1 : undefined })), quote: x.quote ? { ...x.quote, text: (x.quote.text || "").slice(0, 220) } : undefined } }
  : { id, url, date, category, likes, author_handle, author_name, text });
const ranked = [...saga.tweets].sort((a, b) => (b.x?.likes ?? b.likes ?? 0) - (a.x?.likes ?? a.likes ?? 0));
const { poteto, ...editorial } = saga.editorial;
const dayOf = (e) => (e.date || "").slice(0, 10);
const days = [...new Set([...saga.timeline, ...saga.tweets, ...saga.videos, ...saga.instagram].map(dayOf))].filter((k) => k >= "2026-12-01").sort().map((day) => {
  const events = saga.timeline.filter((e) => dayOf(e) === day), drops = [...saga.tweets, ...saga.videos, ...saga.instagram].filter((e) => dayOf(e) === day).length;
  const top = [...events].sort((a, b) => (b.heat || 2) - (a.heat || 2))[0]?.title || "MAKE NO MISTAKES";
  return { day, events: events.length, drops, top, heat: events.reduce((n, e) => n + (e.heat || 2), 0) + drops * 0.8 };
});
const hottest = Math.max(1, ...days.map((d) => d.heat));
for (const d of days) d.heat = (d.heat / hottest).toFixed(2);
const js = (name, text) => writeFileSync(join(root, "site", "js", name), text);
js("data.js", `window.SAGA = ${JSON.stringify({ quotes: saga.quotes, sounds: saga.sounds, editorial, days, tweets: ranked.slice(0, 31).map(slim), xqcVids: saga.videos.filter((v) => /^xqc$/i.test(v.channel || "")).map((v) => v.id) })};\n`);
js("vod.json", JSON.stringify({ timeline: saga.timeline, tweets: saga.tweets.map(slim), videos: saga.videos, creators: saga.creators, takes: saga.takes, instagram: saga.instagram }) + "\n");
js("data-poteto.js", `window.SAGA = ${JSON.stringify({ editorial: { poteto }, tweets: saga.tweets.filter((t) => (poteto?.exhibits || []).some((e) => e.tweet === t.id)).map(slim) })};\n`);
console.log(`data.js: ${saga.timeline.length} events, ${saga.tweets.length} posts, ${saga.videos.length} videos, ${saga.quotes.length} quotes, ${saga.creators.length + saga.takes.length} takes`);
if (problems.length) console.warn("warnings:\n  " + problems.join("\n  "));
if (process.argv.includes("--check") && problems.some((p) => p.startsWith("missing"))) process.exit(1);

// ---- SEO: structured data, a text version of the saga, sitemap, robots ----
const SITE = "https://makenomistakes.atharvashah.com/";
const escH = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tl = [...saga.timeline].sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
const sagaLog = "<ol class=\"foot__logl\">" + tl.map((e) => `<li><time datetime="${e.date}">${e.date}</time> <b>${escH(e.title)}</b> ${escH(e.what)}</li>`).join("") + "</ol>";
const topVids = [...saga.videos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10);
const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": SITE + "#site", url: SITE, name: "Make No Mistakes", description: "A fan archive of xQc's AI agent vibe coding saga." },
    { "@type": "Article", "@id": SITE + "#saga", url: SITE, isPartOf: { "@id": SITE + "#site" },
      headline: "xQc Vibe Coding Saga: Make No Mistakes, Every Clip and Reaction",
      description: "xQc spent 11 days yelling at Claude, Codex and Astra AI agents to build Roblox games. Every clip, post and reaction, day by day.",
      image: SITE + "og.png", datePublished: "2026-12-18", dateModified: "%CHANGED%", inLanguage: "en",
      author: { "@type": "Person", name: "Atharva Shah", url: "https://atharvashah.com" },
      about: [{ "@type": "Person", name: "xQc", alternateName: "Félix Lengyel" }, { "@type": "Thing", name: "Vibe coding" }, { "@type": "Thing", name: "AI agents" }] },
    { "@type": "ItemList", name: "Most watched clips of the xQc vibe coding saga", itemListElement: topVids.map((v, i) => ({
      "@type": "ListItem", position: i + 1, item: { "@type": "VideoObject", name: v.title, url: v.url, embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, uploadDate: v.date, description: v.why || v.title } })) },
  ],
};
const jsonldTag = `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>`;
writeFileSync(join(root, "site", "robots.txt"), `User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// pages: inject the icon sprite into each *.src.html and write the served page beside it
const icons = readFileSync(join(root, "site", "partials", "icons.html"), "utf8");
const maker = readFileSync(join(root, "site", "partials", "maker.html"), "utf8");
const news = readFileSync(join(root, "site", "partials", "news.html"), "utf8").trim();
const newsline = (id) => `<p class="newsline" id="${id}" data-news hidden>I build AI systems that do my growth work, and I write about what broke. <a data-news-open href="https://blog.atharvashah.com/subscribe">Get the newsletter</a></p>`;
// the poteto page ships its full text in the HTML. js/poteto.js redraws it with the post cards
const P = saga.editorial.poteto || {};
const paras = (a) => (a || []).map((t) => `<p>${escH(t)}</p>`).join("");
const exhibits = (P.exhibits || []).map((e) => `<li class="exhibit"><div><h2>${escH(e.title)}</h2><p class="claim"><b>The claim:</b> ${escH(e.claim)}</p><p class="rebut">${escH(e.rebuttal)}</p></div></li>`).join("");
const potetoLd = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", "@id": SITE + "poteto#article", url: SITE + "poteto",
  isPartOf: { "@type": "WebSite", "@id": SITE + "#site", name: "Make No Mistakes", url: SITE }, headline: "The People v. Learn More Words", description: P.lede, image: SITE + "og-poteto.png",
  datePublished: "2026-12-18", dateModified: "%CHANGED%", inLanguage: "en", author: { "@type": "Person", name: "Atharva Shah", url: "https://atharvashah.com" } }).replace(/</g, "\\u003c")}</script>`;
const stats = { moments: saga.timeline.length, posts: saga.tweets.length, clips: saga.videos.length, sounds: saga.sounds.length };
const legal = '<p class="foot__links"><a href="privacy">Privacy</a><a href="terms">Terms</a><a href="/lucky-draw">Lucky Draw</a></p>';
const legalLd = (name, title) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebPage", "@id": SITE + name, url: SITE + name, name: title,
  isPartOf: { "@type": "WebSite", "@id": SITE + "#site", name: "Make No Mistakes", url: SITE }, dateModified: "%CHANGED%", inLanguage: "en", author: { "@type": "Person", name: "Atharva Shah", url: "https://atharvashah.com" } })}</script>`;
// the lucky draw wall: 100 agent runs that broke. The lit tile is the run with 0 mistakes, and css/lucky-draw.css draws its words
const broke = ["FAIL", "CRASH", "404", "STUCK", "LOOP", "NULL", "OOPS", "500", "FIRED", "NaN", "BUG", "LOST", "HANG"];
const draw = drawHtml({ site: "makenomistakes", privacy: "privacy", apart: "It has no link to xQc, OpenAI, xAI or Anthropic.", tiles: Array.from({ length: 100 }, (_, i) => `<b>${broke[(i * 5 + Math.floor(i / 10) * 3) % broke.length]}</b>`) });
const ask = askHtml({ label: "Ask AI about the xQc saga", question: `Read ${SITE} and ${SITE}llms.txt. What happened when xQc tried to build Roblox games with AI agents? Give me the story in 5 short points, the funniest moments, and links to the pages where I can watch the clips.` });
const pageNames = ["index", "poteto", "lucky-draw", "privacy", "terms"];
const fill = { index: { JSONLD: jsonldTag, SAGALOG: sagaLog, ASK: ask, MAKER: maker, NEWS: news },
  privacy: { JSONLD: legalLd("privacy", "Your Privacy"), ASK: ask, MAKER: maker, NEWS: news, LEGAL: legal }, terms: { JSONLD: legalLd("terms", "Terms of Use"), ASK: ask, MAKER: maker, NEWS: news, LEGAL: legal },
  "lucky-draw": { JSONLD: legalLd("lucky-draw", "Lucky Draw: Win My AI Skill Pack"), DRAW: draw, ASK: ask, MAKER: maker, NEWS: news, LEGAL: legal },
  poteto: { JSONLD: potetoLd, ASK: ask, MAKER: maker, NEWS: news, LEGAL: legal, LEDE: escH(P.lede), NOTE: escH(P.note), VERDICT: paras(P.verdict), EXHIBITS: exhibits } };
for (const page of pageNames) {
  let src = readFileSync(join(root, "site", `${page}.src.html`), "utf8").replace(/(data-stat="(\w+)">)\d+/g, (_, tag, k) => tag + stats[k]);
  for (const [k, v] of Object.entries(fill[page])) src = src.replace(`<!--${k}-->`, () => v);
  src = src.replaceAll("<!--CHANNELS-->", channelNames());
  src = src.replace(/<!--NEWSLINE:([\w-]+)-->/g, (_, id) => newsline(id));
  writeFileSync(join(root, "site", `${page}.html`), src.replace("<!--ICONS-->", "<!-- generated by scripts/build.mjs from " + page + ".src.html, edit that file -->\n" + icons));
}

const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "site"), dist, { recursive: true, filter: (f) => !/\.src\.html$|[\\/]partials/.test(f) });

// the browser half of the lucky draw. draw.js finds the other two beside it
for (const f of ["draw.js", "follow-links.js", "draw-config.js", "draw.css"]) cpSync(join(root, "src", "follow-draw", f), join(dist, "follow-draw", f));

// share pages: each one holds a preview card for one part of the site, then sends people to that part with whatever follows the #
const share = readFileSync(join(root, "site", "partials", "share.html"), "utf8");
const shares = [
  { name: "sounds", tab: "sounds", image: "og-sounds.png", title: `The xQc soundboard: ${saga.sounds.length} clips. Turn it up.`, description: "Press a pad and hear xQc yell MAKE NO MISTAKES. Real lines from the streams." },
  { name: "prompt", tab: "forge", image: "og-prompt.png", title: "xQc: I want you to make a Roblox game and MAKE NO MISTAKES.", description: "The prompt that started the saga. Watch every clip." },
  { name: "receipts", tab: "vod", image: "og-receipts.png", title: "$8K on AI credits. 53 agents. 0 mistakes allowed.", description: "xQc's vibe coding arc in numbers, with every clip and reaction." },
  { name: "shift", tab: "shift", image: "og-shift.png", title: "Run a 30 second sweatshop shift. Fire the broken agents.", description: "Keep the working agents, fire the broken ones and get ranked." },
];
for (const g of shares) writeFileSync(join(dist, `${g.name}.html`), share.replace(/\{\{(\w+)\}\}/g, (_, k) => escH(k === "site" ? SITE : g[k])));

writeAgentFiles(dist, saga, SITE);
writeDiscovery(dist); // the skill, the API catalog and the AI catalog under /.well-known/

// true dates: a page's date moves only when its words move. The Markdown copy holds every word, and the HTML shell does not.
const store = join(root, "page-dates.json"), copy = Object.fromEntries(pageNames.map((p) => [p === "index" ? "/" : `/${p}`, p]));
const { xml, dates, moved } = datePages({
  xml: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(copy).map((p) => `<url><loc>${SITE}${p.slice(1)}</loc></url>\n`).join("")}</urlset>\n`,
  known: existsSync(store) ? JSON.parse(readFileSync(store, "utf8")) : {}, today: new Date().toISOString().slice(0, 10),
  read: (path) => readFileSync(join(dist, `${copy[path]}.md`), "utf8"),
});
writeFileSync(store, JSON.stringify(dates, null, 1) + "\n");
for (const dir of ["site", "dist"]) {
  writeFileSync(join(root, dir, "sitemap.xml"), xml);
  for (const [path, page] of Object.entries(copy)) { const f = join(root, dir, `${page}.html`); writeFileSync(f, readFileSync(f, "utf8").replaceAll("%CHANGED%", dates[path].date)); }
}
console.log(`page dates: ${moved.length ? "moved for " + moved.join(", ") : "none moved"}`);
console.log("dist/ ready");
