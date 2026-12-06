'use client';
import type { Repo } from '@/lib/github';
import { tilt, untilt } from './tilt';

/** Repo cards. Data arrives already fetched (and cached) by the server. */
export default function Projects({ repos }: { repos: Repo[] }) {
  if (!repos.length) return <p className="bca-soon">Projects coming soon.</p>;
  return (
    <ul className="repo-grid">
      {repos.map((r) => (
        <li key={r.name} className="chip-wrap">
          <article className="repo" onPointerMove={tilt} onPointerLeave={untilt}>
            <div className="repo-top">
              <h3>{r.name}</h3>
              {r.stars !== null && <span className="repo-star" aria-label={`${r.stars} stars`}>★ {r.stars}</span>}
            </div>
            {r.description && <p>{r.description}</p>}
            <div className="repo-foot">
              {r.language && <span className="repo-lang">{r.language}</span>}
              <a href={r.url} target="_blank" rel="noreferrer">View on GitHub →</a>
            </div>
            <b aria-hidden className="glare" />
          </article>
        </li>
      ))}
    </ul>
  );
}
