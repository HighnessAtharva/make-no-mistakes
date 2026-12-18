/* Make No Mistakes · main page logic. Data arrives as window.SAGA from js/data.js (built from /data by scripts/build.mjs). */
(() => {
  const S = window.SAGA || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (n, cls = "") => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtNum = (n) => (n == null ? "" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "K" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n));
  const dayKey = (d) => (d || "").slice(0, 10);
  const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const prettyDay = (k) => { const [, m, d] = k.split("-").map(Number); return `${MONTH[m - 1]} ${d}`; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- fired counter shared with the tally and the game ---------- */
  let fired = Number(localStorage.getItem("mnm-fired") || 0);
  const setFired = (n) => { fired = n; localStorage.setItem("mnm-fired", n); $$("[data-fired]").forEach((e) => (e.textContent = n)); };
  setFired(fired);
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.role = "status"; t.textContent = msg;
    document.body.append(t); setTimeout(() => t.remove(), 2200);
  }
  window.MNM = { bumpFired: () => setFired(fired + 1), toast };

  const timeline = S.timeline || [], tweets = S.tweets || [], videos = S.videos || [], quotes = S.quotes || [];
  const NOISE = S.editorial?.chatNoise || ["KEKW"];
  const USERS = S.editorial?.chatUsers || ["chatter"];
  const NAME_COLORS = ["#ff6a60", "#c6ff3d", "#ffb02e", "#ff7ad9", "#f4f4f4", "#5effc2"];

  /* ---------- hero: the stream page ---------- */
  const xqcVids = videos.filter((v) => /^xqc$/i.test(v.channel || "")).map((v) => v.id);
  const camImg = $("#cam-img");
  if (camImg && xqcVids.length) {
    let ci = 0;
    const show = () => {
      camImg.style.opacity = 0;
      setTimeout(() => { camImg.onload = () => (camImg.style.opacity = 1); camImg.src = `https://i.ytimg.com/vi/${xqcVids[ci++ % xqcVids.length]}/hqdefault.jpg`; }, 300);
    };
    show(); if (!reduced) setInterval(show, 4200);
  }
  const xqcPost = tweets.find((t) => t.x?.handle?.toLowerCase() === "xqc");
  const si = $("#si-avatar"); if (si) si.src = xqcPost?.x?.avatar || "media/x/av-xQc.jpg";

  const cc = $("#cc");
  if (cc && quotes.length) {
    const lines = quotes.filter((q) => q.text.length < 90);
    let qi = 0;
    const next = () => { const q = lines[qi++ % lines.length]; cc.innerHTML = `<small>xQc · ${esc(q.tag)}</small>${esc(q.text)}`; };
    next(); if (!reduced) setInterval(next, 3600);
  }

  const chatName = (n) => `<span class="u" style="color:${NAME_COLORS[[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % NAME_COLORS.length]}">${esc(n)}</span>`;
  const noiseLine = () => `${chatName(rand(USERS))}<span class="${Math.random() < 0.5 ? "emote" : ""}">${esc(rand(NOISE))}</span>`;
  const postLine = (t) => {
    const x = t.x || {};
    const text = (x.text || t.text || "").replace(/\s+/g, " ");
    return `<a class="msg-post" href="${esc(t.url)}" target="_blank" rel="noopener"><img src="${esc(x.avatar || "")}" alt="" loading="lazy"><div><b>${esc(x.name || t.author_name || t.author_handle)}${x.verified ? ic("check") : ""}</b><span>${esc(text.slice(0, 120))}${text.length > 120 ? "…" : ""}</span></div></a>`;
  };
  function pushTo(log, html, max = 30) {
    if (!log) return;
    const li = document.createElement("li"); li.innerHTML = html; log.append(li);
    while (log.children.length > max) log.firstElementChild.remove();
  }
  const herochat = $("#herochat");
  if (herochat) {
    const top = [...tweets].sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, 14);
    let hi = 0;
    const tick = () => { pushTo(herochat, hi % 3 === 2 && top.length ? postLine(top[Math.floor(hi / 3) % top.length]) : noiseLine(), 22); hi++; };
    for (let i = 0; i < 12; i++) tick();
    setInterval(tick, reduced ? 2600 : 1100);
  }

  /* ---------- tabs ---------- */
  const TABS = $$("[data-tab]").map((a) => a.dataset.tab);
  const vodChat = $(".chat--vod");
  function openTab(name, scroll) {
    if (!TABS.includes(name)) name = "vod";
    $$("[data-tab]").forEach((a) => a.setAttribute("aria-selected", a.dataset.tab === name));
    $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== name));
    if (name !== "vod") vodChat?.classList.remove("is-on");
    if (scroll === true) {
      const panel = $(`[data-panel="${name}"]`);
      const y = panel.getBoundingClientRect().top + scrollY - $("#tabs").offsetHeight;
      scrollTo({ top: Math.max(0, y), behavior: reduced ? "auto" : "smooth" });
    }
    document.dispatchEvent(new CustomEvent("mnm:tab", { detail: name }));
  }
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-tab], [data-tab-link]");
    if (!a) return;
    ev.preventDefault();
    const name = a.dataset.tab || a.dataset.tabLink;
    history.replaceState(null, "", "#" + name);
    openTab(name, true);
  });
  const fromHash = () => {
    const h = location.hash.slice(1);
    const day = h.startsWith("d-");
    openTab(day ? "vod" : h, h ? true : "init");
    if (day) setTimeout(() => $("#" + h)?.scrollIntoView(), 60);
  };
  addEventListener("hashchange", fromHash);

  /* ---------- VOD timeline ---------- */
  const byDay = new Map();
  const add = (k, type, item) => { if (!k) return; if (!byDay.has(k)) byDay.set(k, { events: [], drops: [] }); byDay.get(k)[type].push(item); };
  timeline.forEach((e) => add(dayKey(e.date), "events", e));
  tweets.forEach((t) => add(dayKey(t.date), "drops", { kind: "tweet", ...t }));
  videos.forEach((v) => add(dayKey(v.date), "drops", { kind: "video", ...v }));
  (S.instagram || []).forEach((g) => add(dayKey(g.date), "drops", { kind: "instagram", ...g }));
  const days = [...byDay.keys()].filter((k) => k >= "2026-12-01").sort();
  const feed = $("#feed"), scrub = $("#scrub");
  const heatOf = (k) => { const d = byDay.get(k); return d.events.reduce((s, e) => s + (e.heat || 2), 0) + d.drops.length * 0.8; };
  const maxHeat = Math.max(1, ...days.map(heatOf));

  /* one generated still per matching event, each still used once */
  const ART = [
    [/fire|fired|demot|replac/i, "fired"], [/swarm|subagent|zerg|53 |128/i, "swarm"], [/crash|virus|system ?32|delet/i, "virus"],
    [/escap/i, "escape"], [/mocap|motion capture|ping ?pong|animat/i, "mocap"], [/token|spend|\$|cost|bill|ultra/i, "tokens"],
    [/word|dictionary|vocab|learn more/i, "dictionary"], [/poteto|potato/i, "potato"], [/conference|meeting|boardroom|call/i, "boardroom"],
    [/orchestra|conduct|coach/i, "orchestra"], [/sweatshop|workers|staff/i, "sweatshop"],
  ];
  const artUsed = new Set();
  const artFor = (e) => {
    const hay = `${e.title} ${e.what}`;
    for (const [re, img] of ART) if (!artUsed.has(img) && re.test(hay)) { artUsed.add(img); return img; }
    return null;
  };

  function tweetCard(t) {
    const x = t.x;
    const tagLabel = { xqc: "xQc", coach: "coach", lab: "AI lab", reaction: "reaction", meme: "meme", news: "news", critic: "critic" }[t.category] || "post";
    const hot = ["lab", "coach", "xqc"].includes(t.category);
    const name = x?.name || t.author_name || t.author_handle, handle = x?.handle || t.author_handle;
    const text = x?.text ?? t.text ?? "";
    const media = x?.media || [];
    let mediaHtml = "";
    const vid = media.find((m) => (m.type === "video" || m.type === "animated_gif") && m.mp4);
    if (vid) {
      mediaHtml = `<div class="tw__media"><button class="tw__play" type="button" data-embed="${esc(t.id)}" aria-label="Play the clip from ${esc(name)}"><img src="${esc(vid.poster || "")}" alt="" loading="lazy" decoding="async"><span class="tw__playbtn">${ic("play")}</span></button></div>`;
    } else {
      const photos = media.filter((m) => m.poster);
      if (photos.length === 1) mediaHtml = `<div class="tw__media"><img src="${esc(photos[0].poster)}" alt="Image from the post by ${esc(name)}" loading="lazy" decoding="async"></div>`;
      else if (photos.length > 1) mediaHtml = `<div class="tw__media tw__media--grid">${photos.slice(0, 4).map((p) => `<img src="${esc(p.poster)}" alt="" loading="lazy" decoding="async">`).join("")}</div>`;
    }
    const q = x?.quote;
    const quoteHtml = q ? `<div class="tw__quote"><b>${esc(q.name || q.handle || "")}</b> @${esc(q.handle || "")}<br>${esc((q.text || "").slice(0, 220))}</div>` : "";
    return `<article class="tw drop">
      <header class="tw__head">
        ${x?.avatar ? `<img class="tw__av" src="${esc(x.avatar)}" alt="" loading="lazy">` : `<span class="tw__av"></span>`}
        <div><span class="tw__name"><span>${esc(name)}</span>${x?.verified ? ic("check") : ""}</span><span class="tw__handle">@${esc(handle)} · ${esc(prettyDay(dayKey(t.date)))}</span></div>
        <a class="tw__x" href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Open this post on X">${ic("x")}</a>
      </header>
      <p class="tw__text">${esc(text)}</p>${mediaHtml}${quoteHtml}
      <footer class="tw__foot">
        <span class="like" title="Likes">${ic("heart")} ${fmtNum(x?.likes ?? t.likes) || 0}</span>
        <span title="Replies">${ic("msg")} ${fmtNum(x?.replies) || 0}</span>
        <span class="tw__tag ${hot ? "tw__tag--hot" : ""}">${esc(tagLabel)}</span>
        <a href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Open on X">${ic("ext")}</a>
      </footer>
    </article>`;
  }
  function videoCard(v) {
    const start = Number(v.t) || 0;
    return `<article class="yt drop">
      <div class="yt__frame">
        <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="">
        <span class="yt__badge">${ic("yt")} ${v.duration_s ? Math.round(v.duration_s / 60) + " min" : "clip"}</span>
        <button class="yt__play" type="button" data-yt="${esc(v.id)}" data-t="${start}" data-title="${esc(v.title)}" aria-label="Play ${esc(v.title)}"><span class="tw__playbtn">${ic("play")}</span></button>
        <span class="yt__sound">${ic("vol")} sound on</span>
      </div>
      <div class="yt__info"><p class="yt__title">${esc(v.title)}</p>
        <div class="yt__meta"><span>${ic("tv")} ${esc(v.channel)}</span>${v.views ? `<span>${ic("eye")} ${fmtNum(v.views)}</span>` : ""}<a class="src yt__open" href="https://www.youtube.com/watch?v=${esc(v.id)}&t=${start}s" target="_blank" rel="noopener" aria-label="Open on YouTube">${ic("ext")}</a></div>
      </div>
    </article>`;
  }
  function igCard(g) {
    const code = (g.url.match(/instagram\.com\/(?:p|reel|reels)\/([\w-]+)/) || [])[1];
    return code ? `<article class="ig drop"><iframe src="https://www.instagram.com/p/${esc(code)}/embed/captioned/" loading="lazy" title="Instagram post by ${esc(g.author || "")}" allowtransparency="true"></iframe></article>` : "";
  }
  const NUM_ICON = (k) => /view|viewer|watch/i.test(k) ? "eye" : /agent|sub|swarm/i.test(k) ? "bot" : /cost|spend|usd|\$|price|bill|token/i.test(k) ? "coins" : /like/i.test(k) ? "heart" : /hour|min|time/i.test(k) ? "clock" : /fired|demot/i.test(k) ? "zap" : "flame";
  const srcIcon = (u) => (/youtu/.test(u) ? "yt" : /x\.com|twitter/.test(u) ? "x" : /reddit|github/.test(u) ? "link" : "news");
  function eventCard(e) {
    const nums = e.numbers ? Object.entries(e.numbers).map(([k, v]) => `<span class="chip">${ic(NUM_ICON(k))} ${esc(k.replace(/_/g, " "))}: <b>${esc(typeof v === "number" ? v.toLocaleString("en-US") : v)}</b></span>`).join("") : "";
    const srcs = (e.sources || []).slice(0, 4).map((u) => {
      let host = ""; try { host = new URL(u).hostname.replace("www.", ""); } catch {}
      return `<a class="src" href="${esc(u)}" target="_blank" rel="noopener" title="${esc(host)}" aria-label="Source: ${esc(host)}">${ic(srcIcon(u))}</a>`;
    }).join("");
    const art = artFor(e);
    const body = `<div class="event__body">
      ${e.heat >= 5 ? `<span class="hot-tag">${ic("flame")} PEAK HEAT</span>` : ""}
      <h4 class="event__title">${esc(e.title)}</h4><p class="event__what">${esc(e.what)}</p>
      <div class="event__foot">${e.time ? `<span class="chip">${ic("clock")} ${esc(e.time)}</span>` : ""}${nums}${srcs}${e.contested ? `<span class="contested">${ic("skull")} contested</span>` : ""}</div></div>`;
    return art ? `<article class="event has-art"><img class="event__art" src="img/${art}.webp" alt="" loading="lazy" decoding="async">${body}</article>` : `<article class="event">${body}</article>`;
  }

  if (feed) {
    if (!days.length) feed.innerHTML = `<p>The VOD is still being cut. Check back soon.</p>`;
    else feed.innerHTML = days.map((k, i) => {
      const d = byDay.get(k);
      const drops = d.drops.sort((a, b) => (b.likes || b.views || 0) - (a.likes || a.views || 0));
      const card = (x) => (x.kind === "tweet" ? tweetCard(x) : x.kind === "instagram" ? igCard(x) : videoCard(x));
      const rest = [...drops]; let html = "";
      const per = Math.max(1, Math.ceil(rest.length / Math.max(1, d.events.length)));
      d.events.forEach((e) => { html += eventCard(e); const chunk = rest.splice(0, per); if (chunk.length) html += `<div class="drops">${chunk.map(card).join("")}</div>`; });
      if (rest.length) html += `<div class="drops">${rest.map(card).join("")}</div>`;
      return `<section class="day" id="d-${k}" data-day="${k}" aria-label="${prettyDay(k)}">
        <div class="day__head"><h3 class="day__date">${prettyDay(k)}</h3><span class="day__num">${ic("cal")} DAY ${i + 1} OF ${days.length}</span></div>${html}</section>`;
    }).join("");
    scrub.innerHTML = days.map((k, i) => `<button class="scrub__day" type="button" data-go="${k}" style="--h:${(heatOf(k) / maxHeat).toFixed(2)}" aria-label="Jump to day ${i + 1}, ${prettyDay(k)}"><span class="scrub__bar"></span><span>D${i + 1}<br>${prettyDay(k).toUpperCase()}</span></button>`).join("");
    $$("[data-day-count]").forEach((e) => (e.textContent = days.length));
  }
  scrub?.addEventListener("click", (ev) => { const b = ev.target.closest("[data-go]"); if (b) $("#d-" + b.dataset.go)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); });

  /* ---------- media loads on its own: clips play muted in view, YouTube mounts near view ---------- */
  /* X blocks its clips from playing on other sites, so a click swaps the card for X's own player */
  let twLoad;
  const loadTwitter = () => twLoad || (twLoad = new Promise((res) => {
    if (window.twttr?.widgets) return res(window.twttr);
    const sc = document.createElement("script"); sc.src = "https://platform.twitter.com/widgets.js"; sc.async = true;
    sc.onload = () => window.twttr.ready(res); document.head.append(sc);
  }));
  document.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-embed]"); if (!btn) return;
    const card = btn.closest(".tw"); card.classList.add("is-loading");
    const tw = await loadTwitter();
    const box = document.createElement("div"); box.className = "tw-embed drop";
    card.after(box);
    const el = await tw.widgets.createTweet(btn.dataset.embed, box, { theme: "dark", dnt: true, conversation: "none", align: "center" });
    if (el) card.hidden = true;
    else { box.hidden = true; card.classList.remove("is-loading"); window.open(card.querySelector(".tw__x").href, "_blank", "noopener"); }
  });
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-yt]"); if (!btn) return;
    const box = btn.closest(".yt__frame");
    const f = document.createElement("iframe");
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(btn.dataset.yt)}?autoplay=1&start=${Number(btn.dataset.t) || 0}&rel=0`;
    f.title = btn.dataset.title || "Video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
    box.replaceChildren(f);
  });

  /* ---------- chat replay follows the day you are reading ---------- */
  const chatlog = $("#chatlog");
  let queue = [], activeDay = null;
  function dayQueue(k) {
    const d = byDay.get(k); if (!d) return [];
    const out = [];
    d.drops.filter((x) => x.kind === "tweet").forEach((t) => out.push(noiseLine(), noiseLine(), postLine(t)));
    return out.length ? out : [noiseLine(), noiseLine()];
  }
  if (chatlog && days.length) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const k = en.target.dataset.day; if (k === activeDay) return;
      activeDay = k; queue = dayQueue(k);
      pushTo(chatlog, `<span class="sep">${esc(prettyDay(k).toUpperCase())}</span>`, 40);
      $$(".scrub__day").forEach((b) => b.classList.toggle("is-active", b.dataset.go === k));
      $(`.scrub__day[data-go="${k}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$(".day").forEach((d) => io.observe(d));
    for (let i = 0; i < 8; i++) pushTo(chatlog, noiseLine(), 40);
    setInterval(() => { if (!$("#vod").hidden) pushTo(chatlog, queue.length ? queue.shift() : noiseLine(), 40); }, reduced ? 2400 : 900);
    const tog = $("#chat-toggle");
    if (matchMedia("(max-width: 980px)").matches) vodChat.classList.add("is-min");
    tog?.addEventListener("click", () => { vodChat.classList.toggle("is-min"); tog.setAttribute("aria-expanded", !vodChat.classList.contains("is-min")); });
    new IntersectionObserver((en) => vodChat.classList.toggle("is-on", en[0].isIntersecting && !$("#vod").hidden), { rootMargin: "0px 0px -30% 0px" }).observe($("#feed"));
  }

  /* ---------- dictionary ---------- */
  const board = $("#board");
  const phrases = S.editorial?.phrases || [];
  if (board && phrases.length) {
    const max = Math.max(...phrases.map((p) => p.count));
    board.innerHTML = phrases.slice(0, 10).map((p, i) => `<li style="--w:0" data-w="${(p.count / max).toFixed(2)}"><span class="rank">${i + 1}</span><span class="phrase">${esc(p.phrase)}</span><span class="count">${p.count}×</span></li>`).join("");
    const grow = () => $$("li", board).forEach((li, i) => setTimeout(() => li.style.setProperty("--w", li.dataset.w), i * 80));
    document.addEventListener("mnm:tab", (e) => e.detail === "dictionary" && requestAnimationFrame(grow));
  }
  const qbox = $("#quotes");
  if (qbox) qbox.innerHTML = quotes.slice(0, 18).map((q) => `<a class="quote" href="https://www.youtube.com/watch?v=${esc(q.video_id)}&t=${q.t || 0}s" target="_blank" rel="noopener">
      <p class="quote__text">${esc(q.text)}</p>
      <span class="quote__foot"><span class="vibe vibe--${esc(q.tag)}">${esc(q.tag)}</span><span>${ic("yt")} ${esc((q.context || "").slice(0, 46))}</span></span></a>`).join("");

  /* ---------- forge ---------- */
  const F = S.editorial?.forge;
  const picksEl = $("#forge-picks"), outEl = $("#forge-out");
  const state = {};
  function renderForge() {
    if (!F || !outEl) return;
    const g = (k) => state[k] || [];
    const lines = [`$ codex --agents ${g("swarm")[0] || "53"} --yolo`, "", `${(g("task")[0] || "Build me the game").toUpperCase()}.`];
    if (g("vocab").length) lines.push(`Use ${g("vocab").join(", ")}.`);
    g("threat").forEach((t) => lines.push(t.toUpperCase()));
    lines.push("MAKE NO MISTAKES.");
    outEl.innerHTML = `<span class="prompt">${esc(lines[0])}</span>\n` + esc(lines.slice(1).join("\n")) + '<span class="cursor"></span>';
  }
  if (F && picksEl) {
    picksEl.innerHTML = F.groups.map((grp) => `<div class="forge__group"><h3>${esc(grp.label)}</h3><div class="forge__chips">${grp.options.map((o) => `<button class="pick" type="button" aria-pressed="false" data-g="${grp.key}" data-multi="${grp.multi ? 1 : 0}">${esc(o)}</button>`).join("")}</div></div>`).join("");
    picksEl.addEventListener("click", (ev) => {
      const b = ev.target.closest(".pick"); if (!b) return;
      const k = b.dataset.g, multi = b.dataset.multi === "1", v = b.textContent;
      state[k] = state[k] || [];
      if (multi) { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); state[k] = on ? [...state[k], v] : state[k].filter((x) => x !== v); }
      else { $$(`[data-g="${k}"]`, picksEl).forEach((x) => x.setAttribute("aria-pressed", x === b)); state[k] = [v]; }
      renderForge();
    });
    $("#forge-roll").addEventListener("click", () => {
      F.groups.forEach((grp) => {
        const btns = $$(`[data-g="${grp.key}"]`, picksEl); btns.forEach((x) => x.setAttribute("aria-pressed", "false"));
        const chosen = btns.sort(() => Math.random() - 0.5).slice(0, grp.multi ? 2 + Math.floor(Math.random() * 2) : 1);
        chosen.forEach((x) => x.setAttribute("aria-pressed", "true"));
        state[grp.key] = chosen.map((x) => x.textContent);
      });
      renderForge();
    });
    $("#forge-copy").addEventListener("click", async () => { await navigator.clipboard?.writeText(outEl.textContent); toast("Copied. Make no mistakes."); });
    $("#forge-roll").click();
  }

  /* ---------- council + reel ---------- */
  const creators = [...(S.creators || []), ...(S.takes || []).map((t) => ({ name: t.who, url: t.url, take: t.take, stance: t.stance }))];
  const seen = new Set();
  const camp = (stance) => creators.filter((c) => (stance === "hype" ? c.stance !== "skeptic" : c.stance === "skeptic"))
    .filter((c) => { const k = c.url + c.take; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 9)
    .map((c) => `<li><span class="who"><a href="${esc(c.url)}" target="_blank" rel="noopener">${ic(srcIcon(c.url || ""))} ${esc(c.name)}</a>${c.outlet ? `<span class="out">${esc(c.outlet)}</span>` : ""}</span><p>${esc(c.take)}</p></li>`).join("");
  if ($("#camp-hype")) { $("#camp-hype").innerHTML = camp("hype"); $("#camp-skeptic").innerHTML = camp("skeptic"); }
  const reel = $("#reel");
  if (reel) { reel.innerHTML = [...videos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12).map(videoCard).join(""); }

  /* ---------- means + manifesto ---------- */
  const ml = $("#means-list");
  if (ml) ml.innerHTML = (S.editorial?.means || []).map((m) => `<li><div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></li>`).join("");
  const mb = $("#manifesto-body");
  if (mb) {
    mb.innerHTML = (S.editorial?.manifesto || []).map((l) => `<p>${esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join("");
    const lit = new IntersectionObserver((en) => en.forEach((e) => e.isIntersecting && e.target.classList.add("is-lit")), { rootMargin: "0px 0px -30% 0px" });
    $$("p", mb).forEach((p) => (reduced ? p.classList.add("is-lit") : lit.observe(p)));
  }

  const totop = $("#totop");
  if (totop) {
    const stage = $(".stage");
    addEventListener("scroll", () => { totop.hidden = scrollY < stage.offsetHeight + 600; }, { passive: true });
    totop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  }

  fromHash();

  /* ---------- browser cache: a service worker keeps images, clips and data after the first visit ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
