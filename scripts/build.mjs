// Builds site/js/data.js from data/*.json and copies the site into dist/.
// Usage: node scripts/build.mjs [--check]
import { readFileSync, writeFileSync, existsSync, rmSync, cpSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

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

saga.builtAt = new Date().toISOString();
writeFileSync(join(root, "site", "js", "data.js"), `window.SAGA = ${JSON.stringify(saga)};\n`);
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
      image: SITE + "og.png", datePublished: "2026-12-18", dateModified: new Date().toISOString().slice(0, 10), inLanguage: "en",
      author: { "@type": "Person", name: "Atharva Shah", url: "https://atharvashah.com" },
      about: [{ "@type": "Person", name: "xQc", alternateName: "Félix Lengyel" }, { "@type": "Thing", name: "Vibe coding" }, { "@type": "Thing", name: "AI agents" }] },
    { "@type": "ItemList", name: "Most watched clips of the xQc vibe coding saga", itemListElement: topVids.map((v, i) => ({
      "@type": "ListItem", position: i + 1, item: { "@type": "VideoObject", name: v.title, url: v.url, embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, uploadDate: v.date, description: v.why || v.title } })) },
  ],
};
const jsonldTag = `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>`;
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(root, "site", "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}</loc><lastmod>${today}</lastmod></url>\n<url><loc>${SITE}poteto.html</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`);
writeFileSync(join(root, "site", "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// pages: inject the icon sprite into each *.src.html and write the served page beside it
const icons = readFileSync(join(root, "site", "partials", "icons.html"), "utf8");
for (const page of ["index", "poteto"]) {
  const src = readFileSync(join(root, "site", `${page}.src.html`), "utf8");
  writeFileSync(join(root, "site", `${page}.html`), src.replace("<!--JSONLD-->", jsonldTag).replace("<!--SAGALOG-->", sagaLog).replace("<!--ICONS-->", "<!-- generated by scripts/build.mjs from " + page + ".src.html, edit that file -->\n" + icons));
}

const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "site"), dist, { recursive: true, filter: (f) => !/\.src\.html$|[\\/]partials/.test(f) });
console.log("dist/ ready");
