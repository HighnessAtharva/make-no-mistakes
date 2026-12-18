/* The sticky xQc strip: seven short cartoon scenes that loop at the bottom of every page. */
(() => {
  if (sessionStorage.getItem("mnm-strip") === "off") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bot = '<svg class="ic"><use href="#i-bot"/></svg>';
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

  const SCENES = [
    { key: "blast", c: "#3df2ff", shout: "KA-ME-HA-ME-PROMPT!!!",
      stage: () => `<i class="sx-orb"></i><i class="sx-beam"></i>
        <div class="sx-targets">${rep(9, (i) => i % 3 === 2 ? `<b class="sx-bot" style="--i:${i}">${bot}</b>` : `<b class="sx-coin" style="--i:${i}">T</b>`)}</div>` },
    { key: "fired", c: "#ff3b2f", shout: "YOU'RE FIRED! FIRED!",
      stage: () => `<div class="sx-line">${rep(6, (i) => `<b class="sx-bot sx-kick" style="--i:${i}">${bot}<small>AGENT ${[12, 7, 33, 41, 3, 128][i]}</small></b>`)}</div><span class="sx-stamp">FIRED</span>` },
    { key: "money", c: "#ffd23f", shout: "OPEN THE CREDIT CARD!",
      stage: () => `<span class="sx-card"><i></i>xQc ULTRA</span><span class="sx-bill">TOKEN BILL <b data-count="8215">$0</b></span>${rep(12, (i) => `<i class="sx-rain" style="--i:${i}">$</i>`)}` },
    { key: "crash", c: "#4f7dff", shout: "MY PC LET OUT A SCREAM",
      stage: () => `<div class="sx-bsod"><b>:(</b><span>Your PC ran into a problem. 53 subagents were working.</span><em>100% complete</em></div>${rep(5, (i) => `<i class="sx-smoke" style="--i:${i}"></i>`)}` },
    { key: "words", c: "#ff5fa2", shout: "LEARN MORE WORDS? BET.",
      stage: () => `<div class="sx-words">${["Screen-Space Reflections", "Hi-Z SSR", "Ray-Traced AO", "GTAO", "Stochastic SSR", "Capsule Shadows", "Planar Reflections"].map((w, i) => `<b style="--i:${i}">${w}</b>`).join("")}</div>` },
    { key: "swarm", c: "#c6ff3d", shout: "SWARM IT!",
      stage: () => `<div class="sx-march">${rep(24, (i) => `<b class="sx-bot" style="--i:${i};--r:${(i * 2) % 3}">${bot}</b>`)}</div><span class="sx-count">53 AGENTS DEPLOYED</span>` },
    { key: "nomistakes", c: "#c77dff", shout: "make no mistakes.",
      stage: () => `<div class="sx-term"><span>$ claude --agents 128 --yolo</span><b>MAKE NO MISTAKES.</b></div><div class="sx-salute">${rep(5, (i) => `<b class="sx-bot" style="--i:${i}">${bot}</b>`)}</div>` },
  ];

  const el = document.createElement("aside");
  el.className = "strip";
  el.setAttribute("aria-label", "xQc cartoon strip");
  el.innerHTML = `<div class="strip__inner">
      <img class="strip__xqc" alt="" width="120" height="120">
      <p class="strip__shout" aria-live="off"></p>
      <div class="strip__stage" aria-hidden="true"></div>
      <span class="strip__n"></span>
      <button class="strip__x" type="button" aria-label="Hide the strip">&times;</button>
    </div>`;
  document.body.append(el);
  document.documentElement.classList.add("has-strip");

  const img = el.querySelector(".strip__xqc"), shout = el.querySelector(".strip__shout"),
    stage = el.querySelector(".strip__stage"), num = el.querySelector(".strip__n");
  SCENES.forEach((s) => { const p = new Image(); p.src = `img/strip/${s.key}.webp`; });

  let i = Math.floor(Math.random() * SCENES.length), timer = 0, paused = false;
  const show = () => {
    const s = SCENES[i];
    el.dataset.scene = s.key;
    el.style.setProperty("--sc", s.c);
    img.src = `img/strip/${s.key}.webp`;
    shout.textContent = s.shout;
    stage.innerHTML = s.stage();
    num.textContent = `${i + 1}/${SCENES.length}`;
    el.classList.remove("is-in"); void el.offsetWidth; el.classList.add("is-in");
    const bill = stage.querySelector("[data-count]");
    if (bill) {
      const to = +bill.dataset.count, t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 2600); bill.textContent = "$" + Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en-US"); if (k < 1 && el.dataset.scene === "money") requestAnimationFrame(step); };
      reduced ? (bill.textContent = "$8,215") : requestAnimationFrame(step);
    }
  };
  const next = () => { i = (i + 1) % SCENES.length; show(); };
  const run = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => !paused && next(), 7000); };
  el.addEventListener("mouseenter", () => (paused = true));
  el.addEventListener("mouseleave", () => (paused = false));
  el.querySelector(".strip__inner").addEventListener("click", (ev) => {
    if (ev.target.closest(".strip__x")) {
      el.remove(); document.documentElement.classList.remove("has-strip");
      sessionStorage.setItem("mnm-strip", "off");
      window.mnmTrack?.("strip_hide");
      return;
    }
    next(); run();
    window.mnmTrack?.("strip_next", { scene: SCENES[i].key });
  });
  document.addEventListener("visibilitychange", () => (paused = document.hidden));
  show(); run();
})();
