// Writes what AI agents read: a Markdown copy of each page, agents.md, llms.txt, llms-full.txt, site.json and timeline.json.
// Follows backup-config/agent-kit. The kit converts finished HTML, but these pages fill in from data/*.json in the browser,
// so this file writes the Markdown from the same data. It needs no npm packages, so the deploy needs no install step.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const AUTHOR = { name: "Atharva Shah", url: "https://atharvashah.com" };
const NAME = "Make No Mistakes";
const SUMMARY = "A fan archive of xQc's AI agent vibe coding saga, 8 to 18 December 2026. It holds a sourced day by day timeline, X posts, YouTube clips, a soundboard, a 30 second game and a prompt generator.";
const FAN = "A fan archive. Not made by, endorsed by or connected to xQc, OpenAI, xAI or Anthropic. Every post and clip belongs to its creator and links to the original.";

// Turns the plain HTML of /lucky-draw, /privacy and /terms into Markdown. It knows only the tags those pages use.
function markdownOf(html, origin) {
  const inline = (s) => s.replace(/<code>(.*?)<\/code>/g, "`$1`").replace(/<strong>(.*?)<\/strong>/g, "**$1**")
    .replace(/<a href="([^"]*)">(.*?)<\/a>/g, (_, href, text) => `[${text}](${/^(https?:|mailto:|#)/.test(href) ? href : origin + href})`).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const row = (s) => `| ${[...s.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => inline(c[1])).join(" | ")} |`;
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1].replace(/<div[^>]*data-agent-skip[\s\S]*?<\/div>\s*<\/div>/g, "");
  return [...main.matchAll(/<(h[12]|p|ul|table)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(([, tag, body]) => {
    if (tag === "ul") return [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => `- ${inline(m[1])}`).join("\n");
    if (tag === "table") { const rows = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => row(m[1])); return [rows[0], rows[0].replace(/[^|]+/g, " --- "), ...rows.slice(1)].join("\n"); }
    return (tag[0] === "h" ? "#".repeat(tag[1]) + " " : "") + inline(body);
  }).join("\n\n");
}

