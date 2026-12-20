import type * as Api from './review-types';

export interface ReviewApi {
  getMetrics(): Promise<Api.Metric[]>;
}
