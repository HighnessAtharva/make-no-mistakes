/* The poteto trial page. Data arrives as window.SAGA from js/data.js. */
(() => {
  const P = window.SAGA?.editorial?.poteto || {};
  const tweets = window.SAGA?.tweets || [];
  const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const $ = (s) => document.querySelector(s);
  const fmt = (n) => (n >= 1e4 ? Math.round(n / 1e3) + "K" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n || 0));
  $("#p-lede").textContent = P.lede || "";
  $("#p-note").textContent = P.note || "";
  $("#p-verdict").innerHTML = (P.verdict || []).map((p) => `<p>${esc(p)}</p>`).join("");
  const card = (t) => {
    const x = t.x || {};
    const img = (x.media || []).find((m) => m.poster && m.type === "photo");
    const vid = (x.media || []).find((m) => m.mp4);
    const media = vid ? `<div class="tw__media"><a class="tw__play" href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Play the clip on X"><img src="${esc(vid.poster)}" alt="" loading="lazy"><span class="tw__playbtn">${ic("play")}</span></a></div>`
      : img ? `<div class="tw__media"><img src="${esc(img.poster)}" alt="" loading="lazy"></div>` : "";
    return `<article class="tw"><header class="tw__head">${x.avatar ? `<img class="tw__av" src="${esc(x.avatar)}" alt="" loading="lazy">` : `<span class="tw__av"></span>`}
      <div><span class="tw__name"><span>${esc(x.name || t.author_name)}</span>${x.verified ? `<svg class="ic"><use href="#i-check"/></svg>` : ""}</span><span class="tw__handle">@${esc(x.handle || t.author_handle)} · ${esc((t.date || "").slice(0, 10))}</span></div>
      <a class="tw__x" href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Open on X">${ic("x")}</a></header>
      <p class="tw__text">${esc(x.text ?? t.text)}</p>${media}
      <footer class="tw__foot"><span class="like">${ic("heart")} ${fmt(x.likes ?? t.likes)}</span><span>${ic("msg")} ${fmt(x.replies)}</span><a href="${esc(t.url)}" target="_blank" rel="noopener" aria-label="Open on X">${ic("ext")}</a></footer></article>`;
  };
  const srcIcon = (u) => (/youtu/.test(u) ? "yt" : /x\.com|twitter/.test(u) ? "x" : "news");
  $("#exhibits").innerHTML = (P.exhibits || []).map((e, i) => {
    const t = e.tweet && tweets.find((w) => w.id === e.tweet);
    const side = t ? card(t) : e.side ? `<p class="exhibit__side">${esc(e.side)}</p>` : "";
    const srcs = (e.sources || []).map((u) => `<a class="src" href="${esc(u)}" target="_blank" rel="noopener" aria-label="Receipt">${ic(srcIcon(u))}</a>`).join("");
    return `<li class="exhibit"><div><span class="exhibit__tag">${ic("gavel")} Exhibit ${String.fromCharCode(65 + i)}</span>
      <h2>${esc(e.title)}</h2><p class="claim"><b>The claim:</b> ${esc(e.claim)}</p><p class="rebut">${esc(e.rebuttal)}</p>
      ${srcs ? `<div class="srcs">${srcs}</div>` : ""}</div><div>${side}</div></li>`;
  }).join("");
  const text = P.shareText || "The court of chat has ruled. xQc is the GOAT.";
  $("#p-share").href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent("https://makenomistakes.atharvashah.com/poteto.html")}`;
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
