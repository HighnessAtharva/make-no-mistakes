// Checks the built files in dist/. Run node scripts/build.mjs first.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), "utf8"), SITE = "https://makenomistakes.atharvashah.com/";
const listed = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)].map((m) => ({ url: m[1], date: m[2], html: read((m[1].replace(SITE, "") || "index") + ".html") }));
test("each sitemap page is indexable, names itself and carries the same date in its structured data", () => {
  assert.equal(listed.length, 5); assert.match(read("robots.txt"), new RegExp(`Sitemap: ${SITE}sitemap.xml`));
  for (const p of listed) {
    assert.match(p.html, /name="robots" content="index/); assert.ok(p.html.includes(`rel="canonical" href="${p.url}"`));
    assert.ok(p.html.includes(`"dateModified":"${p.date}"`)); assert.doesNotMatch(p.html, /%CHANGED%|<!--NEWS|fonts\.googleapis/);
  }
  assert.ok(listed[0].html.includes('href="poteto"') && listed[1].html.includes('href="./"'));
});
test("share pages carry a card and stay out of search", () => {
  for (const name of ["sounds", "prompt", "receipts", "shift"]) {
    const h = read(`${name}.html`); assert.match(h, /noindex/); assert.match(h, /summary_large_image/);
    assert.ok(existsSync(new URL(`../dist/${h.match(/og:image" content="[^"]*\/([^"/]+)"/)[1]}`, import.meta.url)));
  }
});
test("every sound pad has its clip", () => {
  const files = readdirSync(new URL("../dist/sounds", import.meta.url)); globalThis.window = {}; new Function(read("js/data.js"))();
  for (const s of window.SAGA.sounds) assert.ok(files.includes(`${s.id}.mp3`), s.id);
});
test("every page links the privacy notice and the terms in its footer", () => {
  for (const name of ["index", "poteto", "lucky-draw", "privacy", "terms", "404"]) {
    const foot = read(`${name}.html`).match(/<footer class="(?:foot|wrap)"[\s\S]*<\/footer>/)[0];
    for (const page of ["privacy", "terms"]) assert.match(foot, new RegExp(`href="/?${page}"`), `${name} has no link to ${page}`);
  }
});
test("the date on the privacy notice and the terms moves with their words", () => {
  for (const name of ["privacy", "terms"]) assert.equal(read(`${name}.html`).match(/<time datetime="(.*?)">/)[1], listed.find((p) => p.url === SITE + name).date, `move the date in site/${name}.src.html`);
});
test("the privacy notice names what the code loads and stores", () => {
  const notice = read("privacy.html"), app = read("js/app.js") + read("js/poteto.js") + read("js/game.js") + read("sw.js");
  assert.ok(notice.includes(read("follow-draw/draw.js").match(/const KEY = '(.*?)'/)[1]) && notice.includes("Tally"));
  for (const [, key] of app.matchAll(/(?:local|session)Storage\.setItem\("([^"]+)"/g)) assert.ok(notice.includes(key), `/privacy does not name ${key}`);
  for (const w of ["Google Analytics", "Cloudflare", "youtube-nocookie.com", "Substack", "Data Fiduciary", "Data Protection Board of India", "hello@atharvashah.com"]) assert.ok(notice.includes(w), w);
  assert.equal(/instagram/i.test(notice), /"instagram":\[\{/.test(read("js/vod.json")), "name Instagram on /privacy when the archive holds an Instagram post, and only then");
});
test("the lucky draw page ships its whole body and its scripts, and keeps clear of xQc", () => {
  const h = read("lucky-draw.html"); assert.equal(h.match(/<span(?: data-lit)?><b>/g).length, 100); assert.match(h, /no link to xQc/); assert.doesNotMatch(h, /<!--(?:DRAW|CHANNELS)|<img[^>]*xqc/i);
  for (const f of ["draw.js", "follow-links.js", "draw-config.js", "draw.css"]) assert.ok(existsSync(new URL(`../dist/follow-draw/${f}`, import.meta.url)), f);
});
