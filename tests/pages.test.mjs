// Checks the built files in dist/. Run node scripts/build.mjs first.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), "utf8"), SITE = "https://makenomistakes.atharvashah.com/";
const listed = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)].map((m) => ({ url: m[1], date: m[2], html: read((m[1].replace(SITE, "") || "index") + ".html") }));
test("each sitemap page is indexable, names itself and carries the same date in its structured data", () => {
  assert.equal(listed.length, 2); assert.match(read("robots.txt"), new RegExp(`Sitemap: ${SITE}sitemap.xml`));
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
