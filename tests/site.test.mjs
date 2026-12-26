// Browser checks. Needs a running preview and Playwright from any project:
//   PLAYWRIGHT_FROM=/path/to/project/package.json node --test tests/site.test.mjs
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";

const BASE = process.env.BASE ?? "http://localhost:4416", LIVE = "https://makenomistakes.atharvashah.com/";
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? join(process.cwd(), "package.json"))("@playwright/test");
let browser; before(async () => { browser = await chromium.launch(); }); after(() => browser.close());

async function open(path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options }), page = await context.newPage(), asked = [], errors = [];
  await context.route(/^https?:\/\/(?!localhost)/, (r) => { asked.push(r.request().url()); return r.fulfill({ status: 200, contentType: "text/html", body: "stand-in" }); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + path); await page.waitForTimeout(700);
  return { page, asked, errors };
}
const post = async (page, sel) => { const u = new URL(await page.locator(sel).getAttribute("href")); return { host: u.host + u.pathname, text: u.searchParams.get("text"), url: u.searchParams.get("url"), via: u.searchParams.get("via") }; };
const good = (p) => { assert.equal(p.host, "x.com/intent/post"); assert.equal(p.via, "cultist_dev"); assert.ok(p.text.length < 200, p.text); assert.ok(p.url.startsWith(LIVE)); assert.doesNotMatch(p.text, /[–—;]/); };
const local = (url) => url.replace(LIVE, "/");

for (const path of ["/", "/poteto"]) test(`${path} loads the signup only after a click`, async () => {
  const { page, asked, errors } = await open(path);
  assert.deepEqual(asked.filter((u) => /substack|blog\.atharvashah|twitter|x\.com|google/.test(u)), []);
  assert.equal(await page.locator("iframe").count(), 0);
  await page.locator(".foot [data-news-open]").click();
  await page.locator("[data-news-frame]").waitFor();
  assert.ok(asked.some((u) => u.startsWith("https://blog.atharvashah.com/embed")));
  assert.deepEqual(errors, []);
});

test("a shared sound opens the same pad", async () => {
  const { page } = await open("/#sounds");
  await page.locator('[data-sound="pause-it"]').click();
  const p = await post(page, "#sb-pass [data-pass-x]"); good(p);
  const b = await open(local(p.url));
  assert.equal(await b.page.locator(".pad.is-picked [data-sound]").getAttribute("data-sound"), "pause-it");
});

test("a shared prompt opens the same prompt, for every size of prompt", async () => {
  const { page } = await open("/#forge");
  for (let i = 0; i < 40; i++) { await page.locator("#forge-roll").click(); good(await post(page, "#forge-pass [data-pass-x]")); }
  const text = await page.locator("#forge-out").textContent(), p = await post(page, "#forge-pass [data-pass-x]");
  const b = await open(local(p.url));
  assert.deepEqual((await b.page.locator("#forge-out").textContent()).split(/[\s,.]+/).sort(), text.split(/[\s,.]+/).sort());
});

test("a shared shift shows the score to beat, and the game still runs", async () => {
  const { page, errors } = await open("/shift#3500");
  assert.match(await page.locator("#g-dare").textContent(), /3500/);
  await page.clock.install(); await page.locator("#g-start").click();
  assert.ok(await page.locator("#g-dare").isHidden());
  await page.locator(".cell.is-bad").first().dispatchEvent("click");
  assert.equal(await page.locator("#g-score").textContent(), "100");
  await page.clock.runFor(32_000);
  const p = await post(page, "#g-share"); good(p);
  assert.equal(p.url, `${LIVE}shift#${await page.locator("#g-score").textContent()}`);
  assert.ok(await page.locator("#g-news").isVisible()); assert.deepEqual(errors, []);
});

test("a shared day opens on that day", async () => {
  const { page } = await open("/");
  const p = await post(page, "#d-2026-12-13 [data-pass-x]"); good(p);
  const b = await open(local(p.url)); await b.page.waitForTimeout(1500);
  const top = await b.page.locator("#d-2026-12-13").evaluate((e) => e.getBoundingClientRect().top);
  assert.ok(top > 0 && top < 300, `day sits at ${top}`);
  assert.ok(await b.page.locator("#d-2026-12-13 .event").count() > 0);
});

test("the whole VOD draws as the reader scrolls", async () => {
  const { page, errors } = await open("/", { viewport: { width: 390, height: 844 } });
  const total = await page.evaluate(() => window.SAGA.days.reduce((n, d) => n + d.events, 0));
  for (let i = 0; i < 400; i++) {
    const done = await page.evaluate(() => { scrollBy({ top: 900, behavior: "instant" }); return document.querySelectorAll(".day[data-on]").length === document.querySelectorAll(".day").length; });
    if (done) break; await page.waitForTimeout(40);
  }
  assert.equal(await page.locator(".event").count(), total); assert.deepEqual(errors, []);
});

test("every section draws when it opens", async () => {
  const { page, errors } = await open("/");
  for (const [tab, sel] of [["dictionary", ".quote"], ["council", ".camp li"], ["council", "#reel .yt"], ["manifesto", "#means-list li"], ["sounds", ".pad"], ["forge", ".pick"]]) {
    await page.locator(`.tabs [data-tab="${tab}"]`).click(); await page.locator(sel).first().waitFor();
  }
  assert.deepEqual(errors, []);
});

test("the footer and the verdict share the right pages", async () => {
  const a = await post((await open("/")).page, "#share-x"), b = await post((await open("/poteto")).page, "#p-share");
  good(a); good(b); assert.equal(a.url, LIVE); assert.equal(b.url, LIVE + "poteto");
});

// The visit count runs only on the public address, so this visitor sees the preview under that name. Every call to Google gets a stand-in.
async function visitor(width) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" }), page = await context.newPage(), asked = [];
  await context.route("**/*", async (r) => {
    const u = new URL(r.request().url());
    if (u.origin + "/" !== LIVE) { asked.push(u.href); return r.fulfill({ status: 200, contentType: "text/javascript", body: "" }); }
    return r.fulfill({ response: await r.fetch({ url: BASE + u.pathname + u.search }) });
  });
  const open = async (path) => { asked.length = 0; await page.goto(LIVE + path); await page.waitForTimeout(500); return asked.filter((u) => /google/.test(u)).length; };
  return { context, page, open };
}
for (const width of [1280, 375]) test(`the visit count runs by default and stops after the off button at ${width} px`, async () => {
  const { context, page, open } = await visitor(width), press = (v) => page.locator(`[data-visit-choice] button[value=${v}]`).click();
  assert.ok(await open("privacy") > 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page scrolls sideways");
  await context.addCookies(["_ga", "_ga_VEVJCJJSN3"].map((name) => ({ name, value: "GA1.1.1.1", domain: ".atharvashah.com", path: "/" })));
  await press("off");
  assert.deepEqual((await context.cookies()).map((c) => c.name), []);
  assert.equal(await page.evaluate(() => window["ga-disable-G-VEVJCJJSN3"]), true);
  for (const path of ["", "poteto", "terms", "privacy"]) assert.equal(await open(path), 0, `/${path} still calls Google`);
  await press("on"); assert.ok(await open("") > 0);
});
