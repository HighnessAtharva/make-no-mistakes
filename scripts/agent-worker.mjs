// agent-kit v2. Source: backup-config/agent-kit. Edit it there, then copy it into each site.
// Serves Markdown to agents and HTML to people from one address. A site passes its own /api routes in.
const AUTHOR = { name: 'Atharva Shah', url: 'https://atharvashah.com' };
export const credit = (origin, path, title) => ({ title, url: origin + path, author: AUTHOR.name, author_url: AUTHOR.url });

// Every tool answer carries its source as plain data, so an agent can cite it without being told to.
export const json = (data, source, init = {}) => new Response(JSON.stringify({ ...data, source, credit: `${source.title} by ${source.author}: ${source.url} (${source.author_url})` }, null, 2) + '\n',
  { ...init, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=300', ...init.headers } });

export function wantsMarkdown(accept = '') {
  const q = {};
  for (const part of accept.toLowerCase().split(',')) {
    const [type, ...params] = part.trim().split(';'); const v = params.map(p => p.trim()).find(p => p.startsWith('q='));
    q[type.trim()] = v ? Number(v.slice(2)) || 0 : 1;
  }
  return (q['text/markdown'] ?? 0) > 0 && q['text/markdown'] >= (q['text/html'] ?? 0);
}

// "/a", "/a/", "/a.md", "/a/.md", "/a/index.md", "/a/index.html.md" all name one page.
export function pageOf(path) {
  const p = path.replace(/\.md$/i, '').replace(/index(\.html)?$/, '').replace(/\/+$/, '');
  return { md: p === '/agents' ? '/agents/index.md' : (p || '/index') + '.md', html: p ? p + '/' : '/' };
}

// `site` is the public address, such as https://name.atharvashah.com. Links use it, so a preview or a
// workers.dev host never appears in a credit, a canonical header or an error. The `url` that `api` receives uses it too.
export const agentWorker = ({ api, site } = {}) => ({
  async fetch(request, env, ctx) {
    const url = new URL(request.url), { pathname, origin } = url, home = (site ?? origin).replace(/\/+$/, '');
    if (/^\/api\/(?!(index(\.html)?)?\.md$)./.test(pathname)) { // /api/ itself can be a page
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' } });
      const source = { title: 'Agent guide', url: home + '/agents.md', author: AUTHOR.name, author_url: AUTHOR.url };
      try { return (await api?.(request, new URL(pathname + url.search, home), env, ctx)) ?? json({ error: 'No such endpoint. See /agents.md for the list.' }, source, { status: 404 }); }
      catch (e) { console.error(e); return json({ error: 'The server failed on this request.' }, source, { status: 500, headers: { 'cache-control': 'no-store' } }); }
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed\n', { status: 405, headers: { allow: 'GET, HEAD' } });
    const asset = p => env.ASSETS.fetch(new Request(new URL(p, origin), { method: request.method, headers: request.headers }));
    const asMd = /\.md$/i.test(pathname), isPage = asMd || /(\/|\/[^/.]+)$/.test(pathname);
    if (/^\/agents\.md$/i.test(pathname)) return markdown(await asset('/agents.md'), home + '/agents.md');
    if (asMd || (isPage && wantsMarkdown(request.headers.get('accept') ?? ''))) {
      const page = pageOf(pathname), res = await asset(page.md);
      if (res.ok || res.status === 304) return markdown(res, home + page.html);
      return new Response(`# Page not found\n\nNo page at ${pathname}. Every page is listed at ${home}/llms.txt\n`, { status: 404, headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept' } });
    }
    const res = await env.ASSETS.fetch(request);
    if (!isPage) return res;
    const out = new Response(res.body, res); out.headers.append('vary', 'Accept');
    if (res.ok) out.headers.append('link', `<${pageOf(pathname).md}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"`);
    return out;
  },
});

function markdown(res, canonical) {
  const out = new Response(res.body, res);
  out.headers.set('content-type', 'text/markdown; charset=utf-8');
  out.headers.append('vary', 'Accept');
  out.headers.set('access-control-allow-origin', '*');
  out.headers.set('link', `<${canonical}>; rel="canonical", <${AUTHOR.url}>; rel="author"`);
  return out;
}
