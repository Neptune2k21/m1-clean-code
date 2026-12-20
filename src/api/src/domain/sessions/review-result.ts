import type { Evaluation } from '../metrics/evaluation.js';
import type { Level } from '../value-objects/level.js';

export interface ReviewResult {
  readonly cardId: string;
  readonly evaluation: Evaluation;
  readonly waived: boolean;
  readonly previousLevel: Level;
  readonly newLevel: Level;
}
