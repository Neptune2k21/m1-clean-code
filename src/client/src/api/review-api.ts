import type * as Api from './review-types';

export interface ReviewApi {
  getMetrics(): Promise<Api.Metric[]>;
  getCards(tags?: readonly string[]): Promise<Api.Card[]>;
  createCard(data: Api.CardUserData): Promise<Api.Card>;
  startReviewSession(date?: string): Promise<Api.ReviewSession>;
}

export class ReviewApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'ReviewApiError';
  }
}
