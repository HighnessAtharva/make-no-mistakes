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
  const EMOTES = /\b(KEKW|OMEGALUL|PogU|Pog|Clap|LULW|monkaS|ICANT|LETHIMCOOK)\b/g;
  const emoteText = (t) => esc(t).replace(EMOTES, '<span class="emo">$1</span>');
  const badge = (n) => { const h = [...n].reduce((s, c) => s + c.charCodeAt(0), 0); return h % 5 === 0 ? `<span class="badge-sub badge-mod" title="Mod">${ic("zap")}</span>` : h % 3 === 0 ? `<span class="badge-sub" title="Sub">${ic("flame")}</span>` : ""; };
  const noiseLine = () => { const u = rand(USERS); return `${badge(u)}${chatName(u)}<span>${emoteText(rand(NOISE))}</span>`; };
  /* a real post in chat: open it on X, or jump to its day in the VOD */
  const postLine = (t, pinned) => {
    const x = t.x || {};
    const text = (x.text || t.text || "").replace(/\s+/g, " ");
    const m = (x.media || []).find((mm) => mm.poster);
    const isVid = m && m.type !== "photo";
    const day = dayKey(t.date);
    return `<div class="rp">
      <div class="rp__top"><img src="${esc(x.avatar || "")}" alt="" loading="lazy"><span class="rp__who"><span>${esc(x.name || t.author_name || t.author_handle)}</span>${x.verified ? ic("check") : ""}</span><span class="rp__tag">${pinned ? "TOP POST" : "REAL POST"}</span></div>
      <a class="rp__body" href="${esc(t.url)}" target="_blank" rel="noopener"><p>${esc(text)}</p>${m ? `<span class="rp__thumb"><img src="${esc(m.poster)}" alt="" loading="lazy">${isVid ? ic("play") : ""}</span>` : ""}</a>
      <div class="rp__foot"><span class="like">${ic("heart")} ${fmtNum(x.likes ?? t.likes) || 0}</span><button type="button" data-goday="${day}">${ic("cal")} ${prettyDay(day)} in the VOD</button><a class="rp__x" href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Open on X">${ic("x")}</a></div>
    </div>`;
  };
  function pushTo(log, html, max = 30) {
    if (!log) return;
    const li = document.createElement("li"); li.innerHTML = html; log.append(li);
    while (log.children.length > max) log.firstElementChild.remove();
  }
  const herochat = $("#herochat");
  if (herochat) {
    const ranked = [...tweets].sort((a, b) => (b.x?.likes ?? b.likes ?? 0) - (a.x?.likes ?? a.likes ?? 0));
    const pin = $("#herochat-pin");
    if (pin && ranked[0]) pin.innerHTML = `<span class="pin__label">${ic("flame")} Pinned · most liked post</span>${postLine(ranked[0], true)}`;
    const top = ranked.slice(1, 60);
    let hi = 0, paused = false, visible = true;
    const tick = () => { pushTo(herochat, hi % 2 === 1 && top.length ? postLine(top[Math.floor(hi / 2) % top.length]) : noiseLine(), 18); hi++; };
    for (let i = 0; i < 9; i++) tick();
    setInterval(() => { if (!paused && visible) tick(); }, reduced ? 2800 : 1400);
    const chatBox = $(".chat--hero"), pausedTag = $("#herochat-paused");
    const setPause = (v) => { paused = v; pausedTag.hidden = !v; };
    herochat.addEventListener("mouseenter", () => setPause(true));
    herochat.addEventListener("mouseleave", () => setPause(false));
    herochat.addEventListener("focusin", () => setPause(true));
    herochat.addEventListener("focusout", () => setPause(false));
    new IntersectionObserver((en) => (visible = en[0].isIntersecting)).observe(chatBox);
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-goday]"); if (!b) return;
    history.replaceState(null, "", "#vod");
    openTab("vod");
    const go = () => $("#d-" + b.dataset.goday)?.scrollIntoView({ behavior: "auto" });
    setTimeout(go, 30); setTimeout(go, 700); setTimeout(go, 1600);
  });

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
    [/fire|fired|demot|replac/i, "dsKDi7XLJ6E"], [/swarm|subagent|zerg|53 |128/i, "sfAN5zGrC2w"], [/crash|virus|system ?32|delet/i, "BReOaL7Fdh8"],
    [/escap/i, "KE5rMR-Gsdk"], [/mocap|motion capture|ping ?pong|animat/i, "xn62VNS-IsM"], [/token|spend|\$|cost|bill|ultra/i, "MtjJWpuJW4M"],
    [/word|dictionary|vocab|learn more/i, "3IQHJRR7Fhw"], [/poteto|potato/i, "eHJsHiJgPNM"], [/conference|meeting|boardroom|call/i, "9Ua34HrWjXc"],
    [/orchestra|conduct|coach/i, "7_qAsnNL1ig"], [/sweatshop|workers|staff/i, "hchAxhGURCY"],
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
    return art ? `<article class="event has-art"><img class="event__art" src="img/real/${art}.webp" alt="" loading="lazy" decoding="async">${body}</article>` : `<article class="event">${body}</article>`;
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
  scrub?.addEventListener("click", (ev) => { const b = ev.target.closest("[data-go]"); if (!b) return; const go = (m) => $("#d-" + b.dataset.go)?.scrollIntoView({ behavior: m }); go(reduced ? "auto" : "smooth"); setTimeout(() => go("auto"), 1200); });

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
    d.drops.filter((x) => x.kind === "tweet").forEach((t) => out.push(noiseLine(), postLine(t)));
    return out.length ? out : [noiseLine(), postLine(rand(tweets)), noiseLine()];
  }
  if (chatlog && days.length) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const k = en.target.dataset.day; if (k === activeDay) return;
      activeDay = k; queue = dayQueue(k);
      const cd = $("#chat-day"); if (cd) cd.innerHTML = `${ic("cal")} Day ${days.indexOf(k) + 1} · ${esc(prettyDay(k))}`;
      $$(".scrub__day").forEach((b) => b.classList.toggle("is-active", b.dataset.go === k));
      $(`.scrub__day[data-go="${k}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$(".day").forEach((d) => io.observe(d));
    for (let i = 0; i < 8; i++) pushTo(chatlog, noiseLine(), 40);
    let vt = 0; setInterval(() => { if ($("#vod").hidden) return; vt++; pushTo(chatlog, queue.length ? queue.shift() : vt % 3 === 0 ? postLine(rand(tweets)) : noiseLine(), 40); }, reduced ? 2400 : 1100);
    const tog = $("#chat-toggle");
    if (matchMedia("(max-width: 980px)").matches) vodChat.classList.add("is-min");
    tog?.addEventListener("click", () => { vodChat.classList.toggle("is-min"); tog.setAttribute("aria-expanded", !vodChat.classList.contains("is-min")); });
    new IntersectionObserver((en) => vodChat.classList.toggle("is-on", en[0].isIntersecting && !$("#vod").hidden), { rootMargin: "0px 0px -30% 0px" }).observe($("#feed"));
  }

  /* ---------- nav grows once it sticks ---------- */
  const tabsEl = $("#tabs");
  if (tabsEl) {
    let tick = 0;
    const check = () => { tick = 0; const top = parseFloat(getComputedStyle(tabsEl).top) || 0; tabsEl.classList.toggle("is-stuck", scrollY > 40 && tabsEl.getBoundingClientRect().top <= top + 1); };
    addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(check); }, { passive: true });
    check();
  }

  /* ---------- soundboard ---------- */
  const sbGrid = $("#sb-grid");
  const SOUNDS = S.sounds || [];
  if (sbGrid && SOUNDS.length) {
    const CATS = { all: "All", rage: "Rage", swarm: "Swarm it", fired: "Fired", delusion: "Delusion", money: "Money", panic: "Panic", words: "Big words", misc: "Misc" };
    const present = ["all", ...Object.keys(CATS).filter((c) => c !== "all" && SOUNDS.some((s) => s.cat === c))];
    const catsEl = $("#sb-cats"), nowEl = $("#sb-now"), stack = $("#sb-stack");
    let cat = "all";
    const playing = new Set();
    catsEl.innerHTML = present.map((c) => `<button type="button" class="sb__cat" data-cat="${c}" aria-pressed="${c === "all"}">${CATS[c]}</button>`).join("");
    const draw = () => {
      const list = SOUNDS.filter((s) => cat === "all" || s.cat === cat);
      sbGrid.innerHTML = list.map((s, i) => `<div class="pad pad--${esc(s.cat)}" style="--dur:${s.dur}s">
          <button class="pad__hit" type="button" data-sound="${esc(s.id)}" aria-label="${esc(s.label)}">
            <span class="pad__top">${i < 9 ? `<kbd>${i + 1}</kbd>` : ""}<span class="pad__cat">${esc(CATS[s.cat] || "Misc")}</span></span>
            <span class="pad__label">${esc(s.label)}</span>
            <span class="pad__eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="pad__bar"></span>
          </button>
          <a class="pad__src" href="https://www.youtube.com/watch?v=${esc(s.video)}&t=${s.t}s" target="_blank" rel="noopener" aria-label="Watch where this line comes from">${ic("yt")}</a>
        </div>`).join("");
    };
    const stopAll = () => { playing.forEach((a) => { a.pause(); a.currentTime = 0; a.onended?.(); }); playing.clear(); $("#sb-air")?.classList.remove("is-live"); };
    const play = (id) => {
      const s = SOUNDS.find((x) => x.id === id); if (!s) return;
      if (!stack.checked) stopAll();
      const pad = sbGrid.querySelector(`[data-sound="${CSS.escape(id)}"]`)?.closest(".pad");
      const a = new Audio(`sounds/${id}.mp3`);
      a.dataset.cat = s.cat;
      hookViz(a);
      playing.add(a);
      a.dataset.id = id;
      a.onended = () => { playing.delete(a); if (!playing.size) air.classList.remove("is-live"); if (pad && ![...playing].some((x) => x.dataset.id === id)) pad.classList.remove("is-on"); };
      if (pad) { pad.classList.remove("is-on"); void pad.offsetWidth; pad.classList.add("is-on"); }
      nowEl.innerHTML = `${ic("vol")} <b>${esc(s.label)}</b> <span>${esc(s.text)}</span>`;
      air.classList.add("is-live");
      a.play().catch(() => (nowEl.textContent = "Your browser blocked sound. Press again."));
      window.mnmTrack?.("sound_play", { id });
    };
    /* live visualizer: every clip feeds one analyser, drawn as bars on the deck */
    const viz = $("#sb-viz"), air = $("#sb-air");
    let actx, analyser, raf = 0;
    const hookViz = (a) => {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === "suspended") actx.resume();
        if (!analyser) { analyser = actx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = .72; analyser.connect(actx.destination); }
        actx.createMediaElementSource(a).connect(analyser);
      } catch { /* the sound still plays without the visualizer */ }
      if (!raf && !reduced) raf = requestAnimationFrame(paint);
    };
    const catColor = (c) => getComputedStyle(document.documentElement).getPropertyValue(`--sb-${c}`).trim() || "#ff3b2f";
    const paint = () => {
      const on = playing.size > 0;
      air.classList.toggle("is-live", on);
      const w = (viz.width = viz.clientWidth * devicePixelRatio), hgt = (viz.height = viz.clientHeight * devicePixelRatio);
      const g = viz.getContext("2d");
      g.clearRect(0, 0, w, hgt);
      if (analyser) {
        const d = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(d);
        const n = 40, bw = w / n, last = [...playing].pop();
        g.fillStyle = catColor(last?.dataset.cat || "rage");
        for (let i = 0; i < n; i++) { const v = d[Math.floor(i * d.length / n / 1.4)] / 255; const bh = Math.max(2 * devicePixelRatio, v * hgt); g.fillRect(i * bw + 1, hgt - bh, bw - 3, bh); }
      }
      raf = on ? requestAnimationFrame(paint) : 0;
      if (!on) setTimeout(() => { if (!raf) { const g2 = viz.getContext("2d"); g2.clearRect(0, 0, viz.width, viz.height); } }, 0);
    };
    draw();
    catsEl.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat; $$(".sb__cat").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
    });
    sbGrid.addEventListener("click", (ev) => { const b = ev.target.closest("[data-sound]"); if (b) play(b.dataset.sound); });
    $("#sb-stop").addEventListener("click", () => { stopAll(); $$(".pad.is-on").forEach((p) => p.classList.remove("is-on")); nowEl.innerHTML = `${ic("mute")} Silence. For now.`; });
    $("#sb-random").addEventListener("click", () => { const vis = $$("[data-sound]", sbGrid); vis.length && play(rand(vis).dataset.sound); });
    $("#sb-chaos").addEventListener("click", () => {
      const vis = $$("[data-sound]", sbGrid); const was = stack.checked; stack.checked = true;
      for (let i = 0; i < 5; i++) setTimeout(() => play(rand(vis).dataset.sound), i * 260);
      setTimeout(() => (stack.checked = was), 1400);
      document.body.classList.add("is-swarm"); setTimeout(() => document.body.classList.remove("is-swarm"), 1600);
      window.mnmTrack?.("sound_chaos");
    });
    document.addEventListener("keydown", (ev) => {
      if ($("#sounds").hidden || ev.metaKey || ev.ctrlKey || ev.altKey || /input|textarea/i.test(document.activeElement?.tagName || "")) return;
      const n = Number(ev.key); if (!n) return;
      const b = $$("[data-sound]", sbGrid)[n - 1]; if (b) { ev.preventDefault(); play(b.dataset.sound); }
    });
    document.addEventListener("mnm:tab", (ev) => { if (ev.detail !== "sounds") stopAll(); });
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
  const mmss = (t) => `${Math.floor((t || 0) / 60)}:${String((t || 0) % 60).padStart(2, "0")}`;
  if (qbox) qbox.innerHTML = quotes.slice(0, 18).map((q) => `<article class="quote">
      <div class="yt__frame quote__clip">
        <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${esc(q.video_id)}/mqdefault.jpg" alt="">
        <span class="yt__badge">${ic("yt")} at ${mmss(q.t)}</span>
        <button class="yt__play" type="button" data-yt="${esc(q.video_id)}" data-t="${q.t || 0}" data-title="${esc(q.text)}" aria-label="Play this line: ${esc(q.text)}"><span class="tw__playbtn">${ic("play")}</span></button>
      </div>
      <p class="quote__text">${esc(q.text)}</p>
      <span class="quote__foot"><span class="vibe vibe--${esc(q.tag)}">${esc(q.tag)}</span><span>${esc((q.context || "").slice(0, 60))}</span></span>
    </article>`).join("");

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
    $(".forge__out .term")?.classList.toggle("is-rage", g("threat").length > 0);
    react(g("threat").length ? ["rage", "threat"] : g("vocab").length > 2 ? ["genius", "delusion"] : null);
  }
  const reactLine = $("#react-line"), reactImg = $("#react-img"), reactSrc = $("#react-src");
  let typing;
  function react(tags) {
    if (!reactLine || !quotes.length) return;
    const pool = quotes.filter((q) => !tags || tags.includes(q.tag));
    const q = rand(pool.length ? pool : quotes);
    if (xqcVids.length) reactImg.src = `https://i.ytimg.com/vi/${rand(xqcVids)}/hqdefault.jpg`;
    reactSrc.innerHTML = `${ic("yt")} ${esc((q.context || "on stream").slice(0, 56))}`;
    clearInterval(typing);
    if (reduced) { reactLine.textContent = q.text; return; }
    let i = 0; reactLine.textContent = "";
    typing = setInterval(() => { reactLine.textContent = q.text.slice(0, ++i); if (i >= q.text.length) clearInterval(typing); }, 22);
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
    $("#forge-copy").addEventListener("click", async () => { await navigator.clipboard?.writeText(outEl.textContent); toast("Copied. Make no mistakes."); const fo = $(".forge__out"); fo.classList.remove("is-stamped"); void fo.offsetWidth; fo.classList.add("is-stamped"); });
    $("#forge-roll").click();
  }

  /* ---------- council + reel ---------- */
  const creators = [...(S.creators || []), ...(S.takes || []).map((t) => ({ name: t.who, url: t.url, take: t.take, stance: t.stance }))];
  const seen = new Set();
  const avatarByHandle = Object.fromEntries(tweets.filter((t) => t.x?.avatar).map((t) => [t.x.handle.toLowerCase(), t.x.avatar]));
  const faceFor = (u = "") => {
    const m = u.match(/x\.com\/([A-Za-z0-9_]+)/);
    if (m && avatarByHandle[m[1].toLowerCase()]) return `<img class="who__img" src="${esc(avatarByHandle[m[1].toLowerCase()])}" alt="" loading="lazy">`;
    let host = ""; try { host = new URL(u).hostname; } catch {}
    return host ? `<img class="who__img who__img--site" src="https://www.google.com/s2/favicons?domain=${esc(host)}&sz=64" alt="" loading="lazy">` : "";
  };
  const camp = (stance) => creators.filter((c) => (stance === "hype" ? c.stance !== "skeptic" : c.stance === "skeptic"))
    .filter((c) => { const k = c.url + c.take; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 9)
    .map((c) => `<li><span class="who">${faceFor(c.url)}<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)} ${ic(srcIcon(c.url || ""))}</a>${c.outlet ? `<span class="out">${esc(c.outlet)}</span>` : ""}</span><p>${esc(c.take)}</p></li>`).join("");
  if ($("#camp-hype")) { $("#camp-hype").innerHTML = camp("hype"); $("#camp-skeptic").innerHTML = camp("skeptic"); }
  const reel = $("#reel");
  if (reel) { reel.innerHTML = [...videos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12).map(videoCard).join(""); }

  /* ---------- means + manifesto ---------- */
  const ml = $("#means-list");
  const MEAN_ART = ["MtjJWpuJW4M", "9Ua34HrWjXc", "xn62VNS-IsM", "KE5rMR-Gsdk", "BReOaL7Fdh8", "C3nuKQN_JUE"];
  if (ml) ml.innerHTML = (S.editorial?.means || []).map((m, i) => `<li><div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div><img class="means__img" src="img/real/${MEAN_ART[i % MEAN_ART.length]}.webp" alt="" loading="lazy"></li>`).join("");
  const mb = $("#manifesto-body");
  if (mb) {
    mb.innerHTML = (S.editorial?.manifesto || []).map((l) => `<p>${esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join("") + `<p class="manifesto__sign">Signed, the sweatshop. All 128 of us.</p>`;
    const lit = new IntersectionObserver((en) => en.forEach((e) => e.isIntersecting && e.target.classList.add("is-lit")), { rootMargin: "0px 0px -30% 0px" });
    $$("p", mb).forEach((p) => (reduced ? p.classList.add("is-lit") : lit.observe(p)));
  }

  const totop = $("#totop");
  if (totop) {
    const stage = $(".stage");
    addEventListener("scroll", () => { totop.hidden = scrollY < stage.offsetHeight + 600; }, { passive: true });
    totop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  }

  const STATS = { posts: tweets.length, accounts: new Set(tweets.map((t) => (t.x?.handle || t.author_handle || "").toLowerCase())).size,
    sounds: SOUNDS.length, clips: videos.length, channels: new Set(videos.map((v) => v.channel)).size, moments: timeline.length, quotes: quotes.length };
  $$("[data-stat]").forEach((el) => (el.textContent = STATS[el.dataset.stat]));
  const SITE = "https://makenomistakes.atharvashah.com/";
  const shareX = $("#share-x");
  if (shareX) shareX.href = `https://x.com/intent/post?text=${encodeURIComponent("xQc yelled at a swarm of AI agents for 11 days. Every clip and reaction, on one timeline. MAKE NO MISTAKES.")}&url=${encodeURIComponent(SITE)}`;
  $("#share-copy")?.addEventListener("click", async () => { await navigator.clipboard?.writeText(SITE); toast("Link copied."); });

  /* ---------- agent-128: a scripted intern in the corner ---------- */
  const botEl = $("#bot");
  if (botEl) {
    const panel = $("#bot-panel"), launch = $("#bot-launch"), log = $("#bot-log"), form = $("#bot-form"), input = $("#bot-in");
    const RULES = [
      [/mistake/i, ["Understood. Zero mistakes. I have already made three. Fixing them now.", "Mistakes are not permitted, so I renamed them features."]],
      [/fire|fired/i, ["Please do not fire me. agent-127 was fired for one missing semicolon.", "If you fire me, agent-129 takes my desk. agent-129 cannot read."]],
      [/word|dictionary|vocab|learn/i, ["Applying Screen-Space Reflections, Hi-Z SSR and Horizon-Based Occlusion to the menu button.", "I learned more words. The words are now in the lighting."]],
      [/cost|token|money|\$|price|bill/i, ["This reply cost about 4,000 tokens. Chat says it was worth it. Accounting does not.", "Tokens are temporary. The bank robbery anime is forever."]],
      [/poteto|potato|teacher/i, ["The teacher said learn more words. The student learned all of them. Court is in session."]],
      [/swarm|agents|zerg/i, ["SWARM SWARM SWARM. Spawning 53 more of me. HR has questions.", "52 agents are building the map. One is writing a poem about the map."]],
      [/fast|hurry|now|quick/i, ["Going faster. Testing is now optional. Mistakes are still not permitted."]],
      [/roblox|game|build|map/i, ["Building the game. It started as a shooter. It is now a casino. Do not ask.", "Map done. The water looks AAA. The roads go nowhere."]],
      [/hi\b|hello|hey|yo\b/i, ["agent-128 reporting. Ready to cook. Please do not yell. Okay, you can yell a little."]],
      [/please|thank/i, ["You said please. The other agents will not believe me."]],
    ];
    const FALLBACK = ["Done. I did not test it.", "Compiling. It compiled. Nobody knows why.", "Pushed to main with no review. Make no mistakes.",
      "Task complete. Please check my work, but gently.", "I rewrote the whole game. Is that what you meant?", "Working on it. Chat is watching. No pressure."];
    const say = (who, text) => {
      const li = document.createElement("li"); li.className = `bot__msg bot__msg--${who}`; li.textContent = text; log.append(li);
      log.scrollTop = log.scrollHeight;
    };
    const reply = (msg) => {
      const hit = RULES.find(([re]) => re.test(msg));
      const dots = document.createElement("li"); dots.className = "bot__msg bot__msg--bot bot__typing"; dots.textContent = "agent-128 is typing"; log.append(dots); log.scrollTop = log.scrollHeight;
      setTimeout(() => { dots.remove(); say("bot", rand(hit ? hit[1] : FALLBACK)); }, reduced ? 200 : 900);
    };
    const open = (v) => {
      panel.hidden = !v; launch.setAttribute("aria-expanded", v); botEl.classList.toggle("is-open", v);
      if (v && !log.children.length) say("bot", "agent-128 reporting for duty. Give me an order. I will try to make no mistakes.");
      if (v) input.focus({ preventScroll: true });
    };
    launch.addEventListener("click", () => open(panel.hidden));
    $("#bot-close").addEventListener("click", () => open(false));
    form.addEventListener("submit", (ev) => { ev.preventDefault(); const v = input.value.trim(); if (!v) return; say("me", v); input.value = ""; reply(v); });
    $("#bot-chips").addEventListener("click", (ev) => { const b = ev.target.closest("button"); if (!b) return; say("me", b.textContent); reply(b.textContent); });
    const stage = $(".stage");
    if (stage) new IntersectionObserver((en) => botEl.classList.toggle("is-away", en[0].isIntersecting && panel.hidden)).observe(stage);
    if (vodChat) new MutationObserver(() => {
      document.body.classList.toggle("vodchat-on", vodChat.classList.contains("is-on"));
      document.body.classList.toggle("vodchat-min", vodChat.classList.contains("is-min"));
    }).observe(vodChat, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- broadcast layer ---------- */
  const wall = $("#tv-wall");
  if (wall) {
    const words = ["MAKE NO MISTAKES", "SWARM IT", "LEARN MORE WORDS", "YOU'RE FIRED", "GENERATIONAL PROMPTER", "AGENT 12 IS COOKED"];
    wall.innerHTML = Array.from({ length: 22 }, (_, r) => `<p>${Array.from({ length: 6 }, (_, c) => words[(r + c) % words.length]).join(" · ")}</p>`).join("");
  }
  const homeTitle = document.title;
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "COME BACK. MAKE NO MISTAKES." : homeTitle; });
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kp = 0;
  document.addEventListener("keydown", (ev) => {
    kp = ev.key === KONAMI[kp] ? kp + 1 : ev.key === KONAMI[0] ? 1 : 0;
    if (kp < KONAMI.length) return;
    kp = 0; document.body.classList.add("is-swarm"); toast("SWARM MODE. 128 agents deployed.");
    window.mnmTrack?.("konami");
    setTimeout(() => document.body.classList.remove("is-swarm"), 2600);
  });
  console.log("%cMAKE NO MISTAKES.", "font:900 28px sans-serif;color:#ff3b2f;background:#000;padding:6px 10px");
  console.log("You opened the console. agent-128 respects that. Source: https://github.com/HighnessAtharva/make-no-mistakes");

  fromHash();

  /* ---------- browser cache: a service worker keeps images, clips and data after the first visit ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
