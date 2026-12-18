/* Make No Mistakes · main page logic. Data arrives as window.SAGA from js/data.js (built from /data by scripts/build.mjs). */
(() => {
  const S = window.SAGA || {};
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtNum = (n) => (n == null ? "" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "K" : String(n));
  const dayKey = (d) => (d || "").slice(0, 10);
  const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const prettyDay = (k) => { const [, m, d] = k.split("-").map(Number); return `${MONTH[m - 1]} ${d}`; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- fired counter shared with the tally ---------- */
  let fired = Number(localStorage.getItem("mnm-fired") || 0);
  const setFired = (n) => { fired = n; localStorage.setItem("mnm-fired", n); document.querySelectorAll("[data-fired]").forEach((e) => (e.textContent = n)); };
  setFired(fired);
  window.MNM = { bumpFired: () => setFired(fired + 1), toast };

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.role = "status"; t.textContent = msg;
    document.body.append(t); setTimeout(() => t.remove(), 2200);
  }

  /* ---------- hero swarm ---------- */
  const JOBS = S.editorial?.agentJobs || ["awaiting orders"];
  const swarm = $("#swarm");
  let hires = 0;
  function makeAgent(i, isNew) {
    const a = document.createElement("div");
    a.className = "agent";
    const id = String(i).padStart(3, "0");
    a.innerHTML = `<b>agent-${id}${isNew ? " · new hire" : ""}</b><span>${esc(rand(JOBS))}</span>`;
    a.addEventListener("click", () => fire(a));
    return a;
  }
  function fire(a) {
    if (a.classList.contains("is-fired")) return;
    a.classList.add("is-fired");
    a.insertAdjacentHTML("beforeend", `<span class="stamp">FIRED</span>`);
    window.MNM.bumpFired();
    setTimeout(() => { hires += 1; a.replaceWith(makeAgent(128 + hires, true)); }, 1300);
  }
  if (swarm) {
    const count = Math.min(128, Math.ceil((innerWidth / 124) * (innerHeight / 80)));
    for (let i = 1; i <= count; i++) swarm.append(makeAgent(i));
    if (!reduced) setInterval(() => {
      const cells = swarm.children; if (!cells.length) return;
      const c = cells[Math.floor(Math.random() * cells.length)];
      if (c.classList.contains("is-fired")) return;
      c.classList.toggle("is-thinking");
      const span = c.querySelector("span"); if (span) span.textContent = rand(JOBS);
    }, 140);
  }

  /* ---------- VOD timeline ---------- */
  const timeline = S.timeline || [], tweets = S.tweets || [], videos = S.videos || [];
  const byDay = new Map();
  const add = (k, type, item) => { if (!k) return; if (!byDay.has(k)) byDay.set(k, { events: [], drops: [] }); byDay.get(k)[type].push(item); };
  timeline.forEach((e) => add(dayKey(e.date), "events", e));
  tweets.forEach((t) => add(dayKey(t.date), "drops", { kind: "tweet", ...t }));
  videos.forEach((v) => add(dayKey(v.date), "drops", { kind: "video", ...v }));
  const days = [...byDay.keys()].filter((k) => k >= "2026-12-01").sort();

  const feed = $("#feed"), scrub = $("#scrub");
  const heatOf = (k) => { const d = byDay.get(k); return d.events.reduce((s, e) => s + (e.heat || 2), 0) + d.drops.length * 0.8; };
  const maxHeat = Math.max(1, ...days.map(heatOf));

  function tweetCard(t) {
    const tag = { xqc: "xQc", coach: "coach", lab: "AI lab", reaction: "reaction", meme: "meme", news: "news", critic: "critic" }[t.category] || "post";
    const tagCls = t.category === "lab" || t.category === "coach" ? "post__tag--lab" : t.category === "critic" ? "post__tag--critic" : "";
    const tilt = (Math.random() * 2.4 - 1.2).toFixed(2);
    return `<article class="post drop" style="--tilt:${tilt}deg">
      <div class="post__who"><span class="post__avatar" aria-hidden="true">${esc((t.author_name || t.author_handle || "?")[0])}</span>
        <span><span class="post__name">${esc(t.author_name || t.author_handle)}</span><br><span class="post__handle">@${esc(t.author_handle)}</span></span>
        <span class="post__tag ${tagCls}">${esc(tag)}${t.has_media ? " · clip" : ""}</span></div>
      <p class="post__text">${esc(t.text)}</p>
      <div class="post__meta"><span>${esc(prettyDay(dayKey(t.date)))}${t.likes ? " · " + fmtNum(t.likes) + " likes" : ""}</span><a href="${esc(t.url)}" target="_blank" rel="noopener">Open on X ↗</a></div>
      <button class="btn post__load" type="button" data-tweet="${esc(t.id)}">${t.has_media ? "Play the clip here" : "Load the real post"}</button>
      <div class="post__embed"></div>
    </article>`;
  }
  function videoCard(v, extra = "") {
    const tilt = (Math.random() * 2 - 1).toFixed(2);
    return `<article class="vid drop ${extra}" style="--tilt:${tilt}deg">
      <button type="button" data-yt="${esc(v.id)}" data-t="${v.t || 0}" aria-label="Play ${esc(v.title)}">
        <img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="">
        <span class="vid__play">▶ ${v.duration_s ? Math.round(v.duration_s / 60) + " min" : "Play"}</span>
      </button>
      <div class="vid__info"><p class="vid__title">${esc(v.title)}</p>
      <span class="vid__meta">${esc(v.channel)}${v.views ? " · " + fmtNum(v.views) + " views" : ""}</span></div>
    </article>`;
  }
  function eventCard(e) {
    const nums = e.numbers ? Object.entries(e.numbers).map(([k, v]) => `<span class="chip ${/fired|cost|spend|usd|\$/.test(k) ? "chip--hot" : ""}">${esc(k.replace(/_/g, " "))}: ${esc(typeof v === "number" ? v.toLocaleString("en-US") : v)}</span>`).join("") : "";
    const src = (e.sources || []).slice(0, 3).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">source ${i + 1}</a>`).join(" · ");
    return `<article class="event">${e.heat >= 5 ? `<span class="heat">PEAK HEAT</span>` : ""}
      <h4 class="event__title">${esc(e.title)}</h4><p class="event__what">${esc(e.what)}</p>
      ${nums ? `<div class="event__nums">${nums}</div>` : ""}${src ? `<div class="event__src">${src}${e.contested ? " · contested" : ""}</div>` : ""}</article>`;
  }

  if (feed) {
    if (!days.length) feed.innerHTML = `<p class="loading">The VOD is still being cut. Check back soon.</p>`;
    else feed.innerHTML = days.map((k, i) => {
      const d = byDay.get(k);
      const drops = d.drops.sort((a, b) => (b.likes || b.views || 0) - (a.likes || a.views || 0));
      return `<section class="day" id="d-${k}" data-day="${k}" aria-label="${prettyDay(k)}">
        <div class="day__head"><h3 class="day__date">${prettyDay(k)}</h3><span class="day__num">DAY ${i + 1}</span></div>
        ${(() => {
          const card = (x) => (x.kind === "tweet" ? tweetCard(x) : videoCard(x));
          const rest = [...drops]; let html = "";
          const per = Math.max(1, Math.ceil(rest.length / Math.max(1, d.events.length)));
          d.events.forEach((e) => { html += eventCard(e); const chunk = rest.splice(0, per); if (chunk.length) html += `<div class="drops">${chunk.map(card).join("")}</div>`; });
          if (rest.length) html += `<div class="drops">${rest.map(card).join("")}</div>`;
          return html;
        })()}
      </section>`;
    }).join("");
    scrub.innerHTML = days.map((k, i) => `<button class="scrub__day" type="button" data-go="${k}" style="--h:${(heatOf(k) / maxHeat).toFixed(2)}"><span class="scrub__bar"></span><span class="scrub__lbl">D${i + 1}<br>${prettyDay(k).toUpperCase()}</span></button>`).join("");
    document.querySelectorAll("[data-day-count]").forEach((e) => (e.textContent = days.length));
  }
  scrub?.addEventListener("click", (ev) => { const b = ev.target.closest("[data-go]"); if (b) $("#d-" + b.dataset.go)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); });

  /* load real embeds on demand */
  let twLoading;
  const loadTwitter = () => twLoading || (twLoading = new Promise((res) => {
    if (window.twttr?.widgets) return res(window.twttr);
    const s = document.createElement("script"); s.src = "https://platform.twitter.com/widgets.js"; s.async = true;
    s.onload = () => (window.twttr?.ready ? window.twttr.ready(res) : res(window.twttr)); document.head.append(s);
  }));
  document.addEventListener("click", async (ev) => {
    const tb = ev.target.closest("[data-tweet]");
    if (tb) {
      const box = tb.nextElementSibling; tb.textContent = "Loading…"; tb.disabled = true;
      const tw = await loadTwitter();
      await tw.widgets.createTweet(tb.dataset.tweet, box, { theme: "dark", dnt: true, conversation: "none", align: "center" });
      tb.remove(); return;
    }
    const yb = ev.target.closest("[data-yt]");
    if (yb) {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yb.dataset.yt)}?autoplay=1&start=${Number(yb.dataset.t) || 0}`;
      f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.title = yb.getAttribute("aria-label") || "Video";
      yb.replaceWith(f);
    }
  });

  /* ---------- chat replay ---------- */
  const chatlog = $("#chatlog");
  const NOISE = S.editorial?.chatNoise || ["KEKW"];
  const USERS = S.editorial?.chatUsers || ["chatter"];
  const COLORS = ["oklch(0.78 0.16 262)", "oklch(0.80 0.17 29)", "oklch(0.88 0.19 124)", "oklch(0.82 0.15 330)", "oklch(0.85 0.14 200)", "oklch(0.86 0.15 80)"];
  let queue = [], activeDay = null;
  function pushChat(html) {
    if (!chatlog) return;
    const li = document.createElement("li"); li.innerHTML = html; chatlog.append(li);
    while (chatlog.children.length > 40) chatlog.firstElementChild.remove();
  }
  const noiseLine = () => `<span class="u" style="color:${rand(COLORS)}">${esc(rand(USERS))}</span><span class="${Math.random() < 0.5 ? "emote" : ""}">${esc(rand(NOISE))}</span>`;
  function dayQueue(k) {
    const d = byDay.get(k); if (!d) return [];
    const real = d.drops.filter((x) => x.kind === "tweet").map((t) => `<span class="u" style="color:${rand(COLORS)}">@${esc(t.author_handle)}</span><a class="quoted" href="${esc(t.url)}" target="_blank" rel="noopener">${esc((t.text || "").slice(0, 110))}${(t.text || "").length > 110 ? "…" : ""}</a>`);
    const out = [];
    real.forEach((r) => { out.push(noiseLine(), noiseLine(), r); });
    return out.length ? out : [noiseLine(), noiseLine()];
  }
  if (chatlog && days.length) {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        const k = en.target.dataset.day; if (k === activeDay) return;
        activeDay = k; queue = dayQueue(k);
        pushChat(`<span class="emote">·· ${esc(prettyDay(k).toUpperCase())} ··</span>`);
        document.querySelectorAll(".scrub__day").forEach((b) => b.classList.toggle("is-active", b.dataset.go === k));
        $(`.scrub__day[data-go="${k}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".day").forEach((d) => io.observe(d));
    setInterval(() => pushChat(queue.length ? queue.shift() : noiseLine()), reduced ? 2400 : 850);
    const chatEl = $(".chat"), tog = $("#chat-toggle");
    if (matchMedia("(max-width: 980px)").matches) chatEl.classList.add("is-min");
    new IntersectionObserver((en) => chatEl.classList.toggle("is-on", en[0].isIntersecting), { rootMargin: "0px 0px -30% 0px" }).observe($("#vod"));
    tog?.addEventListener("click", () => { chatEl.classList.toggle("is-min"); tog.setAttribute("aria-expanded", !chatEl.classList.contains("is-min")); });
    const peak = S.editorial?.peakViewers; if (peak) $("#viewers").textContent = `peak ${peak}`;
  }

  /* ---------- dictionary ---------- */
  const quotes = S.quotes || [];
  const board = $("#board");
  let phrases = S.editorial?.phrases || [];
  if (board && phrases.length) {
    const max = Math.max(...phrases.map((p) => p.count));
    board.innerHTML = phrases.slice(0, 8).map((p, i) => `<li style="--w:0" data-w="${(p.count / max).toFixed(2)}"><span class="rank">${i + 1}</span><span class="phrase">${esc(p.phrase)}</span><span class="count">${p.count}×</span></li>`).join("");
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { board.querySelectorAll("li").forEach((li, i) => setTimeout(() => li.style.setProperty("--w", li.dataset.w), i * 90)); o.disconnect(); } }, { threshold: 0.3 }).observe(board);
  }
  const qbox = $("#quotes");
  if (qbox) qbox.innerHTML = quotes.slice(0, 18).map((q) => `<a class="quote" href="https://www.youtube.com/watch?v=${esc(q.video_id)}&t=${q.t || 0}s" target="_blank" rel="noopener">
      <p class="quote__text">“${esc(q.text)}”</p>
      <span class="quote__foot"><span class="vibe vibe--${esc(q.tag)}">${esc(q.tag)}</span><span>${esc(q.context || "")} ↗</span></span></a>`).join("");

  /* ---------- forge ---------- */
  const F = S.editorial?.forge;
  const picksEl = $("#forge-picks"), outEl = $("#forge-out");
  const state = {};
  function renderForge() {
    if (!F || !outEl) return;
    const g = (k) => (state[k] || []);
    const lines = [];
    lines.push(`$ codex --agents ${g("swarm")[0] || "53"} --yolo`);
    lines.push("");
    lines.push(`${(g("task")[0] || "Build me the game").toUpperCase()}.`);
    if (g("vocab").length) lines.push(`Use ${g("vocab").join(", ")}.`);
    g("threat").forEach((t) => lines.push(t.toUpperCase()));
    lines.push("MAKE NO MISTAKES.");
    outEl.innerHTML = esc(lines.join("\n")) + '<span class="cursor"></span>';
  }
  if (F && picksEl) {
    picksEl.innerHTML = F.groups.map((grp) => `<div class="forge__group"><h3>${esc(grp.label)}</h3><div class="forge__chips">${grp.options.map((o) => `<button class="pick" type="button" aria-pressed="false" data-g="${grp.key}" data-multi="${grp.multi ? 1 : 0}">${esc(o)}</button>`).join("")}</div></div>`).join("");
    picksEl.addEventListener("click", (ev) => {
      const b = ev.target.closest(".pick"); if (!b) return;
      const k = b.dataset.g, multi = b.dataset.multi === "1", v = b.textContent;
      state[k] = state[k] || [];
      if (multi) { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on); state[k] = on ? [...state[k], v] : state[k].filter((x) => x !== v); }
      else { picksEl.querySelectorAll(`[data-g="${k}"]`).forEach((x) => x.setAttribute("aria-pressed", x === b)); state[k] = [v]; }
      renderForge();
    });
    $("#forge-roll").addEventListener("click", () => {
      F.groups.forEach((grp) => {
        const btns = [...picksEl.querySelectorAll(`[data-g="${grp.key}"]`)]; btns.forEach((x) => x.setAttribute("aria-pressed", "false"));
        const n = grp.multi ? 2 + Math.floor(Math.random() * 2) : 1;
        const chosen = btns.sort(() => Math.random() - 0.5).slice(0, n); chosen.forEach((x) => x.setAttribute("aria-pressed", "true"));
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
  const camp = (stance) => creators.filter((c) => (stance === "hype" ? c.stance !== "skeptic" : c.stance === "skeptic")).filter((c) => { const k = c.url + c.take; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 9)
    .map((c) => `<li><span class="who"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a></span>${c.outlet ? `<span class="out">${esc(c.outlet)}</span>` : ""}<p>${esc(c.take)}</p></li>`).join("");
  if ($("#camp-hype")) { $("#camp-hype").innerHTML = camp("hype"); $("#camp-skeptic").innerHTML = camp("skeptic"); }
  const reel = $("#reel");
  if (reel) reel.innerHTML = [...videos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12).map((v) => videoCard(v)).join("");

  /* ---------- means + manifesto ---------- */
  const ml = $("#means-list");
  if (ml) ml.innerHTML = (S.editorial?.means || []).map((m) => `<li><div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></li>`).join("");
  const mb = $("#manifesto-body");
  if (mb) {
    mb.innerHTML = (S.editorial?.manifesto || []).map((l) => `<p>${esc(l).replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join("");
    const lit = new IntersectionObserver((en) => en.forEach((e) => e.isIntersecting && e.target.classList.add("is-lit")), { rootMargin: "0px 0px -35% 0px" });
    mb.querySelectorAll("p").forEach((p) => (reduced ? p.classList.add("is-lit") : lit.observe(p)));
  }
})();
