/**
 * Função serverless da Vercel: POST /api/chat
 * Assistente de IA do portfólio, via Vercel AI Gateway (endpoint compatível
 * com a API de Mensagens da Anthropic) usando o SDK oficial da Anthropic.
 *
 * Autenticação no AI Gateway:
 *  - Na Vercel, usa o token OIDC do deploy automaticamente (nada a configurar).
 *  - Fora da Vercel (ou se preferir), defina AI_GATEWAY_API_KEY.
 * Variáveis opcionais:
 *  - AI_GATEWAY_MODEL  (padrão: anthropic/claude-opus-5.5)
 *  - AI_EFFORT         (padrão: low — respostas de chat rápidas e baratas)
 *
 * Resposta: stream NDJSON, uma linha por evento:
 *  {"t":"text","v":"..."} | {"t":"contact",...} | {"t":"error","v":"..."} | {"t":"done"}
 */
import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt, contactTool, contactInfo } from "../lib/assistant-context.js";

const MODEL = process.env.AI_GATEWAY_MODEL || "anthropic/claude-opus-5.5";
const EFFORT = process.env.AI_EFFORT || "low";
const MAX_MESSAGES = 24;
const MAX_CHARS_PER_MESSAGE = 2000;
const MAX_TOTAL_CHARS = 20000;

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
  // Deve começar com user, alternar papéis e terminar com user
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

function gatewayCredential(req) {
  return (
    process.env.AI_GATEWAY_API_KEY ||
    req.headers["x-vercel-oidc-token"] ||
    process.env.VERCEL_OIDC_TOKEN ||
    ""
  );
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

  const credential = gatewayCredential(req);
  if (!credential) {
    return res.status(503).json({ error: "O assistente ainda não foi configurado (AI Gateway sem credencial)." });
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Accel-Buffering", "no");
  const send = (obj) => res.write(JSON.stringify(obj) + "\n");

  const client = new Anthropic({
    apiKey: credential,
    baseURL: process.env.AI_GATEWAY_BASE_URL || "https://ai-gateway.vercel.sh",
    maxRetries: 1,
    timeout: 60_000,
  });

  try {
    const system = await buildSystemPrompt();
    const convo = [...messages];
    // No máximo 2 rodadas: resposta (+ ferramenta) e a continuação após a ferramenta
    for (let round = 0; round < 2; round++) {
      const stream = client.messages.stream({
        model: MODEL,
        max_tokens: 8000,
        system,
        messages: convo,
        tools: [contactTool],
        output_config: { effort: EFFORT },
      });
      for await (const event of stream) {
        if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
          send({ t: "text", v: event.delta.text });
        }
      }
      const final = await stream.finalMessage();

      if (final.stop_reason === "refusal") {
        send({ t: "text", v: "\n\nNão consigo ajudar com esse pedido. Posso falar sobre a experiência, os projetos ou preparar um contato com o Cauã." });
        break;
      }
      if (final.stop_reason !== "tool_use") break;

      const toolUses = final.content.filter((b) => b.type === "tool_use");
      const results = [];
      for (const tu of toolUses) {
        if (tu.name === contactTool.name && tu.input && typeof tu.input.assunto === "string" && typeof tu.input.mensagem === "string") {
          send({
            t: "contact",
            assunto: tu.input.assunto.slice(0, 200),
            mensagem: tu.input.mensagem.slice(0, 3000),
            nome: typeof tu.input.nome === "string" ? tu.input.nome.slice(0, 120) : "",
            empresa: typeof tu.input.empresa === "string" ? tu.input.empresa.slice(0, 120) : "",
            ...contactInfo(),
          });
          results.push({ type: "tool_result", tool_use_id: tu.id, content: "Cartão de contato exibido ao visitante, com botões para enviar por e-mail, copiar a mensagem e abrir o LinkedIn." });
        } else {
          results.push({ type: "tool_result", tool_use_id: tu.id, content: "Entrada inválida: informe assunto e mensagem.", is_error: true });
        }
      }
      convo.push({ role: "assistant", content: final.content });
      convo.push({ role: "user", content: results });
    }
    send({ t: "done" });
  } catch (err) {
    console.error("[chat] erro:", err?.status, err?.message);
    const status = err?.status;
    const msg =
      status === 429 ? "O assistente está recebendo muitas perguntas agora. Tente de novo em instantes."
      : status === 401 || status === 403 ? "O assistente está sem acesso ao serviço de IA no momento."
      : status === 402 ? "O assistente atingiu o limite de uso no momento."
      : "Não consegui responder agora. Tente novamente em instantes.";
    // Código técnico do erro (ajuda a diagnosticar; não é exibido ao visitante)
    const code = err?.error?.error?.type || err?.error?.type || err?.name || "";
    send({ t: "error", v: msg, code: status ? `${status} ${code}`.trim() : code });
  } finally {
    res.end();
  }
}

function safeJSON(s) {
  try { return JSON.parse(s); } catch { return null; }
}
