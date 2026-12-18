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

saga.builtAt = new Date().toISOString();
writeFileSync(join(root, "site", "js", "data.js"), `window.SAGA = ${JSON.stringify(saga)};\n`);
console.log(`data.js: ${saga.timeline.length} events, ${saga.tweets.length} posts, ${saga.videos.length} videos, ${saga.quotes.length} quotes, ${saga.creators.length + saga.takes.length} takes`);
if (problems.length) console.warn("warnings:\n  " + problems.join("\n  "));
if (process.argv.includes("--check") && problems.some((p) => p.startsWith("missing"))) process.exit(1);

const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "site"), dist, { recursive: true });
console.log("dist/ ready");
