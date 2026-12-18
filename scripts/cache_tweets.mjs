// Caches every X post in data/tweets.json through X's public embed endpoint.
// Saves avatars and photos into site/media/x/ and writes data/tweets_cache.json.
// Usage: node scripts/cache_tweets.mjs [--force]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mediaDir = join(root, "site", "media", "x");
mkdirSync(mediaDir, { recursive: true });
const tweets = JSON.parse(readFileSync(join(root, "data", "tweets.json"), "utf8"));
const cachePath = join(root, "data", "tweets_cache.json");
const cache = existsSync(cachePath) && !process.argv.includes("--force") ? JSON.parse(readFileSync(cachePath, "utf8")) : {};
const token = (id) => ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "");

async function save(url, name) {
  const file = join(mediaDir, name);
  if (existsSync(file)) return `media/x/${name}`;
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return null;
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return `media/x/${name}`;
}

function bestMp4(variants = []) {
  const mp4 = variants.filter((v) => (v.content_type || v.type || "").includes("mp4") || /\.mp4/.test(v.url));
  const res = (v) => { const m = v.url.match(/\/(\d+)x(\d+)\//); return m ? Number(m[1]) * Number(m[2]) : v.bitrate || 0; };
  const ok = mp4.filter((v) => res(v) <= 1280 * 720 * 1.1).sort((a, b) => res(b) - res(a));
  return (ok[0] || mp4[0])?.url || null;
}

for (const t of tweets) {
  if (cache[t.id]) continue;
  try {
    const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${t.id}&token=${token(t.id)}&lang=en`, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!r.ok) { console.warn("miss", t.id, r.status); continue; }
    const d = await r.json();
    const u = d.user || {};
    const avatar = u.profile_image_url_https ? await save(u.profile_image_url_https.replace("_normal", "_200x200"), `av-${u.screen_name}.jpg`) : null;
    const media = [];
    let i = 0;
    for (const m of d.mediaDetails || []) {
      i += 1;
      const poster = await save(`${m.media_url_https}?name=medium`.replace(".jpg?name", "?format=jpg&name"), `${t.id}-${i}.jpg`) || await save(m.media_url_https, `${t.id}-${i}.jpg`);
      const w = m.original_info?.width, h = m.original_info?.height;
      media.push({ type: m.type, poster, w, h, mp4: m.video_info ? bestMp4(m.video_info.variants) : null });
    }
    // strip trailing t.co media links from the text
    let text = (d.text || t.text || "").replace(/\s*https:\/\/t\.co\/\w+\s*$/g, "").trim();
    for (const e of d.entities?.urls || []) text = text.replace(e.url, e.display_url);
    const q = d.quoted_tweet;
    cache[t.id] = {
      name: u.name, handle: u.screen_name, avatar, verified: !!(u.is_blue_verified || u.verified),
      text, created_at: d.created_at, likes: d.favorite_count ?? null, replies: d.conversation_count ?? null,
      media, quote: q ? { name: q.user?.name, handle: q.user?.screen_name, text: (q.text || "").replace(/\s*https:\/\/t\.co\/\w+\s*$/g, "").trim() } : null,
    };
    console.log("ok", t.id, u.screen_name, media.map((m) => m.type).join(","));
  } catch (e) { console.warn("err", t.id, e.message); }
}
writeFileSync(cachePath, JSON.stringify(cache, null, 1) + "\n");
console.log(`cached ${Object.keys(cache).length} of ${tweets.length}`);
