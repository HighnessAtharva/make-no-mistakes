// agent-kit v3. Source: backup-config/agent-kit. Edit it there, then copy it into each site.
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

// Files an agent finds by a fixed address. Two of them have no extension, so the type is set here.
const FOUND = { '/.well-known/api-catalog': 'application/linkset+json', '/.well-known/ai-catalog.json': 'application/ai-catalog+json', '/.well-known/agent-skills/index.json': 'application/json', '/mcp/server-card': 'application/mcp-server-card+json' };
const OPEN = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, accept, authorization, mcp-protocol-version, mcp-session-id' };
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const READ_PAGE = { name: 'read_page', title: 'Read a page of this site', description: 'Returns one page of this site as Markdown. Give the path, such as "/". Use "/llms.txt" for the list of every page.', inputSchema: { type: 'object', properties: { path: { type: 'string', examples: ['/llms.txt'] } }, required: ['path'] }, annotations: { readOnlyHint: true, openWorldHint: false } };

// An MCP server over plain HTTP. It keeps no session, needs no key and stores nothing. The tools are the /api/ endpoints in site.json.
async function mcp(request, home, load, call) {
  const reply = (body, status = 200, headers = {}) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { ...OPEN, 'cache-control': 'no-store', ...(body !== null && { 'content-type': 'application/json' }), ...headers } });
  if (request.method === 'OPTIONS') return reply(null, 204);
  if (request.method !== 'POST') return reply({ error: `This is an MCP server. Add ${home}/mcp to an MCP client, or read ${home}/agents.md.` }, 405, { allow: 'POST, OPTIONS' });
  const fail = (id, code, message, status = 200) => reply({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status);
  let m; try { m = JSON.parse(await request.text()); } catch { return fail(null, -32700, 'The body is not JSON.', 400); }
  if (!m || Array.isArray(m) || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return fail(m?.id, -32600, 'Send one JSON-RPC 2.0 message.', 400);
  if (m.id === undefined) return reply(null, 202); // a notification gets no answer
  const done = result => reply({ jsonrpc: '2.0', id: m.id, result });
  if (m.method === 'ping') return done({});
  const site = await load(), tools = site.tools ?? [];
  if (m.method === 'initialize') return done({ protocolVersion: VERSIONS.includes(m.params?.protocolVersion) ? m.params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: new URL(home).hostname, title: site.name, version: '1.0.0' }, instructions: `${site.summary} Each answer names its source page. Guide: ${home}/agents.md` });
  if (m.method === 'tools/list') return done({ tools: [...tools.map(({ call: _, ...t }) => t), READ_PAGE] });
  if (m.method !== 'tools/call') return fail(m.id, -32601, `No method called ${m.method}.`);
  const args = m.params?.arguments ?? {}, tool = tools.find(t => t.name === m.params?.name);
  if (typeof args !== 'object' || Array.isArray(args)) return fail(m.id, -32602, 'Send the arguments as an object.');
  let res;
  if (tool) {
    const left = { ...args }, path = tool.call.path.replace(/\{(\w+)\}/g, (_, k) => { const v = left[k] ?? ''; delete left[k]; return encodeURIComponent(v); }), url = new URL(path, home);
    if (tool.call.method === 'GET') for (const [k, v] of Object.entries(left)) for (const x of [v].flat()) if (x !== null && x !== undefined) url.searchParams.append(k, x);
    res = await call(new Request(url, tool.call.method === 'GET' ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(left) }));
  } else if (m.params?.name === 'read_page') {
    const p = '/' + String(args.path ?? '').replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '').replace(/^\/+/, '');
    res = await call(new Request(new URL(/^\/llms(-full)?\.txt$/.test(p) ? p : pageOf(p).md, home)));
  } else return fail(m.id, -32602, `No tool called ${m.params?.name}. Ask for tools/list.`);
  const text = await res.text(); let data; try { data = JSON.parse(text); } catch {}
  return done({ content: [{ type: 'text', text }], ...(typeOfObject(data) && { structuredContent: data }), isError: !res.ok });
}
const typeOfObject = d => d !== null && typeof d === 'object' && !Array.isArray(d);

