/** All copy and links live here. Edit this file to update the site. */
export const profile = {
  name: 'Manikanta',
  email: 'manikantabadigar001@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Manikanta-0611' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/manikanta-b-b736b8353' },
    { label: 'X', href: '' }, // add your X profile URL; an empty href stays hidden
  ],
};

export const introLines = [
  'a student and aspiring web developer',
  'who loves turning ideas into digital reality.',
  'Passionate about building. Obsessed with learning.',
  'Currently diving deep into AI.',
  "I don't just code — I bring ideas to life.",
];

export type Tone = 'gold' | 'silver' | 'emerald';

export const education: { id: string; level: string; school: string; value: number; suffix: string; label: string; tone: Tone }[] = [
  { id: 'edu-10', level: '10th', school: 'S G V R High School', value: 93.92, suffix: '%', label: 'Score', tone: 'gold' },
  { id: 'edu-12', level: '12th', school: 'Vidyaniketan PU College', value: 92.83, suffix: '%', label: 'Score', tone: 'silver' },
  { id: 'edu-bca', level: 'BCA', school: 'Ongoing', value: 8.64, suffix: '', label: 'Present CGPA', tone: 'emerald' },
];

export const books = [
  { id: 'book-atomic', title: 'Atomic Habits', author: 'James Clear', takeaway: '1% better every day compounds into 37x in a year.', cover: '#e9e2d0', foil: '#b8862b', ink: '#1b1b1b' },
  { id: 'book-ikigai', title: 'Ikigai', author: 'Francesc Miralles & Héctor García', takeaway: "Do what you love, what you're good at, what the world needs, and what pays.", cover: '#123a4a', foil: '#f3d8a0', ink: '#f4efe4' },
];

/** `story` shows on hover/focus. Photos live in public/hobbies/. */
export const hobbies = [
  { title: 'Handball', line: 'State-level player. Court is home.', story: "This isn't a hobby list — this is my training ground.", img: '/hobbies/handball.jpg', alt: 'Manikanta playing handball' },
  { title: 'Volleyball', line: 'Read the set. Time the jump.', story: 'Every point is built by the whole side.', img: '/hobbies/volleyball.jpg', alt: 'Volleyball in play at the net' },
  { title: 'Kabaddi', line: 'One breath. Full commitment.', story: 'Courage first, strategy right behind it.', img: '/hobbies/kabaddi.jpg', alt: 'Kabaddi raid in progress' },
  { title: 'Cricket', line: 'Patience, then power.', story: 'Wait for your ball, then own it.', img: '/hobbies/cricket.jpg', alt: 'Cricket bat and ball on the pitch' },
  { title: 'Chess', line: 'Think three moves ahead.', story: 'Calm is a competitive advantage.', img: '/hobbies/chess.jpg', alt: 'A chess board in the middle of a game' },
  { title: 'Sudoku', line: 'Logic, one square at a time.', story: 'Debugging practice in disguise.', img: '/hobbies/sudoku.jpg', alt: 'A partly solved sudoku puzzle page' },
  { title: 'Indoor & outdoor games', line: 'If there is a score, I am in.', story: 'Switching games keeps the mind quick.', img: '/hobbies/games.jpg', alt: 'A mix of indoor and outdoor games' },
];

/** "BCA Life" section. Edit here, not in the components. */
export const bcaSection = {
  kicker: '2024 — 2027',
  title: 'BCA Life',
  subtitle: 'First batch. First to figure it out. First to enjoy it.',
  story: 'Sept 2024 → Aug 2027. More opportunities, more ups and downs — because we were the first batch. And honestly? Beautiful.',
  timeline: [
    { date: 'Sept 2024', title: 'Started BCA', text: 'Day one of something new.', tone: 'emerald' as const },
    { date: 'Sept 2024 – Aug 2027', title: 'First Batch', text: 'No seniors to ask. We became the map.', tone: 'gold' as const },
    { date: 'Aug 2027', title: 'Graduation', text: 'The target.', tone: 'chrome' as const },
  ],
  book: {
    title: 'Languages & Data',
    items: [
      { name: 'Java', kind: 'Languages', dot: '#f89820' },
      { name: 'Python', kind: 'Languages', dot: '#5b9bd5' },
      { name: 'C++', kind: 'Languages', dot: '#6c9fe0' },
      { name: 'PHP', kind: 'Languages', dot: '#9aa3d4' },
      { name: 'HTML', kind: 'Languages', dot: '#e8643b' },
      { name: 'CSS', kind: 'Languages', dot: '#4c8dff' },
      { name: 'DBMS', kind: 'Data', dot: '#34e3a0' },
      { name: 'MySQL', kind: 'Data', dot: '#2fa3c4' },
    ],
  },
  tools: [
    { name: 'GitHub', dot: '#e6edf3' },
    { name: 'VS Code', dot: '#3b9cff' },
    { name: 'Jupyter Notebook', dot: '#f37726' },
  ],
  github: {
    username: 'Manikanta-0611',
    // `note` is optional; GitHub's own description is used when it is empty.
    curated: [
      { name: 'AI-RESUME-ANALYSER', note: '' },
      { name: 'College-Fest', note: '' },
      { name: 'GENAI-with-groq-model', note: '' },
    ],
  },
};
