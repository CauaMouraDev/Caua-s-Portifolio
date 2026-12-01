/**
 * Camada de dados: carrega os dados do GitHub e calcula as métricas.
 * 1) /api/github (função serverless na Vercel, com cache) — preferido
 * 2) data/github.json (gerado localmente pelo script, opcional)
 * 3) API pública REST do GitHub + API pública de contribuições — fallback
 */
(function () {
  const CACHE_KEY = "gh-portfolio-cache-v1";
  const CACHE_TTL = 1000 * 60 * 60; // 1 hora

  const safeStorage = {
    get(k) {
      try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
    },
  };

  async function getJSON(url) {
    const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
  }

  async function loadSnapshot(url) {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error("sem snapshot");
    const data = await res.json();
    if (!data || !Array.isArray(data.repos)) throw new Error("snapshot inválido");
    return data;
  }

  async function loadLive(user) {
    const cached = safeStorage.get(CACHE_KEY);
    if (cached && cached.user === user && Date.now() - cached.ts < CACHE_TTL) {
      return cached.data;
    }
    const api = "https://api.github.com";
    const [profile, reposRaw] = await Promise.all([
      getJSON(`${api}/users/${user}`),
      getJSON(`${api}/users/${user}/repos?per_page=100&sort=pushed&type=owner`),
    ]);

    // Linguagens detalhadas (bytes) dos repositórios mais recentes — limite de
    // requisições anônimas é 60/h, então pegamos no máximo 20.
    const own = reposRaw.filter((r) => !r.fork);
    const langTargets = own.slice(0, 20);
    const langResults = await Promise.allSettled(
      langTargets.map((r) => getJSON(r.languages_url))
    );
    const langMap = {};
    langTargets.forEach((r, i) => {
      if (langResults[i].status === "fulfilled") langMap[r.name] = langResults[i].value;
    });

    let calendar = [];
    let totalContrib = null;
    try {
      const c = await getJSON(
        `https://github-contributions-api.jogruber.de/v4/${user}?y=last`
      );
      calendar = (c.contributions || []).map((d) => ({ date: d.date, count: d.count }));
      totalContrib = c.total?.lastYear ?? calendar.reduce((s, d) => s + d.count, 0);
    } catch { /* sem calendário */ }

    const data = {
      source: "live",
      generatedAt: new Date().toISOString(),
      profile: {
        login: profile.login,
        name: profile.name,
        bio: profile.bio,
        avatarUrl: profile.avatar_url,
        location: profile.location,
        company: profile.company,
        blog: profile.blog,
        createdAt: profile.created_at,
        followers: profile.followers,
        following: profile.following,
        publicRepos: profile.public_repos,
      },
      totals: { contributions: totalContrib },
      calendar,
      repos: reposRaw.map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        homepage: r.homepage || "",
        fork: r.fork,
        archived: r.archived,
        stars: r.stargazers_count,
        forks: r.forks_count,
        pushedAt: r.pushed_at,
        createdAt: r.created_at,
        language: r.language,
        languages: langMap[r.name] || (r.language ? { [r.language]: r.size * 1024 || 1 } : {}),
        languageColors: {},
        topics: r.topics || [],
        commits: null,
      })),
    };
    safeStorage.set(CACHE_KEY, { user, ts: Date.now(), data });
    return data;
  }

  async function load(user) {
    // 1) função serverless da Vercel  2) arquivo estático  3) API pública
    for (const url of ["/api/github", "data/github.json"]) {
      try { return await loadSnapshot(url); } catch { /* tenta o próximo */ }
    }
    return await loadLive(user);
  }

  /* ---------------- Métricas ---------------- */

  function languageStats(repos) {
    const bytes = {};
    const repoCount = {};
    const colors = {};
    for (const r of repos) {
      for (const [lang, size] of Object.entries(r.languages || {})) {
        bytes[lang] = (bytes[lang] || 0) + size;
        if (r.languageColors?.[lang]) colors[lang] = r.languageColors[lang];
      }
      if (r.language) repoCount[r.language] = (repoCount[r.language] || 0) + 1;
    }
    const totalBytes = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
    const totalRepos = Object.values(repoCount).reduce((a, b) => a + b, 0) || 1;
    const byBytes = Object.entries(bytes)
      .map(([name, v]) => ({ name, value: v, pct: (v / totalBytes) * 100 }))
      .sort((a, b) => b.value - a.value);
    const byRepos = Object.entries(repoCount)
      .map(([name, v]) => ({ name, value: v, pct: (v / totalRepos) * 100 }))
      .sort((a, b) => b.value - a.value);
    return { byBytes, byRepos, colors };
  }

  function activityStats(calendar) {
    const days = [...calendar].sort((a, b) => a.date.localeCompare(b.date));
    const empty = {
      days, total: 0, activeDays: 0, activeRate: 0, currentStreak: 0,
      longestStreak: 0, bestDay: null, weekday: Array(7).fill(0),
      weekdayAvg: Array(7).fill(0), monthly: [], avgPerActiveDay: 0, max: 0,
    };
    if (!days.length) return empty;

    // Ignora dias futuros (a API pode retornar o ano inteiro)
    const todayStr = new Date().toISOString().slice(0, 10);
    const past = days.filter((d) => d.date <= todayStr);

    let total = 0, active = 0, longest = 0, run = 0, best = null, max = 0;
    const weekday = Array(7).fill(0);
    const weekdayN = Array(7).fill(0);
    const monthlyMap = new Map();
    for (const d of past) {
      total += d.count;
      max = Math.max(max, d.count);
      const wd = new Date(d.date + "T12:00:00").getDay();
      weekday[wd] += d.count;
      weekdayN[wd] += 1;
      const m = d.date.slice(0, 7);
      monthlyMap.set(m, (monthlyMap.get(m) || 0) + d.count);
      if (d.count > 0) {
        active++;
        run++;
        longest = Math.max(longest, run);
      } else {
        run = 0;
      }
      if (!best || d.count > best.count) best = d;
    }
    // Sequência atual: se hoje ainda não tem contribuição, conta a partir de ontem
    let current = 0;
    let i = past.length - 1;
    if (i >= 0 && past[i].count === 0) i--;
    for (; i >= 0 && past[i].count > 0; i--) current++;

    return {
      days,
      total,
      activeDays: active,
      activeRate: past.length ? (active / past.length) * 100 : 0,
      currentStreak: current,
      longestStreak: longest,
      bestDay: best && best.count > 0 ? best : null,
      weekday,
      weekdayAvg: weekday.map((v, k) => (weekdayN[k] ? v / weekdayN[k] : 0)),
      monthly: [...monthlyMap.entries()].map(([month, count]) => ({ month, count })),
      avgPerActiveDay: active ? total / active : 0,
      max,
    };
  }

  // Aplica título/descrição/tópicos definidos em config.projects.details.
  // A descrição do GitHub tem prioridade; a do config só preenche o que falta.
  function applyDetails(repos, details) {
    const map = new Map(Object.entries(details || {}).map(([k, v]) => [k.toLowerCase(), v]));
    return repos.map((r) => {
      const d = map.get(r.name.toLowerCase());
      if (!d) return r;
      return {
        ...r,
        title: d.title || r.title,
        description: (r.description && r.description.trim()) || d.description || null,
        topics: r.topics?.length ? r.topics : d.topics || [],
      };
    });
  }

  function rankProjects(repos, cfg) {
    const hidden = new Set((cfg.hidden || []).map((n) => n.toLowerCase()));
    const list = repos.filter(
      (r) => !r.fork && !hidden.has(r.name.toLowerCase()) && r.name.toLowerCase() !== (cfg.user || "").toLowerCase()
    );
    const now = Date.now();
    const score = (r) => {
      const ageDays = (now - new Date(r.pushedAt).getTime()) / 864e5;
      const recency = Math.max(0, 1 - ageDays / 365) * 4;
      const size = Math.log10(Object.values(r.languages || {}).reduce((a, b) => a + b, 1)) / 2;
      return r.stars * 3 + r.forks * 2 + recency + size +
        (r.description ? 1 : 0) + (r.homepage ? 1.5 : 0) + (r.topics?.length ? 0.5 : 0) -
        (r.archived ? 2 : 0);
    };
    list.forEach((r) => (r._score = score(r)));
    const byName = new Map(list.map((r) => [r.name.toLowerCase(), r]));
    let featured = (cfg.featured || [])
      .map((n) => byName.get(n.toLowerCase()))
      .filter(Boolean);
    if (!featured.length) {
      featured = [...list].sort((a, b) => b._score - a._score).slice(0, cfg.featuredCount || 3);
    }
    const featSet = new Set(featured);
    const rest = list.filter((r) => !featSet.has(r));
    return { featured, rest, all: list };
  }

  window.GitHubData = { load, languageStats, activityStats, rankProjects, applyDetails };
})();
