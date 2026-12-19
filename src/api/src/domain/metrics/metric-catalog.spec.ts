import { Measure } from '../value-objects/measure.js';
import { Threshold } from '../value-objects/threshold.js';
import { AtMost } from './comparison.js';
import { Metric } from './metric.js';
import { metricCatalog } from './metric-catalog.js';

describe('Metric catalog', () => {
  it('uses unique codes', () => {
    const codes = metricCatalog.map((metric) => metric.code);
    expect(new Set(codes).size).toBe(codes.length);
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
    const metric = metricCatalog.find((entry) => entry.code === code);
    expect(metric).toMatchObject({
      label,
      unit,
      comparison: { code: comparison },
    });
  });

  it('supports a new metric with only a catalog entry', () => {
    const extended = [
      ...metricCatalog,
      new Metric('FILE_LENGTH', 'Longueur de fichier', 'lignes', new AtMost()),
    ];
    const metric = extended.find((entry) => entry.code === 'FILE_LENGTH');
    const limit = new Threshold(100);

    expect(metric?.isConform(new Measure(100), limit)).toBe(true);
    expect(metric?.isConform(new Measure(101), limit)).toBe(false);
    expect(metricCatalog).not.toContain(metric);
  });
});
