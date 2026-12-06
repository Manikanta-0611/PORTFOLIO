'use client';
import { bcaSection } from '@/lib/content';
import { tilt, untilt } from './tilt';

function Chip({ name, dot }: { name: string; dot: string }) {
  return (
    <li className="chip-wrap">
      <span className="chip" onPointerMove={tilt} onPointerLeave={untilt}>
        <i aria-hidden style={{ background: dot }} />{name}<b aria-hidden className="glare" />
      </span>
    </li>
  );
}

export default function Stack() {
  return (
    <div id="stack" tabIndex={-1} className="bca-stack">
      <h3>Languages &amp; Data</h3>
      <ul className="chips">{bcaSection.book.items.map((i) => <Chip key={i.name} {...i} />)}</ul>
      <h3>Tools</h3>
      <ul className="chips">{bcaSection.tools.map((t) => <Chip key={t.name} {...t} />)}</ul>
    </div>
  );
}
