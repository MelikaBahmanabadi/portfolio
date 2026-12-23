export type GithubRepo = {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  pushedAt: string;
};

export type GithubActivity = {
  available: boolean;
  publicRepos: number | null;
  followers: number | null;
  repos: GithubRepo[];
};

const USER = "MelikaBahmanabadi";
const EMPTY: GithubActivity = { available: false, publicRepos: null, followers: null, repos: [] };

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    // A browser sets its own User-Agent; the server has to name itself.
    headers: { Accept: "application/vnd.github+json", ...(typeof window === "undefined" ? { "User-Agent": "melika-portfolio" } : {}) },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
  return response.json();
}

/** Public GitHub data. Returns an empty, flagged result when GitHub is slow or rate-limited. */
export async function fetchGithubActivity(): Promise<GithubActivity> {
  try {
    const [user, repos] = await Promise.all([
      getJson(`https://api.github.com/users/${USER}`),
      getJson(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=6&type=owner`),
    ]);
    const u = user as { public_repos?: number; followers?: number };
    const list = Array.isArray(repos) ? (repos as Record<string, unknown>[]) : [];
    return {
      available: true,
      publicRepos: typeof u.public_repos === "number" ? u.public_repos : null,
      followers: typeof u.followers === "number" ? u.followers : null,
      repos: list
        .filter((repo) => repo["fork"] !== true)
        .map((repo) => ({
          name: String(repo["name"] ?? ""),
          description: typeof repo["description"] === "string" ? repo["description"] : null,
          url: String(repo["html_url"] ?? ""),
          language: typeof repo["language"] === "string" ? repo["language"] : null,
          stars: typeof repo["stargazers_count"] === "number" ? repo["stargazers_count"] : 0,
          pushedAt: String(repo["pushed_at"] ?? ""),
        })),
    };
  } catch (error) {
    console.error("github activity unavailable", error instanceof Error ? error.message : error);
    return EMPTY;
  }
}
