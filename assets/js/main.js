(function () {
  const CFG = window.PORTFOLIO_CONFIG;
  const GH = window.GitHubData;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const nf = new Intl.NumberFormat("pt-BR");
  const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const WEEKDAYS_FULL = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (iso) => {
    const d = new Date(iso.length === 10 ? iso + "T12:00:00" : iso);
    return `${d.getDate()} de ${MONTHS[d.getMonth()]}. de ${d.getFullYear()}`;
  };
  const timeAgo = (iso) => {
    const days = Math.floor((Date.now() - new Date(iso)) / 864e5);
    if (days < 1) return "hoje";
    if (days < 2) return "ontem";
    if (days < 30) return `há ${days} dias`;
    const m = Math.floor(days / 30);
    if (m < 12) return `há ${m} ${m === 1 ? "mês" : "meses"}`;
    const y = Math.floor(m / 12);
    return `há ${y} ${y === 1 ? "ano" : "anos"}`;
  };

  const ICON = {
    star: '<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
    fork: '<svg viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    folder: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.8 7L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
  };

  /* ---------------- Utilidades de UI ---------------- */
  const tooltip = $("#tooltip");
  function showTip(e, html) {
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    const r = e.currentTarget.getBoundingClientRect();
    tooltip.style.left = `${Math.min(Math.max(r.left + r.width / 2, 80), innerWidth - 80)}px`;
    tooltip.style.top = `${r.top}px`;
  }
  const hideTip = () => (tooltip.hidden = true);
  function bindTip(el, html) {
    el.addEventListener("mouseenter", (e) => showTip(e, html));
    el.addEventListener("mouseleave", hideTip);
    el.addEventListener("focus", (e) => showTip(e, html));
    el.addEventListener("blur", hideTip);
  }
  addEventListener("scroll", hideTip, { passive: true });

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function countUp(el, to, suffix = "") {
    if (to == null || isNaN(to)) { el.textContent = "—"; return; }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.textContent = nf.format(to) + suffix; return; }
    const start = performance.now();
    const dur = 1100;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = nf.format(v) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- Tema ---------------- */
  $("#theme-toggle").addEventListener("click", (e) => {
    const root = document.documentElement;
    const current = root.dataset.theme ||
      (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = current === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    };
    // Revelação circular (motion.js), se disponível
    window.withThemeTransition ? window.withThemeTransition(e.currentTarget, apply) : apply();
  });

  /* ---------------- Conteúdo estático (config) ---------------- */
  function renderStatic() {
    const p = CFG.profile;
    $$('[data-bind="name"]').forEach((el) => (el.textContent = p.shortName || p.name));
    $$('[data-bind="fullName"]').forEach((el) => (el.textContent = p.name));
    $('[data-bind="headline"]').textContent = p.headline;
    $("#status-chip").hidden = !p.available;
    if (p.statusText) $("#status-text").textContent = p.statusText;
    $("#year").textContent = new Date().getFullYear();
    document.title = `${p.shortName || p.name} — Portfólio`;

    // Efeito de digitação
    const typed = $("#typed");
    const roles = p.roles?.length ? p.roles : [""];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typed.textContent = roles[0];
    } else {
      let ri = 0, ci = 0, del = false;
      (function tick() {
        const word = roles[ri];
        ci += del ? -1 : 1;
        typed.textContent = word.slice(0, ci);
        let delay = del ? 35 : 70;
        if (!del && ci === word.length) { delay = 1800; del = true; }
        else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; delay = 300; }
        setTimeout(tick, delay);
      })();
    }

    // Meta do hero (também aparece no currículo impresso)
    const c = CFG.contact;
    const meta = [];
    if (p.location) meta.push(`<li>${ICON.pin}${esc(p.location)}</li>`);
    if (c.email) meta.push(`<li>${ICON.mail}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`);
    if (c.linkedin) meta.push(`<li>${ICON.linkedin}<a href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>`);
    if (c.github) meta.push(`<li>${ICON.github}<a href="${esc(c.github)}" target="_blank" rel="noopener">${esc(c.github.replace(/^https?:\/\//, ""))}</a></li>`);
    $("#hero-meta").innerHTML = meta.join("");

    $("#about-text").innerHTML = CFG.about.map((t) => `<p>${esc(t)}</p>`).join("");

    renderResume();
    renderContact();
  }

  // Botões "Ver" e "Baixar PDF" de um certificado hospedado no site
  function certButtons(pdf, label) {
    const file = pdf.split("/").pop();
    return `<a class="cert-link" href="${esc(pdf)}" target="_blank" rel="noopener" aria-label="Ver certificado ${esc(label)}">Ver ↗</a>` +
      `<a class="cert-link cert-dl" href="${esc(pdf)}" download="${esc(file)}" aria-label="Baixar certificado ${esc(label)} em PDF">` +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M4 21h16"/></svg>Baixar PDF</a>`;
  }

  function renderResume() {
    const r = CFG.resume;
    const p = CFG.profile;
    const ct = CFG.contact;
    const statusBadge = (st) => st
      ? `<span class="badge-status ${/curs|atual/i.test(st) ? "is-live" : ""}">${esc(st)}</span>` : "";

    // Cabeçalho do currículo
    $("#cv-title").textContent = p.roles?.[0] || "";
    $("#cv-objective").textContent = r.objective || "";
    const contact = [];
    if (ct.email) contact.push(`<li>${ICON.mail}<a href="mailto:${esc(ct.email)}">${esc(ct.email)}</a></li>`);
    if (p.location) contact.push(`<li>${ICON.pin}${esc(p.location)}</li>`);
    if (ct.linkedin) contact.push(`<li>${ICON.linkedin}<a href="${esc(ct.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>`);
    if (ct.github) contact.push(`<li>${ICON.github}<a href="${esc(ct.github)}" target="_blank" rel="noopener">${esc(ct.github.replace(/^https?:\/\//, ""))}</a></li>`);
    $("#cv-contact").innerHTML = contact.join("");
    const current = r.experience.find((x) => x.current) || r.experience[0];
    const facts = [
      current && ["Atualmente", `${current.role} · ${current.company}`],
      r.education[0] && ["Graduação", `${r.education[0].course} · ${r.education[0].school}`],
      ["Idiomas", r.languages.map((l) => l.name).join(", ")],
      ["Certificados & prêmios", String((r.certifications?.length || 0) + (r.achievements?.length || 0))],
    ].filter(Boolean);
    $("#cv-facts").innerHTML = facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

    $("#cv-experience").innerHTML = r.experience.map((x) => `
      <li>
        <div class="tl-head"><span class="tl-role">${esc(x.role)}${x.current ? statusBadge("Atual") : ""}</span>${x.period ? `<span class="tl-period">${esc(x.period)}</span>` : ""}</div>
        <div class="tl-org">${esc(x.company)}${x.location ? ` · <span class="muted">${esc(x.location)}</span>` : ""}</div>
        ${x.bullets?.length ? `<ul>${x.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
        ${x.tags?.length ? `<div class="chips">${x.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
      </li>`).join("");
    const eduItem = (title, org, period, status, pdf) => `
      <li>
        <div class="tl-head"><span class="tl-role">${esc(title)}${statusBadge(status)}</span></div>
        <div class="tl-org">${esc(org)}</div>
        ${period ? `<div class="tl-period">${esc(period)}</div>` : ""}
        ${pdf ? `<span class="cert-actions">${certButtons(pdf, title)}</span>` : ""}
      </li>`;
    $("#cv-education").innerHTML = r.education.map((e) => eduItem(e.course, e.school, e.period, e.status, e.pdf)).join("");
    $("#cv-courses").innerHTML = (r.courses || []).map((e) => eduItem(e.name, e.school, e.period, e.status, e.pdf)).join("");
    if (!r.courses?.length) $("#cv-courses").previousElementSibling.hidden = true;

    const MEDAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8l-2.5 6h-3z"/><circle cx="12" cy="15" r="6"/><path d="M12 12l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5L11 14z"/></svg>';
    $("#cv-achievements").innerHTML = (r.achievements || []).map((a) => `
      <article class="medal medal-${esc(a.medal || "gold")}">
        <span class="medal-icon">${MEDAL}</span>
        <div><strong>${esc(a.title)}</strong><span>${esc(a.event)}</span></div>
        <span class="medal-year mono">${esc(a.year || "")}</span>
        ${a.pdf ? `<span class="cert-actions medal-link">${certButtons(a.pdf, a.title + " " + a.event)}</span>` : ""}
      </article>`).join("");
    if (!r.achievements?.length) $("#cv-achievements").previousElementSibling.hidden = true;

    if (r.certifications?.length) {
      $("#cv-certs").innerHTML = r.certifications.map((c) => `
        <li>
          <span class="cert-check" aria-hidden="true">✓</span>
          <span>${esc(c.name)}
          <small>${esc(c.issuer || "")}${c.year ? ` · ${esc(c.year)}` : ""}</small>
          ${c.pdf ? `<span class="cert-actions">${certButtons(c.pdf, c.name)}</span>` : ""}</span>
        </li>`).join("");
    } else {
      $("#cv-cert-wrap").hidden = true;
    }
    $("#cv-skills").innerHTML = Object.entries(r.skills).map(([g, list]) => `
      <div class="skill-group"><h4>${esc(g)}</h4><div class="chips">${list.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div></div>`).join("");
    $("#cv-languages").innerHTML = r.languages.map((l) => `
      <li>
        <span>${esc(l.name)}</span>
        <span class="lvl"><span class="lvl-text">${esc(l.level)}</span>${l.score
          ? `<span class="meter" role="img" aria-label="nível ${l.score} de 4">${[1, 2, 3, 4].map((i) => `<i class="${i <= l.score ? "on" : ""}"></i>`).join("")}</span>`
          : ""}</span>
      </li>`).join("");
    const goals = r.futureGoals || [];
    const GOAL_ICON = {
      globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
      fintech: '<svg viewBox="0 0 24 24"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/><path d="M14 7l3-3 3 3M17 4v7"/></svg>',
      rocket: '<svg viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 4-2 6 2 0 4.5-.5 6-2M9 15l-3-3c1-4 4.5-8 12-9-1 7.5-5 11-9 12z"/><circle cx="14.5" cy="9.5" r="1.5"/></svg>',
    };
    if (goals.length) {
      $("#goals").innerHTML = goals.map((g) => `
        <li>
          <span class="goal-icon" aria-hidden="true">${GOAL_ICON[g.icon] || GOAL_ICON.rocket}</span>
          <span><strong>${esc(g.title)}</strong>${esc(g.text)}</span>
        </li>`).join("");
      $("#cv-goals").innerHTML = goals.map((g) => `<li>${esc(g.title)}</li>`).join("");
    } else {
      $("#goals").closest(".card").hidden = true;
      $("#cv-goals").closest(".card").hidden = true;
    }

    const prefs = $("#cv-prefs");
    if (r.preferences?.length) prefs.innerHTML = r.preferences.map((x) => `<li>${esc(x)}</li>`).join("");
    else prefs.closest(".card").hidden = true;

    // Botões de PDF: usa o arquivo se existir; senão, imprime a seção
    const pdfBtn = $("#cv-pdf");
    const heroBtn = $("#cv-download");
    const usePrint = (btn) => {
      btn.removeAttribute("target");
      btn.href = "#curriculo";
      btn.addEventListener("click", (e) => { e.preventDefault(); window.print(); });
    };
    if (CFG.resumePdf) {
      fetch(CFG.resumePdf, { method: "HEAD" })
        .then((res) => {
          if (!res.ok) throw 0;
          pdfBtn.hidden = false;
          [pdfBtn, heroBtn].forEach((b) => { b.href = CFG.resumePdf; b.setAttribute("download", ""); });
        })
        .catch(() => usePrint(heroBtn));
    } else {
      usePrint(heroBtn);
    }
    $("#cv-print").addEventListener("click", () => window.print());
  }

  function renderContact() {
    const c = CFG.contact;
    const links = [];
    if (c.email) links.push(`<a class="btn btn-primary" href="mailto:${esc(c.email)}">${ICON.mail}E-mail</a>
      <button class="btn btn-ghost" type="button" id="copy-email" aria-label="Copiar e-mail">${ICON.copy}Copiar</button>`);
    if (c.linkedin) links.push(`<a class="btn btn-ghost" href="${esc(c.linkedin)}" target="_blank" rel="noopener">${ICON.linkedin}LinkedIn</a>`);
    if (c.github) links.push(`<a class="btn btn-ghost" href="${esc(c.github)}" target="_blank" rel="noopener">${ICON.github}GitHub</a>`);
    if (c.whatsapp) links.push(`<a class="btn btn-ghost" href="${esc(c.whatsapp)}" target="_blank" rel="noopener">${ICON.chat}WhatsApp</a>`);
    links.push(`<a class="btn btn-ghost" href="/chat">✦ Falar com meu assistente IA</a>`);
    $("#contact-links").innerHTML = links.join("");
    $("#copy-email")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(c.email); toast("E-mail copiado!"); }
      catch { toast(c.email); }
    });
  }

  /* ---------------- Dados do GitHub ---------------- */
  let langColor = () => "var(--c-other)";

  function buildLangColors(langStats) {
    // Cor segue a linguagem (ordem fixa pelo volume de código), nunca o ranking da visão atual
    const map = new Map();
    langStats.byBytes.slice(0, 7).forEach((l, i) => map.set(l.name, `var(--c${i + 1})`));
    langStats.byRepos.forEach((l) => {
      if (!map.has(l.name) && map.size < 7) map.set(l.name, `var(--c${map.size + 1})`);
    });
    langColor = (name) => map.get(name) || "var(--c-other)";
  }

  function renderHeroData(data, act, langs) {
    const p = data.profile;
    const avatar = $("#avatar");
    avatar.src = CFG.profile.avatar || p.avatarUrl || `https://github.com/${CFG.githubUser}.png`;
    const top = langs.byBytes.slice(0, 3).map((l) => l.name).join(", ") || "—";
    const line = (k, v) => `<span class="t-key">${k}</span>: <span class="t-val">${esc(v)}</span>`;
    $("#terminal-body").innerHTML = [
      `<span class="t-key">$</span> whoami`,
      line("user", "@" + p.login),
      line("stack", top),
      line("repos", nf.format(data.repos.filter((r) => !r.fork).length)),
      line("streak", `${act.currentStreak} dias 🔥`),
      line("last_push", data.repos[0] ? timeAgo(data.repos.reduce((a, b) => (a.pushedAt > b.pushedAt ? a : b)).pushedAt) : "—"),
    ].join("\n");

    countUp($('[data-kpi="contrib"]'), data.totals?.contributions ?? act.total);
    countUp($('[data-kpi="streak"]'), act.currentStreak);
    countUp($('[data-kpi="repos"]'), data.repos.filter((r) => !r.fork).length);
    countUp($('[data-kpi="langs"]'), langs.byBytes.length);

    const since = new Date(p.createdAt);
    $("#since-year").textContent = since.getFullYear();
    const years = Math.max(0, (Date.now() - since) / (365.25 * 864e5));
    $("#since-text").textContent = `${years >= 1 ? Math.floor(years) + (Math.floor(years) === 1 ? " ano" : " anos") : "Menos de um ano"} escrevendo código em público · ${nf.format(p.followers || 0)} seguidores`;

    $("#stack-chips").innerHTML = langs.byBytes.slice(0, 8).map((l) =>
      `<span class="chip"><span class="dot" style="background:${langColor(l.name)}"></span>${esc(l.name)}</span>`).join("");

    const d = new Date(data.generatedAt);
    $("#data-stamp").textContent = `dados do GitHub atualizados ${timeAgo(data.generatedAt)} · ${d.toLocaleDateString("pt-BR")}`;
  }

  function levelOf(count, max) {
    if (!count) return 0;
    const q = count / Math.max(max, 1);
    if (q <= 0.25) return 1;
    if (q <= 0.5) return 2;
    if (q <= 0.75) return 3;
    return 4;
  }

  function renderHeatmap(act) {
    const el = $("#heatmap");
    const todayStr = new Date().toISOString().slice(0, 10);
    const days = act.days.filter((d) => d.date <= todayStr).slice(-371);
    if (!days.length) {
      el.innerHTML = `<p class="muted">Não foi possível carregar o calendário de contribuições.</p>`;
      $("#hm-total").textContent = "—";
      return;
    }
    // Usa percentil 95 como teto para que um único dia muito alto não apague o resto
    const sorted = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
    const cap = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] || sorted[sorted.length - 1] : 1;

    const first = new Date(days[0].date + "T12:00:00");
    const pad = first.getDay();
    const cells = [];
    for (let i = 0; i < pad; i++) cells.push(`<div class="hm-cell empty"></div>`);
    const monthMarks = [];
    let lastMonth = -1;
    days.forEach((d, i) => {
      const dt = new Date(d.date + "T12:00:00");
      const col = Math.floor((i + pad) / 7);
      if (dt.getMonth() !== lastMonth && dt.getDate() <= 7) {
        monthMarks.push({ col, label: MONTHS[dt.getMonth()] });
        lastMonth = dt.getMonth();
      }
      const lv = levelOf(Math.min(d.count, cap), cap);
      const label = `${d.count === 0 ? "Nenhuma" : d.count} ${d.count === 1 ? "contribuição" : "contribuições"} em ${fmtDate(d.date)}`;
      cells.push(`<div class="hm-cell lv${lv}" tabindex="-1" data-tip="${esc(label)}"></div>`);
    });
    const cols = Math.ceil(cells.length / 7);
    el.innerHTML = `
      <div class="hm-days"><span></span>${WEEKDAYS.map((w, i) => `<span>${i % 2 ? w : ""}</span>`).join("")}</div>
      <div class="hm-body">
        <div class="hm-months">${monthMarks.map((m) => `<span style="left:${(m.col / cols) * 100}%">${m.label}</span>`).join("")}</div>
        <div class="hm-cells" style="grid-template-columns:repeat(${cols},1fr)">${cells.join("")}</div>
      </div>`;
    $$(".hm-cell[data-tip]", el).forEach((c) => bindTip(c, c.dataset.tip));
    $("#hm-total").textContent = nf.format(act.total);

    $("#monthly-table").innerHTML = `<thead><tr><th>Mês</th><th>Contribuições</th></tr></thead><tbody>${act.monthly
      .map((m) => `<tr><td>${MONTHS[+m.month.slice(5) - 1]}/${m.month.slice(0, 4)}</td><td>${nf.format(m.count)}</td></tr>`).join("")}</tbody>`;
  }

  function renderBars(el, items, fmt) {
    const max = Math.max(...items.map((i) => i.value), 1);
    el.innerHTML = items.map((it) => `
      <div class="bar" tabindex="0" aria-label="${esc(it.tip)}">
        <div class="bar-track"><div class="bar-fill" style="height:0%" data-h="${(it.value / max) * 100}"></div>
          ${it.showValue ? `<span class="bar-value" style="bottom:calc(${(it.value / max) * 100}% + 4px)">${fmt(it.value)}</span>` : ""}
        </div>
        <span class="bar-label">${esc(it.label)}</span>
      </div>`).join("");
    $$(".bar", el).forEach((b, i) => bindTip(b, items[i].tip));
    requestAnimationFrame(() => $$(".bar-fill", el).forEach((f) => (f.style.height = f.dataset.h + "%")));
  }

  function renderActivity(act) {
    renderHeatmap(act);
    countUp($("#st-current"), act.currentStreak);
    countUp($("#st-longest"), act.longestStreak);
    $("#st-active").textContent = `${Math.round(act.activeRate)}%`;
    $("#st-active-foot").textContent = `${nf.format(act.activeDays)} dias com contribuições no ano`;
    if (act.bestDay) {
      $("#st-best").textContent = nf.format(act.bestDay.count);
      $("#st-best-foot").textContent = `contribuições em ${fmtDate(act.bestDay.date)}`;
    } else {
      $("#st-best").textContent = "—";
    }

    const maxWd = Math.max(...act.weekdayAvg);
    renderBars($("#weekday-bars"), act.weekdayAvg.map((v, i) => ({
      label: WEEKDAYS[i],
      value: v,
      showValue: v === maxWd && v > 0,
      tip: `<strong>${WEEKDAYS_FULL[i]}</strong>: média de ${v.toFixed(1).replace(".", ",")} por dia`,
    })), (v) => v.toFixed(1).replace(".", ","));

    const months = act.monthly.slice(-12);
    const maxM = Math.max(...months.map((m) => m.count));
    renderBars($("#month-bars"), months.map((m) => ({
      label: MONTHS[+m.month.slice(5) - 1],
      value: m.count,
      showValue: m.count === maxM && m.count > 0,
      tip: `<strong>${MONTHS[+m.month.slice(5) - 1]}/${m.month.slice(0, 4)}</strong>: ${nf.format(m.count)} contribuições`,
    })), (v) => nf.format(v));
  }

  function renderLanguages(langs) {
    const bar = $("#lang-bar");
    const list = $("#lang-list");
    function draw(mode) {
      const src = mode === "repos" ? langs.byRepos : langs.byBytes;
      const top = src.slice(0, 7);
      const rest = src.slice(7);
      const items = [...top];
      if (rest.length) {
        items.push({
          name: `Outras (${rest.length})`, other: true,
          value: rest.reduce((s, l) => s + l.value, 0),
          pct: rest.reduce((s, l) => s + l.pct, 0),
        });
      }
      const fmtSub = (l) => mode === "repos"
        ? `${l.value} ${l.value === 1 ? "projeto" : "projetos"}`
        : `${(l.value / 1024).toFixed(l.value > 10240 ? 0 : 1).replace(".", ",")} KB de código`;
      bar.setAttribute("aria-label", items.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(", "));
      bar.innerHTML = items.map((l) =>
        `<span style="flex:${l.pct} 1 0;background:${l.other ? "var(--c-other)" : langColor(l.name)}" data-tip="<strong>${esc(l.name)}</strong> · ${l.pct.toFixed(1).replace(".", ",")}%"></span>`).join("");
      $$("span", bar).forEach((s) => bindTip(s, s.dataset.tip));
      list.innerHTML = items.length
        ? items.map((l) => `
          <li>
            <span class="sw" style="background:${l.other ? "var(--c-other)" : langColor(l.name)}"></span>
            <span>${esc(l.name)}<span class="sub">${fmtSub(l)}</span></span>
            <span class="pct">${l.pct.toFixed(1).replace(".", ",")}%</span>
          </li>`).join("")
        : `<li class="muted">Sem dados de linguagens.</li>`;
    }
    $$("[data-lang-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        $$("[data-lang-mode]").forEach((x) => x.setAttribute("aria-selected", x === b));
        draw(b.dataset.langMode);
      })
    );
    draw("bytes");
  }

  function projectCard(r, featured) {
    const langs = Object.entries(r.languages || {});
    const total = langs.reduce((s, [, v]) => s + v, 0) || 1;
    const mini = langs.length
      ? `<div class="mini-lang" aria-hidden="true">${langs.slice(0, 6).map(([n, v]) =>
          `<span style="flex:${v / total} 1 0;background:${langColor(n)}"></span>`).join("")}</div>`
      : "";
    const title = r.title || r.name.replace(/[-_]/g, " ");
    return `
      <article class="card project reveal">
        <div class="project-top">
          <span class="project-icon">${ICON.folder}</span>
          <div class="project-links">
            ${r.homepage ? `<a href="${esc(r.homepage)}" target="_blank" rel="noopener" aria-label="Abrir demo de ${esc(r.name)}">${ICON.ext}</a>` : ""}
            <a href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Código de ${esc(r.name)} no GitHub">${ICON.github}</a>
          </div>
        </div>
        ${featured ? `<span class="badge">★ Destaque</span>` : ""}
        <h4>${esc(title)}</h4>
        <p>${esc(r.description || "Sem descrição ainda.")}</p>
        ${r.topics?.length ? `<div class="topics">${r.topics.slice(0, featured ? 6 : 3).map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
        ${featured ? mini : ""}
        <div class="project-meta">
          ${r.language ? `<span><i class="dot" style="background:${langColor(r.language)}"></i>${esc(r.language)}</span>` : ""}
          <span title="Estrelas">${ICON.star}${r.stars}</span>
          <span title="Forks">${ICON.fork}${r.forks}</span>
          <span title="Último push">${ICON.clock}${timeAgo(r.pushedAt)}</span>
        </div>
      </article>`;
  }

  function attachSpotlight(root) {
    $$(".project", root).forEach((card) =>
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      })
    );
  }

  function renderProjects(data) {
    const { featured, all } = GH.rankProjects(data.repos, { ...CFG.projects, user: CFG.githubUser });
    $("#featured").innerHTML = featured.length
      ? featured.map((r) => projectCard(r, true)).join("")
      : `<p class="empty-state">Nenhum repositório público encontrado.</p>`;
    attachSpotlight($("#featured"));

    const state = { lang: "Todas", q: "", sort: "pushed", limit: 9 };
    const langs = ["Todas", ...new Set(all.map((r) => r.language).filter(Boolean))];
    $("#lang-filter").innerHTML = langs.map((l) =>
      `<button class="chip" type="button" aria-pressed="${l === "Todas"}" data-lang="${esc(l)}">
        ${l !== "Todas" ? `<span class="dot" style="background:${langColor(l)}"></span>` : ""}${esc(l)}</button>`).join("");
    $("#repo-count").textContent = `(${all.length})`;

    function draw() {
      let list = all.filter((r) =>
        (state.lang === "Todas" || r.language === state.lang) &&
        (!state.q || `${r.name} ${r.title || ""} ${r.description || ""} ${(r.topics || []).join(" ")}`.toLowerCase().includes(state.q))
      );
      list.sort((a, b) =>
        state.sort === "stars" ? b.stars - a.stars || b.pushedAt.localeCompare(a.pushedAt)
        : state.sort === "name" ? (a.title || a.name).localeCompare(b.title || b.name, "pt-BR")
        : b.pushedAt.localeCompare(a.pushedAt));
      const grid = $("#repo-grid");
      grid.innerHTML = list.length
        ? list.slice(0, state.limit).map((r) => projectCard(r, false)).join("")
        : `<p class="empty-state">Nenhum projeto encontrado com esses filtros.</p>`;
      $$(".reveal", grid).forEach((el) => el.classList.add("in"));
      attachSpotlight(grid);
      const more = $("#show-more");
      more.hidden = list.length <= state.limit;
      more.textContent = `Mostrar mais (${list.length - state.limit})`;
    }
    $("#lang-filter").addEventListener("click", (e) => {
      const b = e.target.closest("[data-lang]");
      if (!b) return;
      state.lang = b.dataset.lang;
      state.limit = 9;
      $$("[data-lang]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      draw();
    });
    $("#repo-search").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); draw(); });
    $("#repo-sort").addEventListener("change", (e) => { state.sort = e.target.value; draw(); });
    $("#show-more").addEventListener("click", () => { state.limit += 9; draw(); });
    draw();
    return all;
  }

  /* ---------------- Paleta de comandos (Ctrl+K) ---------------- */
  let paletteRepos = [];
  function setupPalette() {
    const pal = $("#palette");
    const input = $("#palette-input");
    const list = $("#palette-list");
    let sel = 0, items = [];
    const base = () => [
      { label: "Ir para Atividade", hint: "seção", run: () => location.hash = "#atividade" },
      { label: "Ir para Linguagens", hint: "seção", run: () => location.hash = "#linguagens" },
      { label: "Ir para Projetos", hint: "seção", run: () => location.hash = "#projetos" },
      { label: "Ir para Currículo", hint: "seção", run: () => location.hash = "#curriculo" },
      { label: "Ir para Contato", hint: "seção", run: () => location.hash = "#contato" },
      { label: "Baixar / imprimir currículo", hint: "ação", run: () => $("#cv-download").click() },
      { label: "Alternar tema claro/escuro", hint: "ação", run: () => $("#theme-toggle").click() },
      ...(CFG.contact.email ? [{ label: "Copiar e-mail", hint: "ação", run: () => navigator.clipboard?.writeText(CFG.contact.email).then(() => toast("E-mail copiado!")) }] : []),
      { label: "Conversar com o assistente de IA", hint: "página", run: () => (location.href = "/chat") },
      { label: "Abrir perfil no GitHub", hint: "link", run: () => open(CFG.contact.github, "_blank", "noopener") },
      ...paletteRepos.map((r) => ({ label: r.title || r.name, hint: r.language || "repo", run: () => open(r.url, "_blank", "noopener") })),
    ];
    function draw() {
      const q = input.value.trim().toLowerCase();
      items = base().filter((i) => !q || i.label.toLowerCase().includes(q)).slice(0, 30);
      sel = Math.min(sel, Math.max(items.length - 1, 0));
      list.innerHTML = items.length
        ? items.map((it, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}">${esc(it.label)}<small>${esc(it.hint)}</small></li>`).join("")
        : `<li aria-disabled="true">Nada encontrado</li>`;
      list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
    }
    const openPal = () => { pal.hidden = false; input.value = ""; sel = 0; draw(); input.focus(); };
    const closePal = () => { pal.hidden = true; };
    const runSel = () => { const it = items[sel]; if (it) { closePal(); it.run(); } };
    $("#open-palette").addEventListener("click", openPal);
    pal.addEventListener("click", (e) => {
      if (e.target.dataset.close !== undefined) closePal();
      const li = e.target.closest("li[data-i]");
      if (li) { sel = +li.dataset.i; runSel(); }
    });
    input.addEventListener("input", () => { sel = 0; draw(); });
    addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
      if (pal.hidden) return;
      if (e.key === "Escape") closePal();
      else if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(items.length, 1); draw(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % Math.max(items.length, 1); draw(); }
      else if (e.key === "Enter") { e.preventDefault(); runSel(); }
    });
  }

  /* ---------------- Scroll: revelar e link ativo ---------------- */
  function setupScroll() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    const observe = () => $$(".reveal:not(.in)").forEach((el) => io.observe(el));
    observe();
    new MutationObserver(observe).observe($("#main"), { childList: true, subtree: true });

    const links = $$(".nav-links a");
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => spy.observe(s));
  }

  /* ---------------- Inicialização ---------------- */
  function safe(fn, label) {
    try { fn(); } catch (err) { console.error(`[portfolio] falha em ${label}:`, err); }
  }

  async function init() {
    window.__portfolioReady = true;
    safe(setupScroll, "animações");
    safe(renderStatic, "conteúdo");
    safe(setupPalette, "paleta de comandos");
    try {
      const data = await GH.load(CFG.githubUser);
      data.repos = GH.applyDetails(data.repos, CFG.projects?.details);
      const langs = GH.languageStats(data.repos.filter((r) => !r.fork));
      buildLangColors(langs);
      const act = GH.activityStats(data.calendar || []);
      renderHeroData(data, act, langs);
      renderActivity(act);
      renderLanguages(langs);
      paletteRepos = renderProjects(data);
    } catch (err) {
      console.error(err);
      $("#terminal-body").textContent = "não foi possível carregar os dados do GitHub agora.\ntente novamente em alguns minutos.";
      $("#featured").innerHTML = `<p class="empty-state">Não foi possível carregar os projetos agora. <a href="${esc(CFG.contact.github)}" target="_blank" rel="noopener">Veja no GitHub →</a></p>`;
      $("#heatmap").innerHTML = `<p class="muted">Dados indisponíveis no momento.</p>`;
      $("#avatar").src = CFG.profile.avatar || `https://github.com/${CFG.githubUser}.png`;
    }
  }
  init();
})();
