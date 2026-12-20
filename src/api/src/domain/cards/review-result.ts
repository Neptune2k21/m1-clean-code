import type { Evaluation } from '../metrics/evaluation.js';
import type { CardId } from '../value-objects/card-id.js';
import type { Level } from '../value-objects/level.js';

/** Immutable snapshot of one review, produced by the reviewed card. */
export interface ReviewResult {
  readonly cardId: CardId;
  readonly evaluation: Evaluation;
  readonly waived: boolean;
  readonly previousLevel: Level;
  readonly newLevel: Level;
}
