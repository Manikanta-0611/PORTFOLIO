import { bcaSection as c } from '@/lib/content';
import type { Repo } from '@/lib/github';
import BookCard from './BookCard';
import Projects from './Projects';
import Stack from './Stack';
import Timeline from './Timeline';

/** Server component: static HTML plus four small client pieces. No canvas, no 3D. */
export default function BcaLife({ repos }: { repos: Repo[] }) {
  return (
    <section id="bca" tabIndex={-1} aria-labelledby="bca-title" className="bca">
      <header>
        <p className="eyebrow">{c.kicker}</p>
        <h2 id="bca-title">{c.title}</h2>
        <p className="bca-sub">{c.subtitle}</p>
        <p className="bca-story">{c.story}</p>
      </header>
      <Timeline />
      <div className="bca-row">
        <BookCard />
        <Stack />
      </div>
      <h3 className="bca-built">What I&apos;ve built</h3>
      <Projects repos={repos} />
    </section>
  );
}
