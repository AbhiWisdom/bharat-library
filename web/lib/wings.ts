// The library's wings. 'open' wings have pages with content; 'soon' wings show what is being prepared.
export type Wing = {
  id: string; href: string; title: string; tagline: string; status: 'open' | 'soon'; plans: string[];
};

export const WINGS: Wing[] = [
  { id: 'granth', href: '/granth/', title: 'Granth', status: 'open',
    tagline: 'Vedic, Bauddha, Jaina, Sikh, Sant and Tamil traditions — the great texts in the original, verse by verse.', plans: [] },
  { id: 'exams', href: '/exams/', title: 'Exams', status: 'soon',
    tagline: 'NEET first: every NCERT chapter with practice questions, audio summaries and full mock tests.',
    plans: ['Every NCERT chapter for NEET — Physics, Chemistry, Biology', 'Chapter-wise practice questions with explanations',
      'Full mock tests in the real pattern, with a weak-topic report', 'Daily quiz and streaks', 'Hindi and English'] },
  { id: 'study', href: '/study/', title: 'Study', status: 'soon',
    tagline: 'Class 1–12 books, chapter by chapter, with open textbooks for science and maths.',
    plans: ['Official NCERT chapters, class and subject wise', 'Open textbooks: physics, chemistry, biology, maths',
      'Audio summaries and flashcards', 'Works offline as an app'] },
  { id: 'world', href: '/world/', title: 'World', status: 'soon',
    tagline: 'Walk into the library: an open 3D world where every wing is a hall and every text a book on a shelf.',
    plans: ['A 3D library you can walk through, on phone and desktop', 'Halls for every wing — Granth, Exams, Study, Sahitya',
      'Pick a book from a shelf and it opens to read or play', 'Built on the games.abhibots.com 3D engine'] },
];

export const wing = (id: string) => WINGS.find((w) => w.id === id)!;
