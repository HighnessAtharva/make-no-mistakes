#!/usr/bin/env node
// Writes true <lastmod> dates into dist/sitemap.xml. Source: backup-config/agent-kit/indexing. Edit it there, then copy it into each site.
//   node scripts/sitemap-dates.mjs            run it last in the build
//   node scripts/sitemap-dates.mjs --keep     take new fingerprints and keep every date, after a change to this script
// A page's date moves only when its own words change. Google ignores lastmod on a site that bumps every date on every build.
// page-dates.json holds one fingerprint and one date per page. Commit it.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const words = html => {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '', about = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1] ?? '';
  const main = html.match(/<main[\s\S]*<\/main>/i)?.[0] ?? html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html;
  return [title, about, main.replace(/<(script|style|nav|footer|aside|svg|template)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')].join(' ').replace(/\s+/g, ' ').trim();
};
export const fingerprint = html => createHash('sha256').update(words(html)).digest('hex').slice(0, 16);

export function datePages({ xml, known, read, today, keep = false }) {
  const next = {}, moved = [];
  const out = xml.replace(/<url>([\s\S]*?)<\/url>/g, (whole, inside) => {
    const url = inside.match(/<loc>([^<]+)<\/loc>/)[1].trim(), path = new URL(url).pathname, html = read(path);
    if (html == null) throw new Error(`The sitemap lists ${path}, and dist has no such page.`);
    const print = fingerprint(html), old = known[path];
    next[path] = old?.print === print ? old : { print, date: keep && old ? old.date : today };
    if (old && old.print !== print && !keep) moved.push(path);
    return `<url>${inside.replace(/\s*<lastmod>[^<]*<\/lastmod>/, '').replace(/(<loc>[^<]+<\/loc>)/, `$1<lastmod>${next[path].date}</lastmod>`)}</url>`;
  });
  return { xml: out, dates: next, moved };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dist = join(process.cwd(), 'dist'), store = join(process.cwd(), 'page-dates.json'), map = join(dist, 'sitemap.xml');
  if (!existsSync(map)) { console.error('dist/sitemap.xml is missing.'); process.exit(1); }
  const read = path => { for (const p of [path + 'index.html', path.replace(/\/$/, '') + '.html', path]) { const f = join(dist, p); if (/\.html$/.test(p) && existsSync(f)) return readFileSync(f, 'utf8'); } return null; };
  const known = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {};
  const { xml, dates, moved } = datePages({ xml: readFileSync(map, 'utf8'), known, read, today: new Date().toISOString().slice(0, 10), keep: process.argv.includes('--keep') });
  writeFileSync(map, xml); writeFileSync(store, JSON.stringify(dates, null, 1) + '\n');
  console.log(`sitemap dates: ${Object.keys(dates).length} pages, ${moved.length} changed${moved.length ? ': ' + moved.slice(0, 5).join(', ') : ''}`);
}
