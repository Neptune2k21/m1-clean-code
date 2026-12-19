import { AtLeast, AtMost } from './comparison.js';
import { Metric } from './metric.js';

const atMost = new AtMost();

export const metricCatalog: readonly Metric[] = [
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
];
