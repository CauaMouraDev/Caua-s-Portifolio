#!/usr/bin/env node
/**
 * Gera data/github.json com perfil, repositórios, linguagens e o
 * calendário de contribuições do usuário, usando a API GraphQL do GitHub.
 *
 * Uso:  GITHUB_TOKEN=xxx GH_USER=CauaMouraDev node scripts/fetch-github-data.mjs
 *
 * Roda automaticamente todo dia pela GitHub Action em
 * .github/workflows/deploy.yml. Com um token pessoal (secret GH_STATS_TOKEN)
 * as contribuições em repositórios privados também entram na contagem.
 */
import { writeFile, mkdir } from "node:fs/promises";

const token = process.env.GITHUB_TOKEN;
const login = process.env.GH_USER || "CauaMouraDev";
if (!token) {
  console.error("Defina GITHUB_TOKEN.");
  process.exit(1);
}

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-data-fetcher",
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(JSON.stringify(json.errors || json, null, 2));
  }
  return json.data;
}

const PROFILE_QUERY = `
query($login: String!) {
  user(login: $login) {
    login name bio avatarUrl location company websiteUrl createdAt
    followers { totalCount }
    following { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      totalRepositoriesWithContributedCommits
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const REPOS_QUERY = `
query($login: String!, $cursor: String) {
  user(login: $login) {
    repositories(first: 100, after: $cursor, ownerAffiliations: OWNER,
                 privacy: PUBLIC, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
      pageInfo { hasNextPage endCursor }
      nodes {
        name description url homepageUrl isFork isArchived
        stargazerCount forkCount pushedAt createdAt
        primaryLanguage { name color }
        languages(first: 12, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name color } }
        }
        repositoryTopics(first: 8) { nodes { topic { name } } }
        defaultBranchRef { target { ... on Commit { history { totalCount } } } }
      }
    }
  }
}`;

const { user } = await gql(PROFILE_QUERY, { login });
if (!user) throw new Error(`Usuário ${login} não encontrado`);

const repos = [];
let cursor = null;
do {
  const data = await gql(REPOS_QUERY, { login, cursor });
  const page = data.user.repositories;
  for (const r of page.nodes) {
    const languages = {};
    const languageColors = {};
    for (const e of r.languages.edges) {
      languages[e.node.name] = e.size;
      languageColors[e.node.name] = e.node.color;
    }
    repos.push({
      name: r.name,
      description: r.description,
      url: r.url,
      homepage: r.homepageUrl || "",
      fork: r.isFork,
      archived: r.isArchived,
      stars: r.stargazerCount,
      forks: r.forkCount,
      pushedAt: r.pushedAt,
      createdAt: r.createdAt,
      language: r.primaryLanguage?.name || null,
      languages,
      languageColors,
      topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
      commits: r.defaultBranchRef?.target?.history?.totalCount ?? null,
    });
  }
  cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
} while (cursor);

const cc = user.contributionsCollection;
const calendar = cc.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .map((d) => ({ date: d.date, count: d.contributionCount }));

const out = {
  source: "graphql",
  generatedAt: new Date().toISOString(),
  profile: {
    login: user.login,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    location: user.location,
    company: user.company,
    blog: user.websiteUrl,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    following: user.following.totalCount,
    publicRepos: repos.length,
  },
  totals: {
    contributions: cc.contributionCalendar.totalContributions,
    commits: cc.totalCommitContributions,
    pullRequests: cc.totalPullRequestContributions,
    issues: cc.totalIssueContributions,
    reviews: cc.totalPullRequestReviewContributions,
    reposContributed: cc.totalRepositoriesWithContributedCommits,
    private: cc.restrictedContributionsCount,
  },
  calendar,
  repos,
};

await mkdir("data", { recursive: true });
await writeFile("data/github.json", JSON.stringify(out, null, 2));
console.log(
  `OK: ${repos.length} repositórios, ${out.totals.contributions} contribuições no último ano.`
);
