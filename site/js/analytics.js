/* Analytics for makenomistakes.atharvashah.com.
   Paste your two IDs below. Leave one empty to turn that tool off.
   Nothing loads on localhost, so testing never pollutes the numbers.
   It runs by default. A visitor turns it off at /privacy#choice, which writes "off" under visit-count in localStorage. */
(() => {
  const GA_ID = "GTM-TC3SMHSL"; // Google tag: a GA4 ID (G-...) or a Tag Manager container (GTM-...)
  const POSTHOG_KEY = "";      // PostHog project API key, starts with phc_
  const POSTHOG_HOST = "https://us.i.posthog.com"; // use https://eu.i.posthog.com for an EU project

  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  const off = () => { try { return localStorage.getItem("visit-count") === "off"; } catch { return false; } };
  const queue = [];
  window.mnmTrack = (name, props = {}) => {
    if (local || off()) return;
    if (window.gtag) window.gtag("event", name, props);
    if (GA_ID.startsWith("GTM-") && window.dataLayer) window.dataLayer.push({ event: name, ...props });
    if (window.posthog?.capture) window.posthog.capture(name, props); else queue.push([name, props]);
  };
  if (local || off()) return;

  if (GA_ID) {
    const s = document.createElement("script");
    const gtm = GA_ID.startsWith("GTM-");
    s.async = true; s.src = gtm ? `https://www.googletagmanager.com/gtm.js?id=${GA_ID}` : `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    if (!gtm) window.gtag("config", GA_ID);
  }

  if (POSTHOG_KEY) {
    /* PostHog's official loader snippet */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag identify alias set_config people.set".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(POSTHOG_KEY, { api_host: POSTHOG_HOST, person_profiles: "identified_only", persistence: "memory", capture_pageview: true, capture_pageleave: true });
    queue.splice(0).forEach(([n, p]) => window.posthog.capture(n, p));
  }

  /* one listener records every action that matters */
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("a, button"); if (!el) return;
    const t = (name, props) => window.mnmTrack(name, props);
    if (el.dataset.tab) return t("tab_open", { tab: el.dataset.tab });
    if (el.dataset.tabLink) return t("tab_open", { tab: el.dataset.tabLink, from: "link" });
    if (el.dataset.yt) return t("clip_play", { source: "youtube", id: el.dataset.yt });
    if (el.classList.contains("tw__play")) return t("clip_play", { source: "x" });
    if (el.dataset.goday) return t("jump_to_day", { day: el.dataset.goday });
    if (el.dataset.go) return t("pick_day", { day: el.dataset.go });
    const id = el.id;
    if (el.dataset.passX !== undefined) return t("share", { where: id || el.closest("[id]")?.id });
    if (el.dataset.newsOpen !== undefined) return t("newsletter_open", { where: el.closest("[id]")?.id || "footer" });
    if (id === "forge-copy") return t("copy_prompt");
    if (id === "g-start" || id === "g-again") return t("game_start");
    if (id === "bot-launch") return t("bot_open");
    if (el.tagName === "A" && el.target === "_blank") {
      let host = ""; try { host = new URL(el.href).hostname; } catch {}
      t("outbound_click", { host, url: el.href });
    }
  }, { capture: true });
  document.addEventListener("submit", (ev) => { if (ev.target.id === "bot-form") window.mnmTrack("bot_message"); }, true);
})();
