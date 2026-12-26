import test from 'node:test';
import assert from 'node:assert/strict';
import { datePages, fingerprint } from '../scripts/sitemap-dates.mjs';
const page = (body, foot = 'a') => `<title>T</title><body><main><h1>${body}</h1><script>x=${Math.random()}</script></main><footer>${foot}</footer></body>`;
const xml = '<urlset><url><loc>https://a.test/</loc><lastmod>2020-01-01</lastmod></url><url><loc>https://a.test/b/</loc></url></urlset>';
test('a date moves only when the words move', () => {
  const first = datePages({ xml, known: {}, read: () => page('one'), today: '2026-01-01' });
  assert.equal(first.xml.match(/2026-01-01/g).length, 2);
  const same = datePages({ xml, known: first.dates, read: () => page('one', 'new footer'), today: '2026-02-02' });
  assert.deepEqual([same.moved, same.xml.includes('2026-02-02')], [[], false]);
  const edit = datePages({ xml, known: first.dates, read: p => page(p === '/' ? 'one' : 'two'), today: '2026-02-02' });
  assert.deepEqual(edit.moved, ['/b/']); assert.equal(edit.xml.match(/2026-02-02/g).length, 1);
});
test('a listed page that does not exist stops the build', () => assert.throws(() => datePages({ xml, known: {}, read: () => null, today: '2026-01-01' })));
test('scripts and footers do not count as words', () => assert.equal(fingerprint(page('x', '1')), fingerprint(page('x', '2'))));
test('a newsletter box in an aside does not count, and keep holds the dates', () => {
  assert.equal(fingerprint('<main><p>a</p><aside>x</aside></main>'), fingerprint('<main><p>a</p><aside>y</aside></main>'));
  const first = datePages({ xml, known: {}, read: () => page('one'), today: '2026-01-01' });
  const kept = datePages({ xml, known: first.dates, read: () => page('two'), today: '2026-02-02', keep: true });
  assert.deepEqual([kept.moved, kept.xml.includes('2026-02-02')], [[], false]); assert.notEqual(kept.dates['/'].print, first.dates['/'].print);
});
