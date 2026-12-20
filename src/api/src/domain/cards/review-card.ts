import type { Conformity, Evaluation } from '../metrics/evaluation.js';
import type { Metric } from '../metrics/metric.js';
import { Level } from '../value-objects/level.js';
import type { ModulePath } from '../value-objects/module-path.js';
import type { Tag } from '../value-objects/tag.js';
import type { Threshold } from '../value-objects/threshold.js';

interface NewReviewCard {
  readonly id: string;
  readonly ownerId: string;
  readonly module: ModulePath;
  readonly metric: Metric;
  readonly threshold: Threshold;
  readonly tags?: readonly Tag[];
}

export interface ReviewDecision {
  readonly evaluation: Evaluation;
  readonly sessionDate: string;
  readonly waived: boolean;
}

const transitions: Record<Conformity, (level: Level) => Level> = {
  CONFORM: (level) => level.next(),
  MINOR_DEVIATION: (level) => level.stepBack(),
  MAJOR_DEVIATION: (level) => level.reset(),
};

/**
 * Aggregate root for a review card. Only an accepted review changes its
 * level and date. Level enforces the transitions, including terminal states.
 */
export class ReviewCard {
  #level = Level.LEVEL_1;
  #lastReviewDate: string | null = null;

  private constructor(
    readonly id: string,
    readonly ownerId: string,
    readonly module: ModulePath,
    readonly metric: Metric,
    readonly threshold: Threshold,
    readonly tags: readonly Tag[],
  ) {
    Object.freeze(this);
  }

  static create({
    id,
    ownerId,
    module,
    metric,
    threshold,
    tags = [],
  }: NewReviewCard): ReviewCard {
    return new ReviewCard(
      id,
      ownerId,
      module,
      metric,
      threshold,
      Object.freeze([...tags]),
    );
  }

  get level(): Level {
    return this.#level;
  }

  get lastReviewDate(): string | null {
    return this.#lastReviewDate;
  }

  applyReview(result: ReviewDecision): void {
    const decision = result.waived ? 'CONFORM' : result.evaluation.conformity;
    const nextLevel = transitions[decision](this.#level);

    this.#level = nextLevel;
    this.#lastReviewDate = result.sessionDate;
  }
}
