// Gives an AI agent the Markdown copy of a page when it asks for text/markdown. People get the same HTML as before.
import { agentWorker } from "../scripts/agent-worker.mjs";

const kit = agentWorker({ site: "https://makenomistakes.atharvashah.com" });

export default {
  async fetch(request, env, ctx) {
    const res = await kit.fetch(request, env, ctx);
    const link = res.headers.get("link");
    // Pages here have no trailing slash, so an address such as /poteto/ would point at a redirect.
    const slash = /(\/(?:poteto|lucky-draw|privacy|terms))\/>/;
    if (!slash.test(link ?? "")) return res;
    const out = new Response(res.body, res);
    out.headers.set("link", link.replace(slash, "$1>"));
    return out;
  },
};
