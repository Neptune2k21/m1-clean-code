import { ReviewApiError, type ReviewApi } from './review-api';
import type * as Api from './review-types';

export class HttpReviewApi implements ReviewApi {
  private readonly baseUrl: string;

  constructor(url = import.meta.env.VITE_API_URL) {
    this.baseUrl = (url?.trim() || 'http://localhost:8080').replace(/\/+$/, '');
  }

  getMetrics() {
    return this.request<Api.Metric[]>('/metrics');
  }

  getCards(tags: readonly string[] = []) {
    const query = new URLSearchParams();
    for (const tag of tags) query.append('tags', tag);
    return this.request<Api.Card[]>(query.size ? `/cards?${query}` : '/cards');
  }

  createCard(data: Api.CardUserData) {
    return this.request<Api.Card>('/cards', 'POST', data);
  }

  startReviewSession(date?: string) {
    return this.request<Api.ReviewSession>(
      '/review-sessions',
      'POST',
      date === undefined ? undefined : { date },
    );
  }

  evaluateMeasure(cardId: string, data: Api.MeasureRequest) {
    return this.request<Api.Evaluation>(
      `/cards/${encodeURIComponent(cardId)}/evaluation`,
      'POST',
      data,
    );
  }

  reviewCard(cardId: string, data: Api.ReviewRequest) {
    return this.request<Api.ReviewOutcome>(
      `/cards/${encodeURIComponent(cardId)}/review`,
      'PATCH',
      data,
    );
  }

  private async request<T>(
    path: string,
    method: 'GET' | 'POST' | 'PATCH' = 'GET',
    data?: object,
  ): Promise<T> {
    const response = await fetch(this.baseUrl + path, {
      method,
      ...(data !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
    }).catch((error: unknown) => {
      throw new ReviewApiError(null, 'API inaccessible', { cause: error });
    });
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new ReviewApiError(
        response.status,
        typeof error?.message === 'string'
          ? error.message
          : `HTTP ${response.status}`,
      );
    }
    return response.json();
  }
}
