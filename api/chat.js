/**
 * Função serverless da Vercel: POST /api/chat
 * Assistente de IA do portfólio, usando a API da Groq (compatível com OpenAI).
 *
 * Variáveis de ambiente (configuradas no painel da Vercel, nunca no código):
 *  - GROQ_API_KEY  (obrigatória)
 *  - GROQ_MODEL    (opcional; padrão: openai/gpt-oss-120b, com fallback)
 *
 * Resposta: stream NDJSON, uma linha por evento:
 *  {"t":"text","v":"..."} | {"t":"contact",...} | {"t":"error","v":"..."} | {"t":"done"}
 */
import { buildSystemPrompt, contactTool, contactInfo } from "../lib/assistant-context.js";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// Cada modelo tem seu próprio limite no plano gratuito da Groq; se um estiver
// no limite (429) ou indisponível, tenta o próximo.
const MODELS = [
  process.env.GROQ_MODEL,
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-20b",
  "llama-3.1-8b-instant",
].filter(
  (m, i, a) => m && a.indexOf(m) === i
);
const MAX_MESSAGES = 24;
const MAX_CHARS_PER_MESSAGE = 2000;
const MAX_TOTAL_CHARS = 20000;

const TOOLS = [
  {
    type: "function",
    function: { name: contactTool.name, description: contactTool.description, parameters: contactTool.input_schema },
  },
];

// Limite simples por IP (por instância da função): 20 mensagens a cada 10 min
const RATE = { windowMs: 10 * 60 * 1000, max: 20 };
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE.windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > RATE.max;
}

function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS_PER_MESSAGE) }))
    .filter((m) => m.content)
    .slice(-MAX_MESSAGES);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const merged = [];
  for (const m of msgs) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += "\n\n" + m.content;
    else merged.push({ ...m });
  }
  if (!merged.length || merged[merged.length - 1].role !== "user") return null;
  const total = merged.reduce((s, m) => s + m.content.length, 0);
  if (total > MAX_TOTAL_CHARS) return null;
  return merged;
}

class GroqError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

/** Uma chamada em streaming; repassa texto via onText e devolve as chamadas de ferramenta. */
async function streamCompletion({ key, model, messages, onText }) {
  const resp = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      tools: TOOLS,
      tool_choice: "auto",
      temperature: 0.5,
      max_tokens: 800,
      stream: true,
    }),
    signal: AbortSignal.timeout(50_000),
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new GroqError(resp.status, err?.error?.code || err?.error?.type || "", err?.error?.message);
  }

  const toolCalls = [];
  let finish = null;
  const decoder = new TextDecoder();
  let buf = "";
  for await (const chunk of resp.body) {
    buf += decoder.decode(chunk, { stream: true });
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") continue;
      let evt;
      try { evt = JSON.parse(data); } catch { continue; }
      if (evt.error) throw new GroqError(500, evt.error.code || "stream_error", evt.error.message);
      const choice = evt.choices?.[0];
      if (!choice) continue;
      const d = choice.delta || {};
      if (d.content) onText(d.content);
      for (const tc of d.tool_calls || []) {
        const slot = (toolCalls[tc.index ?? 0] ||= { id: "", name: "", args: "" });
        if (tc.id) slot.id = tc.id;
        if (tc.function?.name) slot.name += tc.function.name;
        if (tc.function?.arguments) slot.args += tc.function.arguments;
      }
      if (choice.finish_reason) finish = choice.finish_reason;
    }
  }
  return { toolCalls: toolCalls.filter(Boolean), finish };
}

/** Tenta os modelos em ordem, se um estiver no limite ou indisponível. */
async function completion(opts) {
  let lastErr;
  for (const model of MODELS) {
    try {
      return await streamCompletion({ ...opts, model });
    } catch (err) {
      lastErr = err;
      const modelGone = (err.status === 404 || err.status === 400) && /model/i.test(`${err.code} ${err.message}`);
      const retryable = modelGone || err.status === 429 || err.status === 503;
      if (!retryable || opts.sentText()) throw err;
      console.warn(`[chat] ${model} indisponível (${err.status}), tentando o próximo`);
    }
  }
  throw lastErr;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST" });
  }

  // Só aceita chamadas vindas do próprio site
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "Origem não permitida" });
    } catch {
      return res.status(403).json({ error: "Origem inválida" });
    }
  }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "anon";
  if (rateLimited(ip)) {
    return res.status(429).json({ error: "Muitas mensagens em pouco tempo. Tente de novo em alguns minutos." });
  }

  const body = typeof req.body === "string" ? safeJSON(req.body) : req.body;
  const messages = sanitizeHistory(body?.messages);
  if (!messages) return res.status(400).json({ error: "Conversa inválida ou longa demais." });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(503).json({ error: "O assistente ainda não foi configurado (falta GROQ_API_KEY)." });

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Accel-Buffering", "no");
  const send = (obj) => res.write(JSON.stringify(obj) + "\n");
  let sent = false;
  const onText = (v) => { sent = true; send({ t: "text", v }); };

  try {
    const system = await buildSystemPrompt();
    const convo = [{ role: "system", content: system }, ...messages];
    // No máximo 2 rodadas: resposta (+ ferramenta) e a continuação após a ferramenta
    for (let round = 0; round < 2; round++) {
      const { toolCalls } = await completion({ key, messages: convo, onText, sentText: () => sent });
      if (!toolCalls.length) break;

      convo.push({
        role: "assistant",
        content: null,
        tool_calls: toolCalls.map((tc, i) => ({
          id: tc.id || `call_${i}`,
          type: "function",
          function: { name: tc.name, arguments: tc.args || "{}" },
        })),
      });
      toolCalls.forEach((tc, i) => {
        const input = safeJSON(tc.args) || {};
        let content;
        if (tc.name === contactTool.name && typeof input.assunto === "string" && typeof input.mensagem === "string") {
          send({
            t: "contact",
            assunto: input.assunto.slice(0, 200),
            mensagem: input.mensagem.slice(0, 3000),
            nome: typeof input.nome === "string" ? input.nome.slice(0, 120) : "",
            empresa: typeof input.empresa === "string" ? input.empresa.slice(0, 120) : "",
            ...contactInfo(),
          });
          content = "Cartão de contato exibido ao visitante, com botões para enviar por e-mail, copiar a mensagem e abrir o LinkedIn. Agora responda em uma ou duas frases curtas, sem repetir a mensagem.";
        } else {
          content = "Entrada inválida: informe assunto e mensagem.";
        }
        convo.push({ role: "tool", tool_call_id: tc.id || `call_${i}`, content });
      });
    }
    send({ t: "done" });
  } catch (err) {
    console.error("[chat] erro:", err?.status, err?.code, err?.message);
    const status = err?.status;
    const msg =
      status === 429 ? "O assistente está recebendo muitas perguntas agora. Tente de novo em instantes."
      : status === 401 || status === 403 ? "O assistente está sem acesso ao serviço de IA no momento."
      : "Não consegui responder agora. Tente novamente em instantes.";
    send({ t: "error", v: msg, code: status ? `${status} ${err.code || ""}`.trim() : err?.name || "" });
  } finally {
    res.end();
  }
}

function safeJSON(s) {
  try { return JSON.parse(s); } catch { return null; }
}
