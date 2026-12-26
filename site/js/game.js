/* Sweatshop Shift · 30 second whack-a-bad-agent */
import { wirePass } from "./pass.js";

(() => {
  const $ = (s) => document.querySelector(s);
  const grid = $("#g-grid"); if (!grid) return;
  const E = window.SAGA?.editorial?.game || {};
  const GOOD = E.good || ["writing shaders", "fixing lighting", "reading the dictionary", "compiling", "placing trees"];
  const BAD = E.bad || ["HALLUCINATING", "DELETED PROD", "MADE A MISTAKE"];
  const RANKS = E.ranks || [[0, "Intern", "You fired the wrong agents."]];
  const N = 16;
  let cells = [], timer, spawner, t, score, streak, running = false;

  function build() {
    grid.innerHTML = "";
    cells = Array.from({ length: N }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cell is-good"; b.dataset.i = i;
      setGood(b); grid.append(b); return b;
    });
  }
  function setGood(b) {
    b.classList.remove("is-bad"); b.classList.add("is-good"); b.dataset.bad = "";
    b.innerHTML = `<span>agent-${String(Number(b.dataset.i) + 1).padStart(2, "0")}</span><b>${GOOD[Math.floor(Math.random() * GOOD.length)]}</b>`;
    b.setAttribute("aria-label", "Working agent. Do not fire.");
  }
  function setBad(b) {
    b.classList.add("is-bad"); b.classList.remove("is-good"); b.dataset.bad = String(Date.now());
    b.innerHTML = `<span>agent-${String(Number(b.dataset.i) + 1).padStart(2, "0")}</span><b>${BAD[Math.floor(Math.random() * BAD.length)]}</b>`;
    b.setAttribute("aria-label", "Broken agent. Fire it.");
    const life = Math.max(900, 1900 - (30 - t) * 30);
    setTimeout(() => { if (running && b.dataset.bad && Date.now() - Number(b.dataset.bad) >= life - 20) { score -= 50; streak = 0; flash(b, "flash-bad"); setGood(b); hud(); } }, life);
  }
  function flash(b, cls) { b.classList.add(cls); setTimeout(() => b.classList.remove(cls), 220); }
  function hud() { $("#g-time").textContent = t; $("#g-score").textContent = score; $("#g-streak").textContent = streak; }

  grid.addEventListener("click", (ev) => {
    const b = ev.target.closest(".cell"); if (!b || !running) return;
    if (b.dataset.bad) { streak += 1; score += 100 * Math.min(5, 1 + Math.floor(streak / 3)); flash(b, "flash-ok"); window.MNM?.bumpFired(); setGood(b); }
    else { score -= 150; streak = 0; flash(b, "flash-bad"); }
    hud();
  });

  function start() {
    build(); t = 30; score = 0; streak = 0; running = true; hud();
    $("#g-start").hidden = true; $("#g-over").hidden = true; $("#g-dare").hidden = true;
    const tick = () => {
      if (!running) return;
      const free = cells.filter((c) => !c.dataset.bad);
      const n = t < 10 ? 2 : 1;
      for (let k = 0; k < n && free.length; k++) setBad(free.splice(Math.floor(Math.random() * free.length), 1)[0]);
      spawner = setTimeout(tick, Math.max(380, 900 - (30 - t) * 18));
    };
    tick();
    timer = setInterval(() => { t -= 1; hud(); if (t <= 0) end(); }, 1000);
  }
  function end() {
    running = false; clearInterval(timer); clearTimeout(spawner);
    let r = RANKS[0];
    RANKS.forEach((x) => { if (score >= x[0]) r = x; });
    $("#g-rank").textContent = r[1];
    $("#g-line").textContent = `${score} points. ${r[2]}`;
    const text = `I scored ${score} in the 30 second sweatshop shift and got ranked "${r[1]}". Your turn. Make no mistakes.`;
    wirePass($("#g-over"), { text, path: `shift#${score}`, where: "game" });
    $("#g-over").hidden = false; $("#g-news").hidden = false;
  }
  $("#g-start").addEventListener("click", start);
  $("#g-again").addEventListener("click", start);
  build();
  /* a shared link ends in the score to beat: /shift#3500 */
  document.addEventListener("mnm:open", (ev) => {
    const { name, arg } = ev.detail, target = Number(arg);
    if (name !== "shift" || !arg || !Number.isInteger(target) || Math.abs(target) > 99999 || running) return;
    $("#g-dare").textContent = `The score to beat is ${target}.`; $("#g-dare").hidden = false;
  });
})();
