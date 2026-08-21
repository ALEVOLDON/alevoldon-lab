import { PROFILE } from "@/lib/profile";
import { useLab } from "@/lib/store";

const KEY = "alevoldon-gh-v1";
const TTL = 1000 * 60 * 60 * 12;

type Snapshot = {
  publicRepos: number;
  followers: number;
  fetchedAt: number;
};

function fallback(): Snapshot {
  return {
    publicRepos: PROFILE.publicRepos,
    followers: PROFILE.followers,
    fetchedAt: 0,
  };
}

function readCache(): Snapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Snapshot;
    if (typeof parsed.publicRepos !== "number" || typeof parsed.followers !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function refreshGithubStats() {
  const cached = readCache();
  if (cached) useLab.getState().setStats(cached);
  if (cached && Date.now() - cached.fetchedAt < TTL) return;

  try {
    const res = await fetch("https://api.github.com/users/ALEVOLDON", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const json: unknown = await res.json();
    if (!json || typeof json !== "object") return;
    const row = json as { public_repos?: unknown; followers?: unknown };
    if (typeof row.public_repos !== "number" || typeof row.followers !== "number") return;
    const next: Snapshot = {
      publicRepos: row.public_repos,
      followers: row.followers,
      fetchedAt: Date.now(),
    };
    localStorage.setItem(KEY, JSON.stringify(next));
    useLab.getState().setStats(next);
  } catch {
    if (!cached) useLab.getState().setStats(fallback());
  }
}
