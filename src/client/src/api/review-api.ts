import type * as Api from './review-types';

export interface ReviewApi {
  getMetrics(): Promise<Api.Metric[]>;
  getCards(tags?: readonly string[]): Promise<Api.Card[]>;
  createCard(data: Api.CardUserData): Promise<Api.Card>;
  startReviewSession(date?: string): Promise<Api.ReviewSession>;
  evaluateMeasure(
    cardId: string,
    data: Api.MeasureRequest,
  ): Promise<Api.Evaluation>;
  reviewCard(
    cardId: string,
    data: Api.ReviewRequest,
  ): Promise<Api.ReviewOutcome>;
}

export class ReviewApiError extends Error {
  constructor(
    readonly status: number | null,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ReviewApiError';
  }
}