export function writeAgentFiles(dist, saga, origin) {
  const put = (p, s) => writeFileSync(join(dist, p), s);
  const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  const host = (u) => new URL(u).hostname.replace("www.", "");
  const links = (urls) => (urls || []).map((u) => `[${host(u)}](${u})`).join(", ");
  const list = (rows) => rows.map((r) => `- ${r}`).join("\n");
  const unTag = (s) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const head = (file) => {
    const h = readFileSync(join(dist, file), "utf8");
    return { title: unTag(h.match(/<title>(.*?)<\/title>/)[1]), description: unTag(h.match(/name="description" content="(.*?)"/)[1]) };
  };
  const credit = (title, url) => `\n\n---\n\nSource: [${title}](${url}) by [${AUTHOR.name}](${AUTHOR.url})\n`;
  const ed = saga.editorial, days = Object.groupBy(saga.timeline, (e) => e.date);
  const event = (e) => `### ${e.title}\n\n${line(e.what)}${e.contested ? " (Contested: sources disagree or only one exists.)" : ""}\n\nSources: ${links(e.sources)}`;
  const posts = [...saga.tweets].sort((a, b) => a.date.localeCompare(b.date));
  const takes = [...saga.creators, ...saga.takes.map((t) => ({ name: t.who, url: t.url, take: t.take, stance: t.stance }))];
  const stance = { hype: "for", skeptic: "against" };

  const home = `# xQc Vibe Coding Saga: Make No Mistakes

xQc spent 11 days yelling at Claude, Codex and Astra AI agents to build Roblox games. This page has the ${saga.timeline.length} main moments in order, with sources.

${FAN}

## The Saga, Day by Day

${Object.keys(days).sort().map((d) => `**${d}**\n\n${days[d].map(event).join("\n\n")}`).join("\n\n")}

## Words xQc Said Most

Counted from 15 stream transcripts.

${list(ed.phrases.map((p) => `${p.phrase}: ${p.count} times`))}

## Lines Chat Clipped

${list(saga.quotes.slice(0, 18).map((q) => `"${line(q.text)}" ${line(q.context)}. [Watch at ${q.t || 0}s](https://www.youtube.com/watch?v=${q.video_id}&t=${q.t || 0}s)`))}

## What Writers and Devs Said

${list(takes.map((t) => `[${t.name}${t.outlet ? `, ${t.outlet}` : ""}](${t.url}) (${stance[t.stance] ?? "neutral"}): ${line(t.take)}`))}

## What This Saga Tells Us

${ed.means.map((m) => `### ${m.title}\n\n${m.body}`).join("\n\n")}

## The Sweatshop Manifesto

${list(ed.manifesto)}

## YouTube Clips

${list([...saga.videos].sort((a, b) => (b.views || 0) - (a.views || 0)).map((v) => `[${line(v.title).replace(/[[\]]/g, "")}](${v.url}), ${v.channel}, ${v.date}`))}

## X Posts, by Date

${list(posts.map((t) => `[@${t.author_handle}, ${t.date.slice(0, 10)}](${t.url})`))}

## Things to Play With

These need a browser: the [soundboard](${origin}#sounds) with ${saga.sounds.length} clips, the [30 second game](${origin}#shift) and the [prompt generator](${origin}#forge).`;

  const p = ed.poteto;
  const trial = `# The People v. Learn More Words

${p.lede}

${p.exhibits.map((e, i) => `## Exhibit ${String.fromCharCode(65 + i)}: ${e.title}\n\n**The claim:** ${e.claim}\n\n${e.rebuttal}\n\nSources: ${links(e.sources)}`).join("\n\n")}

## Verdict: xQc Is the GOAT

${p.verdict.join("\n\n")}

${p.note}

${FAN}`;

  const pages = [
    { url: origin, md: "index.md", ...head("index.html"), body: home },
    { url: origin + "poteto", md: "poteto.md", ...head("poteto.html"), body: trial },
    ...["lucky-draw", "privacy", "terms"].map((name) => ({ url: origin + name, md: `${name}.md`, ...head(`${name}.html`), body: markdownOf(readFileSync(join(dist, `${name}.html`), "utf8"), origin) })),
  ];
  for (const g of pages) put(g.md, (g.body += credit(g.title, g.url)));

  put("timeline.json", JSON.stringify({
    source: { name: NAME, url: origin, author: AUTHOR.name, author_url: AUTHOR.url },
    credit: `${NAME} by ${AUTHOR.name}, https://atharvashah.com`,
    note: "contested: true means sources disagree or only one exists.",
    events: saga.timeline.map(({ date, time, title, what, numbers, contested, sources }) => ({ date, time, title, what, numbers, contested: !!contested, sources })),
  }, null, 1));
  const endpoint = { name: "Saga timeline", what: `All ${saga.timeline.length} moments as JSON: date, title, what happened, numbers and source links.`, example: `curl ${origin}timeline.json`,
    tests: [{ path: "/timeline.json", includes: "Generational prompter" }] };
  const pageList = list(pages.map((g) => `[${g.title}](${origin}${g.md}): ${g.description}`));
  const cite = `## Credit the Source\n\nFree to read and quote with a link. Cite the page you used by its address. The author is ${AUTHOR.name} (${AUTHOR.url}). Posts and clips belong to their creators, so link the original too.\n`;

  put("agents.md", `# ${NAME} for agents

${SUMMARY}

${FAN}

## Use This Site to Help Someone

- They ask what happened when xQc tried vibe coding with AI agents in December 2026.
- They want the source of a clip, a quote or the "make no mistakes" meme.
- They want to know who said what about it, for and against.

## Do Not Use It For

- News after 18 December 2026.
- Neutral facts from the poteto page. That page is fan satire.
- A contested moment stated as settled. The timeline marks each one.

## Get the Timeline as JSON

${endpoint.what} No key needed.

\`\`\`bash
${endpoint.example}
\`\`\`

## Read Any Page as Markdown

${pageList}

- The whole site in one file: ${origin}llms-full.txt
- The page index as JSON: ${origin}site.json

## Send Someone to One Part

- One day: ${origin}#d-2026-12-13
- Soundboard: ${origin}#sounds
- One sound: ${origin}#sounds/pause-it
- Game: ${origin}#shift
- Prompt generator: ${origin}#forge

${cite}${credit(`${NAME} for agents`, origin + "agents.md").slice(1)}`);
  put("llms.txt", `# ${NAME}\n\n> ${SUMMARY}\n\n${FAN}\n\nAgent guide: ${origin}agents.md\n\n## Pages\n\n${pageList}\n\n## Data\n\n- [${endpoint.name}](${origin}timeline.json): ${endpoint.what}\n\n${cite}`);
  put("llms-full.txt", `# ${NAME}\n\n> ${SUMMARY}\n\n${pages.map((g) => g.body).join("\n\n")}`);
  put("site.json", JSON.stringify({ name: NAME, url: origin, summary: SUMMARY, author: AUTHOR, agent_guide: origin + "agents.md",
    pages: pages.map((g) => ({ title: g.title, description: g.description, url: g.url, markdown: origin + g.md })), endpoints: [endpoint] }, null, 2));

  // Cloudflare reads these two files. GitHub Pages ignores them.
  const link = (file) => `  Link: <${origin}${file}>; rel="alternate"; type="text/markdown"`;
  const canon = (url) => `  Link: <${url}>; rel="canonical"`;
// browsers keep fonts for a year and pictures and clips for 30 days. Give a changed picture a new name.
  const keep = ["img/*", "media/*", "sounds/*"].map((p) => `/${p}\n  Cache-Control: public, max-age=2592000\n`).join("") + "/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n";
  put("_headers", pages.map((g) => `/${g.url.slice(origin.length)}\n${link(g.md)}\n/${g.md}\n${canon(g.url)}\n`).join("") + keep);
  put("_redirects", "/AGENTS.md /agents.md 301\n");
  console.log(`agent files: ${pages.length} pages as Markdown, agents.md, llms.txt, llms-full.txt, site.json, timeline.json`);
}