// `site` is the public address, such as https://name.atharvashah.com. Links use it, so a preview or a
// workers.dev host never appears in a credit, a canonical header or an error. The `url` that `api` receives uses it too.
export const agentWorker = ({ api, site } = {}) => { const self = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), { pathname, origin } = url, home = (site ?? origin).replace(/\/+$/, '');
    if (api && pathname === '/mcp') return mcp(request, home, async () => (await env.ASSETS.fetch(new Request(new URL('/site.json', origin)))).json(), r => self.fetch(new Request(new URL(new URL(r.url).pathname + new URL(r.url).search, origin), r), env, ctx));
    if (/^\/api\/(?!(index(\.html)?)?\.md$)./.test(pathname)) { // /api/ itself can be a page
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type' } });
      const source = { title: 'Agent guide', url: home + '/agents.md', author: AUTHOR.name, author_url: AUTHOR.url };
      try { return (await api?.(request, new URL(pathname + url.search, home), env, ctx)) ?? json({ error: 'No such endpoint. See /agents.md for the list.' }, source, { status: 404 }); }
      catch (e) { console.error(e); return json({ error: 'The server failed on this request.' }, source, { status: 500, headers: { 'cache-control': 'no-store' } }); }
    }
    if (request.method === 'OPTIONS' && pathname in FOUND) return new Response(null, { status: 204, headers: OPEN });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed\n', { status: 405, headers: { allow: 'GET, HEAD' } });
    const asset = p => env.ASSETS.fetch(new Request(new URL(p, origin), { method: request.method, headers: request.headers }));
    const asMd = /\.md$/i.test(pathname), isPage = asMd || /(\/|\/[^/.]+)$/.test(pathname);
    if (pathname in FOUND || /^\/\.well-known\/agent-skills\/[\w-]+\/SKILL\.md$/.test(pathname)) {
      const res = await env.ASSETS.fetch(request); if (!res.ok && res.status !== 304) return res;
      const out = new Response(res.body, res); out.headers.set('content-type', FOUND[pathname] ?? 'text/markdown; charset=utf-8'); out.headers.set('cache-control', 'public, max-age=3600');
      for (const [k, v] of Object.entries(OPEN)) out.headers.set(k, v);
      return out;
    }
    if (/^\/agents\.md$/i.test(pathname)) return markdown(await asset('/agents.md'), home + '/agents.md');
    if (asMd || (isPage && wantsMarkdown(request.headers.get('accept') ?? ''))) {
      const page = pageOf(pathname), res = await asset(page.md);
      if (res.ok || res.status === 304) return markdown(res, home + page.html);
      return new Response(`# Page not found\n\nNo page at ${pathname}. Every page is listed at ${home}/llms.txt\n`, { status: 404, headers: { 'content-type': 'text/markdown; charset=utf-8', vary: 'Accept' } });
    }
    const res = await env.ASSETS.fetch(request);
    if (!isPage) return res;
    const out = new Response(res.body, res); out.headers.append('vary', 'Accept');
    if (res.ok) out.headers.append('link', `<${pageOf(pathname).md}>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"; type="text/plain"${api ? ', </.well-known/api-catalog>; rel="api-catalog"' : ''}, </.well-known/ai-catalog.json>; rel="ai-catalog"`);
    return out;
  },
}; return self; };

function markdown(res, canonical) {
  const out = new Response(res.body, res);
  out.headers.set('content-type', 'text/markdown; charset=utf-8');
  out.headers.append('vary', 'Accept');
  out.headers.set('access-control-allow-origin', '*');
  out.headers.set('link', `<${canonical}>; rel="canonical", <${AUTHOR.url}>; rel="author"`);
  return out;
}
