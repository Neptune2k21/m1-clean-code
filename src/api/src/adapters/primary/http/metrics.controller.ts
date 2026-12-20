import { Controller, Get } from '@nestjs/common';
import { ListMetrics } from '../../../application/metrics/list-metrics.js';
import { toMetricResponse, type MetricResponse } from './responses.js';

@Controller('metrics')
export class MetricsController {
  constructor(private readonly listMetrics: ListMetrics) {}

  @Get()
  list(): MetricResponse[] {
    return this.listMetrics.execute().map(toMetricResponse);
  }
}
