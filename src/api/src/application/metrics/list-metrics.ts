import type { Metric } from '../../domain/metrics/metric.js';
import type { MetricCatalog } from '../../domain/metrics/metric-catalog.js';

export class ListMetrics {
  constructor(private readonly metrics: MetricCatalog) {}

  execute(): readonly Metric[] {
    return this.metrics.all;
  }
}
