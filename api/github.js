/**
 * Função serverless da Vercel: GET /api/github
 * Retorna os dados do GitHub do portfólio, com cache na CDN da Vercel.
 *
 * Variáveis de ambiente (Vercel → Settings → Environment Variables):
 *   GITHUB_TOKEN  (obrigatória) token pessoal do GitHub, escopo read:user
 *   GH_USER       (opcional)    usuário do GitHub, padrão CauaMouraDev
 */
import { fetchGitHubData } from "../lib/github-data.js";

export default async function handler(req, res) {
  const token = process.env.GITHUB_TOKEN;
  const login = process.env.GH_USER || "CauaMouraDev";
  if (!token) {
    res.status(503).json({ error: "GITHUB_TOKEN não configurado" });
    return;
  }
  try {
    const data = await fetchGitHubData(login, token);
    // Cache de 6h na CDN; serve versão antiga por até 1 dia enquanto revalida
    res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=86400");
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "Falha ao consultar o GitHub" });
  }
}
