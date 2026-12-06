import { bcaSection } from './content';

export interface Repo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number | null;
}

/**
 * Server-only. One request per curated repo, cached for an hour by Next.
 * Any failure falls back to the name and link; nothing is ever invented.
 */
export async function getRepos(): Promise<Repo[]> {
  const { username, curated } = bcaSection.github;
  return Promise.all(curated.map(async (c): Promise<Repo> => {
    const base: Repo = { name: c.name, url: `https://github.com/${username}/${c.name}`, description: c.note || null, language: null, stars: null };
    try {
      const res = await fetch(`https://api.github.com/repos/${username}/${c.name}`, {
        headers: { Accept: 'application/vnd.github+json' },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return base;
      const j = await res.json();
      return { ...base, description: j.description || base.description, language: j.language ?? null, stars: typeof j.stargazers_count === 'number' ? j.stargazers_count : null };
    } catch {
      return base;
    }
  }));
}
