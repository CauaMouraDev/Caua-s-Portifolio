#!/usr/bin/env node
/**
 * Gera data/github.json localmente (opcional — em produção a Vercel usa /api/github).
 * Uso:  GITHUB_TOKEN=xxx GH_USER=CauaMouraDev node scripts/fetch-github-data.mjs
 */
import { writeFile, mkdir } from "node:fs/promises";
import { fetchGitHubData } from "../lib/github-data.js";

const token = process.env.GITHUB_TOKEN;
const login = process.env.GH_USER || "CauaMouraDev";
if (!token) {
  console.error("Defina GITHUB_TOKEN.");
  process.exit(1);
}
const out = await fetchGitHubData(login, token);
await mkdir("data", { recursive: true });
await writeFile("data/github.json", JSON.stringify(out, null, 2));
console.log(`OK: ${out.repos.length} repositórios, ${out.totals.contributions} contribuições no último ano.`);
