import { ListMetrics } from '../../../../src/application/metrics/list-metrics.js';
import { AtMost } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';
import {
  MetricCatalog,
  metricCatalog,
} from '../../../../src/domain/metrics/metric-catalog.js';

describe('ListMetrics', () => {
  it('lists the five metrics of the subject with their comparison', () => {
    const metrics = new ListMetrics(metricCatalog).execute();

    expect(
      metrics.map(({ code, label, unit, comparison }) => ({
        code,
        label,
        unit,
        comparison: comparison.code,
      })),
    ).toEqual([
      {
        code: 'TEST_COVERAGE',
        label: 'Couverture de test',
        unit: '%',
        comparison: 'AT_LEAST',
      },
      {
        code: 'CYCLOMATIC_COMPLEXITY',
        label: 'Complexité cyclomatique maximale',
        unit: '—',
        comparison: 'AT_MOST',
      },
      {
        code: 'FUNCTION_LENGTH',
        label: 'Longueur maximale d’une fonction',
        unit: 'lignes',
        comparison: 'AT_MOST',
      },
      {
        code: 'PARAMETER_COUNT',
        label: 'Nombre maximal de paramètres d’une fonction',
        unit: '—',
        comparison: 'AT_MOST',
      },
      {
        code: 'DUPLICATION_RATE',
        label: 'Taux de duplication',
        unit: '%',
        comparison: 'AT_MOST',
      },
    ]);
  });

  it('lists a metric added to the catalog without other changes', () => {
    const fileLength = new Metric(
      'FILE_LENGTH',
      'Longueur maximale d’un fichier',
      'lignes',
      new AtMost(),
    );
    const catalog = new MetricCatalog([...metricCatalog.all, fileLength]);

    expect(new ListMetrics(catalog).execute()).toContain(fileLength);
  });
});
