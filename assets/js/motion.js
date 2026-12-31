/* =========================================================
   Motion — animações interativas do portfólio
   - rede de partículas na hero (canvas), texto "decode"
   - spotlight nos cards, inclinação 3D, botões magnéticos
   - progresso de leitura, entrada escalonada, onda no heatmap
   - troca de tema com revelação circular (View Transitions)
   Respeita prefers-reduced-motion e só usa transform/opacity.
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;

  /* ---------- Troca de tema com revelação circular ---------- */
  window.withThemeTransition = function (btn, apply) {
    if (!document.startViewTransition || reduce.matches) return apply();
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    root.classList.add("theme-vt");
    const t = document.startViewTransition(apply);
    t.finished.finally(() => root.classList.remove("theme-vt"));
  };

  /* ---------- Depois da revelação, libera as transições de hover ---------- */
  document.addEventListener("transitionend", (e) => {
    const el = e.target;
    if (e.propertyName === "opacity" && el.classList?.contains("reveal") && el.classList.contains("in")) {
      el.classList.add("settled");
    }
  });

  if (reduce.matches) return;

  /* ---------- Progresso de leitura + nav ao rolar ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);
  const nav = $(".nav");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--p", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
      nav?.classList.toggle("scrolled", scrollY > 8);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Entrada escalonada: índice por grupo ---------- */
  function stagger() {
    const parents = new Set($$(".reveal").map((el) => el.parentElement));
    parents.forEach((p) => {
      Array.from(p.children).filter((c) => c.classList.contains("reveal"))
        .forEach((c, i) => c.style.setProperty("--i", Math.min(i, 6)));
    });
  }

  /* ---------- Texto "decode" ---------- */
  const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#$%&*+=";
  function scramble(el, duration = 900) {
    const final = el.textContent;
    if (!final.trim() || el.dataset.scrambled) return;
    el.dataset.scrambled = "1";
    const host = el.closest("h1, h2");
    if (host && !host.getAttribute("aria-label")) host.setAttribute("aria-label", host.textContent);
    const start = performance.now();
    const chars = [...final];
    (function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const done = Math.floor(t * chars.length);
      el.innerHTML = chars.map((ch, i) => {
        if (i < done || ch === " ") return ch;
        return `<span class="scramble-char" aria-hidden="true">${GLYPHS[(Math.random() * GLYPHS.length) | 0]}</span>`;
      }).join("");
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = final;
    })(start);
  }

  /* ---------- Observadores de visibilidade ---------- */
  const once = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      once.unobserve(el);
      if (el.matches(".section-index")) scramble(el, 600);
      if (el.id === "heatmap") el.classList.add("hm-wave");
      if (el.id === "lang-bar") el.classList.add("grow");
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  /* Heatmap: atraso por coluna/linha para a onda diagonal */
  function prepHeatmap() {
    const hm = $("#heatmap");
    if (!hm) return;
    const cells = $$(".hm-cell", hm);
    if (!cells.length || hm.dataset.prepped === String(cells.length)) return;
    hm.dataset.prepped = String(cells.length);
    cells.forEach((c, i) => c.style.setProperty("--d", `${Math.floor(i / 7) * 14 + (i % 7) * 22}ms`));
    once.observe(hm);
  }

  /* Terminal: linhas aparecem uma a uma */
  let terminalBusy = false;
  function prepTerminal() {
    const term = $("#terminal-body");
    if (!term || terminalBusy || $(".t-line", term)) return;
    const html = term.innerHTML;
    if (!html.includes("\n") || html.includes("carregando")) return;
    terminalBusy = true;
    term.innerHTML = html.split("\n").map((l, i) => `<span class="t-line" style="--l:${i}">${l}</span>`).join("");
    terminalBusy = false;
  }

  function scan() {
    stagger();
    prepHeatmap();
    prepTerminal();
    const lb = $("#lang-bar");
    if (lb && !lb.dataset.obs) { lb.dataset.obs = "1"; once.observe(lb); }
    $$(".section-index:not([data-obs])").forEach((el) => { el.dataset.obs = "1"; once.observe(el); });
  }
  let scanQueued = false;
  const queueScan = () => {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(() => { scanQueued = false; scan(); });
  };
  scan();
  const main = $("main");
  if (main) new MutationObserver(queueScan).observe(main, { childList: true, subtree: true });

  /* Nome na hero com efeito decode */
  const heroName = $(".hero-title [data-bind='name']");
  if (heroName) setTimeout(() => scramble(heroName, 1100), 250);

  /* ---------- Ponteiro: spotlight, tilt, magnético, brilho ---------- */
  if (finePointer) {
    let last = null, raf = 0;
    const glow = $(".bg-glow");
    document.addEventListener("pointermove", (e) => {
      last = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const ev = last;
        const card = ev.target.closest?.(".card");
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${ev.clientX - r.left}px`);
          card.style.setProperty("--my", `${ev.clientY - r.top}px`);
          if (card.classList.contains("project")) {
            const px = (ev.clientX - r.left) / r.width - 0.5;
            const py = (ev.clientY - r.top) / r.height - 0.5;
            card.classList.add("tilting");
            card.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
            card.style.setProperty("--ry", `${(px * 8).toFixed(2)}deg`);
          }
        }
        if (glow) {
          glow.style.setProperty("--gx", `${((ev.clientX / innerWidth) - 0.5) * 40}px`);
          glow.style.setProperty("--gy", `${((ev.clientY / innerHeight) - 0.5) * 30}px`);
        }
      });
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest?.(".project");
      if (card && !card.contains(e.relatedTarget)) {
        card.classList.remove("tilting");
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      }
    });

    $$(".btn-primary, .btn-ai").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.22;
        const dy = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.setProperty("--bx", `${Math.max(-8, Math.min(8, dx))}px`);
        btn.style.setProperty("--by", `${Math.max(-6, Math.min(6, dy))}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.removeProperty("--bx");
        btn.style.removeProperty("--by");
      });
    });
  }

  /* ---------- Hero: rede de partículas ---------- */
  const hero = $(".hero");
  if (hero && window.HTMLCanvasElement) {
    const canvas = document.createElement("canvas");
    canvas.className = "hero-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, nodes = [], visible = true, running = false;
    const mouse = { x: -9999, y: -9999 };
    let color = "51,140,237", color2 = "152,135,239";

    const toRGB = (v) => {
      const m = v.trim().match(/^#([0-9a-f]{6})$/i);
      if (!m) return null;
      const n = parseInt(m[1], 16);
      return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
    };
    function readColors() {
      const cs = getComputedStyle(root);
      color = toRGB(cs.getPropertyValue("--accent")) || color;
      color2 = toRGB(cs.getPropertyValue("--accent-2")) || color2;
    }
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(24, Math.min(80, Math.round((w * h) / 16000)));
      nodes = Array.from({ length: count }, (_, i) => nodes[i] || {
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.4 + 0.6, c: Math.random() < 0.25,
      });
    }
    const LINK = 130, MOUSE = 170;
    function frame() {
      if (!visible || document.hidden) { running = false; return; }
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < MOUSE && d > 1) { n.vx += (dx / d) * 0.012; n.vy += (dy / d) * 0.012; }
        n.vx *= 0.99; n.vy *= 0.99;
        const sp = Math.hypot(n.vx, n.vy);
        if (sp < 0.12) { n.vx += (Math.random() - 0.5) * 0.04; n.vy += (Math.random() - 0.5) * 0.04; }
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.x = Math.max(0, Math.min(w, n.x)); n.y = Math.max(0, Math.min(h, n.y));
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            ctx.strokeStyle = `rgba(${color},${(1 - Math.sqrt(d2) / LINK) * 0.28})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(mouse.x - a.x, mouse.y - a.y);
        if (md < MOUSE) {
          ctx.strokeStyle = `rgba(${color2},${(1 - md / MOUSE) * 0.5})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = `rgba(${a.c ? color2 : color},0.85)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); } }

    readColors();
    resize();
    new ResizeObserver(resize).observe(hero);
    new MutationObserver(readColors).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", readColors);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }).observe(hero);
    document.addEventListener("visibilitychange", start);
    if (finePointer) {
      hero.addEventListener("pointermove", (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    }
    requestAnimationFrame(() => canvas.classList.add("on"));
    start();
  }
})();
