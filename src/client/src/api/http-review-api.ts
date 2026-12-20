import type { ReviewApi } from './review-api';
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

  private async request<T>(path: string): Promise<T> {
    const response = await fetch(this.baseUrl + path, { method: 'GET' });
    return response.json();
  }
}
