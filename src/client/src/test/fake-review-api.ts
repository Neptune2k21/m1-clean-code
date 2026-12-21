import { ReviewApiError, type ReviewApi } from '../api/review-api';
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

export function anEvaluation(
  overrides: Partial<Api.Evaluation> = {},
): Api.Evaluation {
  return {
    measuredValue: 8,
    threshold: 10,
    comparison: 'AT_MOST',
    deviationRate: 0,
    conformity: 'CONFORM',
    ...overrides,
  };
}

/** In-memory ReviewApi for component tests: no network, controllable failures. */
export class FakeReviewApi implements ReviewApi {
  metrics: Api.Metric[] = [COVERAGE_METRIC, COMPLEXITY_METRIC];
  cards: Api.Card[] = [];
  readonly createdCards: Api.CardUserData[] = [];
  readonly requestedTags: (readonly string[])[] = [];
  today = '2026-12-21';
  dueCards: Api.Card[] = [];
  evaluation: Api.Evaluation = anEvaluation();
  levelAfterReview: Api.Level = 'LEVEL_2';
  readonly startedSessionDates: string[] = [];
  readonly evaluationRequests: ({ cardId: string } & Api.MeasureRequest)[] = [];
  readonly reviewRequests: ({ cardId: string } & Api.ReviewRequest)[] = [];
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

  async startReviewSession(date?: string): Promise<Api.ReviewSession> {
    this.#throwPendingFailure();
    const sessionDate = date ?? this.today;
    if (this.startedSessionDates.includes(sessionDate)) {
      throw new ReviewApiError(409, `Session déjà réalisée le ${sessionDate}`);
    }
    this.startedSessionDates.push(sessionDate);
    return { date: sessionDate, cards: [...this.dueCards] };
  }

  async evaluateMeasure(
    cardId: string,
    request: Api.MeasureRequest,
  ): Promise<Api.Evaluation> {
    this.#throwPendingFailure();
    this.evaluationRequests.push({ cardId, ...request });
    return { ...this.evaluation, measuredValue: request.measuredValue };
  }

  async reviewCard(
    cardId: string,
    request: Api.ReviewRequest,
  ): Promise<Api.ReviewOutcome> {
    this.#throwPendingFailure();
    this.reviewRequests.push({ cardId, ...request });
    const card = this.dueCards.find((due) => due.id === cardId) ?? aCard();
    return {
      card: { ...card, level: this.levelAfterReview },
      evaluation: { ...this.evaluation, measuredValue: request.measuredValue },
      previousLevel: card.level,
      waived: request.forceConformity ?? false,
    };
  }

  #throwPendingFailure(): void {
    const failure = this.#nextFailure;
    this.#nextFailure = null;
    if (failure) throw failure;
  }
}
