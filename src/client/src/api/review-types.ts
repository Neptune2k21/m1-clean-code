export type MetricCode =
  | 'TEST_COVERAGE'
  | 'CYCLOMATIC_COMPLEXITY'
  | 'FUNCTION_LENGTH'
  | 'PARAMETER_COUNT'
  | 'DUPLICATION_RATE';
export type Comparison = 'AT_LEAST' | 'AT_MOST';
export type Level = `LEVEL_${1 | 2 | 3 | 4 | 5 | 6}` | 'STABILIZED';

export interface Metric {
  code: MetricCode;
  label: string;
  unit: string;
  comparison: Comparison;
}

export interface CardUserData {
  module: string;
  metric: MetricCode;
  threshold: number;
  tags?: string[];
}

export interface Card extends CardUserData {
  id: string;
  level: Level;
  lastReviewDate?: string | null;
}

export interface ReviewSession {
  date: string;
  cards: Card[];
}

export interface MeasureRequest {
  measuredValue: number;
}

export interface ReviewRequest extends MeasureRequest {
  forceConformity?: boolean;
}

export interface Evaluation extends MeasureRequest {
  threshold: number;
  comparison: Comparison;
  deviationRate: number;
  conformity: 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION';
}

export interface ReviewOutcome {
  card: Card;
  evaluation: Evaluation;
  previousLevel: Level;
  waived: boolean;
}
