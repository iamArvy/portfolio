import type {
  GithubProfile,
  GithubRepo,
  GithubEvent,
} from "~/types/github";

export function useGithubAPI() {
  const config = useAppConfig();
  const username = config.githubUsername;

  async function gh<T>(path: string): Promise<T> {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        accept: "application/vnd.github+json",
      },
    });

    if (res.status === 403 || res.status === 429) {
      throw new Error(
        "GitHub rate limit reached — try again in a few minutes.",
      );
    }

    if (!res.ok) {
      throw new Error(`GitHub responded ${res.status}`);
    }

    return (await res.json()) as T;
  }

  const profile = () => gh<GithubProfile>(`/users/${username}`);

  const repos = () =>
    gh<GithubRepo[]>(`/users/${username}/repos?per_page=100&sort=pushed`);

  const events = () =>
    gh<GithubEvent[]>(`/users/${username}/events/public?per_page=50`);

  return {
    profile,
    repos,
    events,
  };
}