export interface GithubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  location: string | null;
}
export interface GithubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
}
export interface GithubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload: { commits?: { sha: string; message: string }[]; ref?: string; ref_type?: string; action?: string; size?: number };
}

export function useGithubAPI() {

  const config = useAppConfig()
  const username = config.githubUsername

  async function gh<T>(path: string): Promise<T> {
    const res = await fetch(`https://api.github.com${path}`, { headers: { accept: "application/vnd.github+json" } });
    if (res.status === 403 || res.status === 429) throw new Error("GitHub rate limit reached — try again in a few minutes.");
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    return (await res.json()) as T;
  }

  const profile = () => gh<GithubProfile>(`/users/${username}`)
  const repos = () => gh<GithubRepo[]>(`/users/${username}/repos?per_page=100&sort=pushed`)
  const events = () => gh<GithubEvent[]>(`/users/${username}/events/public?per_page=50`)

  return {
    profile,
    repos,
    events
  }
};
