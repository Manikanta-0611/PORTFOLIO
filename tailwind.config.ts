import type { Config } from 'tailwindcss';
import { theme } from './lib/theme';

export default {
  content: ['./app/**/*.tsx', './components/**/*.tsx', './scenes/**/*.tsx'],
  theme: {
    extend: {
      // Staircase layout: only where the section is pinned and motion is welcome.
      screens: { stair: { raw: '(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)' } },
      colors: { void: theme.void, gold: theme.gold, silver: theme.silver, emerald: theme.emerald, chrome: theme.chrome, arena: theme.arena },
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
} satisfies Config;
