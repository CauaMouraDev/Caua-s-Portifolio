(function () {
  const CFG = window.PORTFOLIO_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const STORE_KEY = "cm-chat-v1";
  const log = $("#chat-log");
  const input = $("#chat-input");
  const sendBtn = $("#send-btn");
  const form = $("#composer");
  let history = []; // [{role, content}]
  let busy = false;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Markdown mínimo e seguro ---------- */
  function inline(text) {
    let s = esc(text);
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
    s = s.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.]+[\w])/g, '$1<a href="mailto:$2">$2</a>');
    return s;
  }
  function md(text) {
    const lines = text.replace(/\r/g, "").split("\n");
    let html = "", list = null, para = [];
    const flushPara = () => { if (para.length) { html += `<p>${para.map(inline).join("<br>")}</p>`; para = []; } };
    const flushList = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const ul = line.match(/^\s*[-*•]\s+(.*)/);
      const ol = line.match(/^\s*\d+[.)]\s+(.*)/);
      if (ul || ol) {
        flushPara();
        const type = ul ? "ul" : "ol";
        if (list !== type) { flushList(); html += `<${type}>`; list = type; }
        html += `<li>${inline((ul || ol)[1])}</li>`;
      } else if (!line.trim()) {
        flushPara(); flushList();
      } else {
        flushList();
        para.push(line.replace(/^#+\s*/, ""));
      }
    }
    flushPara(); flushList();
    return html;
  }

  /* ---------- Persistência por aba ---------- */
  function save() {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-30))); } catch {}
  }
  function load() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || []; } catch { return []; }
  }

  /* ---------- Renderização ---------- */
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function hideWelcome() { const w = $("#welcome"); if (w) w.hidden = true; }

  function addUser(text) {
    hideWelcome();
    const el = document.createElement("div");
    el.className = "msg msg-user";
    el.innerHTML = `<div class="bubble">${esc(text)}</div>`;
    log.appendChild(el);
    scrollDown();
  }
  function addBot(initialHtml = "") {
    hideWelcome();
    const el = document.createElement("div");
    el.className = "msg msg-bot";
    el.innerHTML = `<span class="mini-avatar" aria-hidden="true">IA</span><div class="bubble">${initialHtml}</div>`;
    log.appendChild(el);
    scrollDown();
    return el.querySelector(".bubble");
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  function addContactCard(c) {
    const card = document.createElement("div");
    card.className = "contact-card";
    const email = c.email || CFG.contact?.email || "";
    const linkedin = c.linkedin || CFG.contact?.linkedin || "";
    card.innerHTML = `
      <span class="cc-label">Mensagem pronta para o Cauã</span>
      <h3>${esc(c.assunto)}</h3>
      <label class="sr-only" for="cc-${Date.now()}">Mensagem</label>
      <textarea id="cc-${Date.now()}">${esc(c.mensagem)}</textarea>
      <div class="cc-actions">
        ${email ? `<a class="btn btn-primary" data-act="mail" href="#">Enviar por e-mail</a>` : ""}
        <button class="btn btn-ghost" type="button" data-act="copy">Copiar mensagem</button>
        ${linkedin ? `<a class="btn btn-ghost" href="${esc(linkedin)}" target="_blank" rel="noopener">Abrir LinkedIn</a>` : ""}
      </div>
      <p class="cc-hint">Você pode editar o texto antes de enviar.${email ? ` E-mail: ${esc(email)}` : ""}</p>`;
    const ta = card.querySelector("textarea");
    card.querySelector('[data-act="mail"]')?.addEventListener("click", (e) => {
      e.preventDefault();
      location.href = `mailto:${email}?subject=${encodeURIComponent(c.assunto)}&body=${encodeURIComponent(ta.value)}`;
    });
    card.querySelector('[data-act="copy"]').addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(`${c.assunto}\n\n${ta.value}`); toast("Mensagem copiada!"); }
      catch { ta.select(); toast("Selecione e copie o texto"); }
    });
    log.appendChild(card);
    scrollDown();
  }

  function restore() {
    history = load();
    for (const m of history) {
      if (m.role === "user") addUser(m.content);
      else {
        const b = addBot(md(m.display || m.content));
        if (m.contact) addContactCard(m.contact);
        b.dataset.done = "1";
      }
    }
  }

  /* ---------- Envio e streaming ---------- */
  function setBusy(v) {
    busy = v;
    sendBtn.disabled = v || !input.value.trim();
    input.setAttribute("aria-busy", String(v));
  }

  async function send(text) {
    text = text.trim().slice(0, 2000);
    if (!text || busy) return;
    addUser(text);
    history.push({ role: "user", content: text });
    save();
    input.value = "";
    autosize();
    setBusy(true);

    const bubble = addBot('<span class="typing" aria-label="Digitando"><i></i><i></i><i></i></span>');
    let answer = "";
    let contact = null;
    let failed = false;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) {
        let msg = "Não consegui responder agora. Tente novamente em instantes.";
        try { msg = (await res.json()).error || msg; } catch {}
        throw new Error(msg);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          let ev;
          try { ev = JSON.parse(line); } catch { continue; }
          if (ev.t === "text") {
            answer += ev.v;
            bubble.innerHTML = md(answer);
            scrollDown();
          } else if (ev.t === "contact") {
            contact = ev;
            addContactCard(ev);
          } else if (ev.t === "error") {
            throw new Error(ev.v);
          }
        }
      }
      if (!answer.trim() && !contact) throw new Error("Não recebi resposta. Tente perguntar de outro jeito.");
      if (!answer.trim()) bubble.innerHTML = md("Preparei a mensagem abaixo. É só revisar e enviar. 👇");
    } catch (err) {
      failed = true;
      bubble.classList.add("error");
      bubble.innerHTML = md((answer ? answer + "\n\n" : "") + `⚠️ ${err.message || "Erro de conexão."}`);
    } finally {
      if (!failed || answer.trim()) {
        // O modelo vê só o texto; o cartão vira uma nota para dar contexto nas próximas mensagens
        const note = contact ? `\n\n[Cartão de contato exibido — assunto: "${contact.assunto}"]` : "";
        history.push({
          role: "assistant",
          content: (answer.trim() || "Mensagem de contato preparada.") + note,
          display: answer.trim() || "Preparei a mensagem abaixo. É só revisar e enviar. 👇",
          contact: contact ? { assunto: contact.assunto, mensagem: contact.mensagem, email: contact.email, linkedin: contact.linkedin } : undefined,
        });
      } else {
        history.pop(); // remove a pergunta sem resposta para poder reenviar
      }
      save();
      setBusy(false);
      input.focus();
    }
  }

  /* ---------- Interações ---------- */
  function autosize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
    sendBtn.disabled = busy || !input.value.trim();
  }
  input.addEventListener("input", autosize);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
  $("#suggestions").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) send(b.textContent);
  });
  $("#clear-chat").addEventListener("click", () => {
    history = [];
    save();
    log.querySelectorAll(".msg, .contact-card").forEach((n) => n.remove());
    $("#welcome").hidden = false;
    input.focus();
  });
  $("#theme-toggle").addEventListener("click", (e) => {
    const root = document.documentElement;
    const cur = root.dataset.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    const next = cur === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    };
    window.withThemeTransition ? window.withThemeTransition(e.currentTarget, apply) : apply();
  });

  /* ---------- Lateral com dados do config ---------- */
  function renderAside() {
    const p = CFG.profile || {};
    const r = CFG.resume || {};
    const c = CFG.contact || {};
    const current = (r.experience || []).find((x) => x.current);
    const edu = (r.education || [])[0];
    const ic = {
      work: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
      edu: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/></svg>',
      pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
      target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    };
    $("#aside-role").textContent = p.roles?.[0] || "";
    const facts = [];
    if (current) facts.push([ic.work, "Atualmente", `${current.role} · ${current.company}`]);
    if (edu) facts.push([ic.edu, "Formação", `${edu.course} · ${edu.school}`]);
    if (p.location) facts.push([ic.pin, "Região", p.location]);
    if (p.available) facts.push([ic.target, "Status", p.statusText || "Disponível para oportunidades"]);
    $("#aside-facts").innerHTML = facts.map(([i, k, v]) => `<li>${i}<span><strong>${esc(k)}</strong>${esc(v)}</span></li>`).join("");
    const links = [];
    if (c.email) links.push(`<a class="btn btn-primary" href="mailto:${esc(c.email)}">Enviar e-mail</a>`);
    if (c.linkedin) links.push(`<a class="btn btn-ghost" href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
    links.push(`<a class="btn btn-ghost" href="/#curriculo">Ver currículo completo</a>`);
    $("#aside-links").innerHTML = links.join("");
  }

  renderAside();
  restore();
  autosize();
  const q = new URLSearchParams(location.search).get("q");
  if (q && !history.length) send(q);
})();
