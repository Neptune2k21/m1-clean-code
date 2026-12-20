import type { ReviewApi } from '../api/review-api';
import type * as Api from '../api/review-types';

export const COVERAGE_METRIC: Api.Metric = {
  code: 'TEST_COVERAGE',
  label: 'Couverture de test',
  unit: '%',
  comparison: 'AT_LEAST',
};

export const COMPLEXITY_METRIC: Api.Metric = {
  code: 'CYCLOMATIC_COMPLEXITY',
  label: 'Complexité cyclomatique maximale',
  unit: '—',
  comparison: 'AT_MOST',
};

export function aCard(overrides: Partial<Api.Card> = {}): Api.Card {
  return {
    id: 'card-1',
    module: 'src/order/OrderService.ts',
    metric: 'CYCLOMATIC_COMPLEXITY',
    threshold: 10,
    tags: ['back'],
    level: 'LEVEL_1',
    lastReviewDate: null,
    ...overrides,
  };
}

/** In-memory ReviewApi for component tests: no network, controllable failures. */
export class FakeReviewApi implements ReviewApi {
  metrics: Api.Metric[] = [COVERAGE_METRIC, COMPLEXITY_METRIC];
  cards: Api.Card[] = [];
  readonly createdCards: Api.CardUserData[] = [];
  readonly requestedTags: (readonly string[])[] = [];
  #nextFailure: Error | null = null;

  failNextCallWith(error: Error): void {
    this.#nextFailure = error;
  }

  async getMetrics(): Promise<Api.Metric[]> {
    this.#throwPendingFailure();
    return [...this.metrics];
  }

  async getCards(tags: readonly string[] = []): Promise<Api.Card[]> {
    this.#throwPendingFailure();
    this.requestedTags.push(tags);
    if (tags.length === 0) return [...this.cards];
    return this.cards.filter((card) =>
      card.tags?.some((tag) => tags.includes(tag)),
    );
  }

  async createCard(data: Api.CardUserData): Promise<Api.Card> {
    this.#throwPendingFailure();
    this.createdCards.push(data);
    const card = aCard({ ...data, id: `card-${this.cards.length + 1}` });
    this.cards.push(card);
    return card;
  }

  startReviewSession(): Promise<Api.ReviewSession> {
    return Promise.reject(new Error('Not used by these tests yet'));
  }

  evaluateMeasure(): Promise<Api.Evaluation> {
    return Promise.reject(new Error('Not used by these tests yet'));
  }

  reviewCard(): Promise<Api.ReviewOutcome> {
    return Promise.reject(new Error('Not used by these tests yet'));
  }

  #throwPendingFailure(): void {
    const failure = this.#nextFailure;
    this.#nextFailure = null;
    if (failure) throw failure;
  }
}
