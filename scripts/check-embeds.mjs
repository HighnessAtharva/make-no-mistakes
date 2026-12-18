// Checks every X post and YouTube video through public oEmbed endpoints.
// Writes the ids that fail into data/dead.json. Exit code stays 0 so the job can commit.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => (existsSync(join(root, "data", f)) ? JSON.parse(readFileSync(join(root, "data", f), "utf8")) : []);
const tweets = read("tweets.json"), videos = read("videos.json");
const dead = [];

async function ok(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url); if (r.status === 200) return true; if (r.status === 404 || r.status === 403 || r.status === 401) return false; }
    catch {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  return true; // network trouble is not proof of death
}

for (const t of tweets) {
  if (!(await ok(`https://publish.twitter.com/oembed?url=${encodeURIComponent(`https://twitter.com/x/status/${t.id}`)}`))) dead.push(t.id);
}
for (const v of videos) {
  if (!(await ok(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`))) dead.push(v.id);
}
writeFileSync(join(root, "data", "dead.json"), JSON.stringify(dead.sort(), null, 2) + "\n");
console.log(`checked ${tweets.length} posts and ${videos.length} videos, ${dead.length} dead`);
