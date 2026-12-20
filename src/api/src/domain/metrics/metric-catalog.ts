import { AtLeast, AtMost } from './comparison.js';
import { Metric } from './metric.js';

export class UnknownMetricError extends Error {
  constructor(code: string) {
    super(`Unknown metric: ${code}`);
    this.name = 'UnknownMetricError';
  }
}

export class DuplicateMetricError extends Error {
  constructor(code: string) {
    super(`Metric ${code} is defined more than once`);
    this.name = 'DuplicateMetricError';
  }
}

/** Available metrics, indexed by code. Adding a metric means adding one entry. */
export class MetricCatalog {
  readonly #metricsByCode = new Map<string, Metric>();

  constructor(metrics: readonly Metric[]) {
    for (const metric of metrics) {
      if (this.#metricsByCode.has(metric.code)) {
        throw new DuplicateMetricError(metric.code);
      }
      this.#metricsByCode.set(metric.code, metric);
    }
    Object.freeze(this);
  }

  get all(): readonly Metric[] {
    return [...this.#metricsByCode.values()];
  }

  getByCode(code: string): Metric {
    const metric = this.#metricsByCode.get(code);
    if (metric === undefined) {
      throw new UnknownMetricError(code);
    }

    return metric;
  }
}

const atMost = new AtMost();

export const metricCatalog = new MetricCatalog([
  new Metric('TEST_COVERAGE', 'Couverture de test', '%', new AtLeast()),
  new Metric(
    'CYCLOMATIC_COMPLEXITY',
    'Complexité cyclomatique maximale',
    '—',
    atMost,
  ),
  new Metric(
    'FUNCTION_LENGTH',
    'Longueur maximale d’une fonction',
    'lignes',
    atMost,
  ),
  new Metric(
    'PARAMETER_COUNT',
    'Nombre maximal de paramètres d’une fonction',
    '—',
    atMost,
  ),
  new Metric('DUPLICATION_RATE', 'Taux de duplication', '%', atMost),
]);
