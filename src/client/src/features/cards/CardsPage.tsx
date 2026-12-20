import { useCallback, useState } from 'react';
import type { ReviewApi } from '../../api/review-api';
import type { Card, Metric } from '../../api/review-types';
import { useApiQuery } from '../shared/use-api-query';
import { CardForm } from './CardForm';
import { CardList } from './CardList';
import { TagFilter } from './TagFilter';

const NO_METRICS: Metric[] = [];
const NO_CARDS: Card[] = [];

function listMetrics(api: ReviewApi): Promise<Metric[]> {
  return api.getMetrics();
}

export function CardsPage() {
  const [tags, setTags] = useState<readonly string[]>([]);
  const listCards = useCallback((api: ReviewApi) => api.getCards(tags), [tags]);
  const metrics = useApiQuery(listMetrics, NO_METRICS);
  const cards = useApiQuery(listCards, NO_CARDS);
  const loadingError = metrics.error ?? cards.error;

  return (
    <section aria-labelledby="cards-title">
      <h2 id="cards-title">Mes fiches</h2>
      <CardForm metrics={metrics.data} onCreated={cards.reload} />
      <TagFilter onFilter={setTags} />
      {loadingError && <p role="alert">{loadingError}</p>}
      <CardList cards={cards.data} metrics={metrics.data} />
    </section>
  );
}
