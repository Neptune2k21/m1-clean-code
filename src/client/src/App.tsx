import { useState } from 'react';
import { CardsPage } from './features/cards/CardsPage';
import { ReviewSessionPage } from './features/review/ReviewSessionPage';

/** Adding a page means adding one entry here. */
const PAGES = {
  cards: { title: 'Mes fiches', Content: CardsPage },
  review: { title: 'Session de revue', Content: ReviewSessionPage },
} as const;

type PageName = keyof typeof PAGES;

export function App() {
  const [currentPage, setCurrentPage] = useState<PageName>('cards');
  const { Content } = PAGES[currentPage];

  return (
    <main>
      <h1>M1 Clean Code</h1>
      <nav aria-label="Navigation principale">
        {Object.entries(PAGES).map(([name, page]) => (
          <button
            key={name}
            type="button"
            aria-current={name === currentPage ? 'page' : undefined}
            onClick={() => setCurrentPage(name as PageName)}
          >
            {page.title}
          </button>
        ))}
      </nav>
      <Content />
    </main>
  );
}
