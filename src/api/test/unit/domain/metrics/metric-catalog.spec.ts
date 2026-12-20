import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { AtMost } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';
import {
  DuplicateMetricError,
  MetricCatalog,
  metricCatalog,
  UnknownMetricError,
} from '../../../../src/domain/metrics/metric-catalog.js';

describe('Metric catalog', () => {
  it('lists the five metrics of the subject', () => {
    expect(metricCatalog.all.map((metric) => metric.code)).toEqual([
      'TEST_COVERAGE',
      'CYCLOMATIC_COMPLEXITY',
      'FUNCTION_LENGTH',
      'PARAMETER_COUNT',
      'DUPLICATION_RATE',
    ]);
  });

  it('rejects two metrics with the same code', () => {
    const coverage = metricCatalog.getByCode('TEST_COVERAGE');

    expect(() => new MetricCatalog([coverage, coverage])).toThrow(
      DuplicateMetricError,
    );
  });

  it('rejects an unknown code', () => {
    expect(() => metricCatalog.getByCode('UNKNOWN')).toThrow(
      UnknownMetricError,
    );
  });

  it('protects the catalog from changes to the listed metrics', () => {
    Reflect.deleteProperty(metricCatalog.all, '0');
    expect(metricCatalog.all).toHaveLength(5);
  });

  it.each([
    ['TEST_COVERAGE', 'Couverture de test', '%', 'AT_LEAST'],
    [
      'CYCLOMATIC_COMPLEXITY',
      'Complexité cyclomatique maximale',
      '—',
      'AT_MOST',
    ],
    [
      'FUNCTION_LENGTH',
      'Longueur maximale d’une fonction',
      'lignes',
      'AT_MOST',
    ],
    [
      'PARAMETER_COUNT',
      'Nombre maximal de paramètres d’une fonction',
      '—',
      'AT_MOST',
    ],
    ['DUPLICATION_RATE', 'Taux de duplication', '%', 'AT_MOST'],
  ])('defines %s', (code, label, unit, comparison) => {
    expect(metricCatalog.getByCode(code)).toMatchObject({
      label,
      unit,
      comparison: { code: comparison },
    });
  });

  it('supports a new metric with only a catalog entry', () => {
    const extended = new MetricCatalog([
      ...metricCatalog.all,
      new Metric('FILE_LENGTH', 'Longueur de fichier', 'lignes', new AtMost()),
    ]);
    const metric = extended.getByCode('FILE_LENGTH');
    const limit = new Threshold(100);

    expect(metric.isConform(new Measure(100), limit)).toBe(true);
    expect(metric.isConform(new Measure(101), limit)).toBe(false);
    expect(metricCatalog.all).not.toContain(metric);
  });
});
