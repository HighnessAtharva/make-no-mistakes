(() => {
  const P = window.SAGA?.editorial?.poteto || {};
  const tweets = window.SAGA?.tweets || [];
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s) => document.querySelector(s);
  $("#p-lede").textContent = P.lede || "";
  $("#p-note").textContent = P.note || "";
  $("#p-verdict").innerHTML = (P.verdict || []).map((p) => `<p>${esc(p)}</p>`).join("");
  const post = (id) => tweets.find((t) => t.id === id);
  $("#exhibits").innerHTML = (P.exhibits || []).map((e, i) => {
    const t = e.tweet && post(e.tweet);
    const side = t ? `<article class="post"><div class="post__who"><span class="post__avatar" aria-hidden="true">${esc((t.author_name || "?")[0])}</span><span><span class="post__name">${esc(t.author_name)}</span><br><span class="post__handle">@${esc(t.author_handle)}</span></span></div><p class="post__text">${esc(t.text)}</p><div class="post__meta"><span>${esc((t.date || "").slice(0, 10))}</span><a href="${esc(t.url)}" target="_blank" rel="noopener">Open on X ↗</a></div><button class="btn post__load" type="button" data-tweet="${esc(t.id)}">Load the real post</button><div class="post__embed"></div></article>`
      : e.side ? `<p class="exhibit__side">${esc(e.side)}</p>` : "";
    return `<li class="exhibit"><div><span class="exhibit__tag">Exhibit ${String.fromCharCode(65 + i)}</span>
      <h2>${esc(e.title)}</h2><p class="claim"><b>The claim:</b> ${esc(e.claim)}</p><p class="rebut">${esc(e.rebuttal)}</p>
      ${(e.sources || []).length ? `<div class="src">${e.sources.map((u, j) => `<a href="${esc(u)}" target="_blank" rel="noopener">receipt ${j + 1}</a>`).join(" · ")}</div>` : ""}</div><div>${side}</div></li>`;
  }).join("");
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-tweet]"); if (!b) return;
    const box = b.nextElementSibling; b.textContent = "Loading…"; b.disabled = true;
    const go = () => window.twttr.widgets.createTweet(b.dataset.tweet, box, { theme: "dark", dnt: true, conversation: "none" }).then(() => b.remove());
    if (window.twttr?.widgets) return go();
    const s = document.createElement("script"); s.src = "https://platform.twitter.com/widgets.js"; s.async = true;
    s.onload = () => window.twttr.ready(go); document.head.append(s);
  });
  const text = P.shareText || "The court of chat has ruled. xQc is the GOAT.";
  $("#p-share").href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(location.href)}`;
})();
