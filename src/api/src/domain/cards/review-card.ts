import {
  evaluate as evaluateMeasure,
  type Conformity,
  type Evaluation,
} from '../metrics/evaluation.js';
import type { Metric } from '../metrics/metric.js';
import type { CardId } from '../value-objects/card-id.js';
import { Level } from '../value-objects/level.js';
import type { Measure } from '../value-objects/measure.js';
import type { ModulePath } from '../value-objects/module-path.js';
import type { OwnerId } from '../value-objects/owner-id.js';
import type { ReviewDate } from '../value-objects/review-date.js';
import type { Tag } from '../value-objects/tag.js';
import type { Threshold } from '../value-objects/threshold.js';
import type { ReviewResult } from './review-result.js';

interface NewReviewCard {
  readonly id: CardId;
  readonly ownerId: OwnerId;
  readonly module: ModulePath;
  readonly metric: Metric;
  readonly threshold: Threshold;
  readonly tags?: readonly Tag[];
}

/** A card as it was stored, used to rebuild it with its review state. */
export interface StoredReviewCard extends NewReviewCard {
  readonly level: Level;
  readonly lastReviewDate: ReviewDate | null;
}

export interface CardReview {
  readonly measure: Measure;
  readonly waived: boolean;
  readonly reviewDate: ReviewDate;
}

function withoutDuplicates(tags: readonly Tag[]): readonly Tag[] {
  const unique = tags.filter(
    (tag, index) => tags.findIndex((other) => other.equals(tag)) === index,
  );
  return Object.freeze(unique);
}

const transitions: Record<Conformity, (level: Level) => Level> = {
  CONFORM: (level) => level.next(),
  MINOR_DEVIATION: (level) => level.stepBack(),
  MAJOR_DEVIATION: (level) => level.reset(),
};

/**
 * Aggregate root for a review card. Only a review changes its level and date.
 * Level enforces the transitions, including terminal states.
 */
export class ReviewCard {
  #level = Level.LEVEL_1;
  #lastReviewDate: ReviewDate | null = null;

  private constructor(
    readonly id: CardId,
    readonly ownerId: OwnerId,
    readonly module: ModulePath,
    readonly metric: Metric,
    readonly threshold: Threshold,
    readonly tags: readonly Tag[],
  ) {
    Object.freeze(this);
  }

  static create(newCard: NewReviewCard): ReviewCard {
    return ReviewCard.restore({
      ...newCard,
      level: Level.LEVEL_1,
      lastReviewDate: null,
    });
  }

  static restore({
    id,
    ownerId,
    module,
    metric,
    threshold,
    tags = [],
    level,
    lastReviewDate,
  }: StoredReviewCard): ReviewCard {
    const card = new ReviewCard(
      id,
      ownerId,
      module,
      metric,
      threshold,
      withoutDuplicates(tags),
    );
    card.#level = level;
    card.#lastReviewDate = lastReviewDate;
    return card;
  }

  get level(): Level {
    return this.#level;
  }

  get lastReviewDate(): ReviewDate | null {
    return this.#lastReviewDate;
  }

  hasAnyTag(tags: readonly Tag[]): boolean {
    return this.tags.some((own) => tags.some((tag) => tag.equals(own)));
  }

  /** Compares a measure with the threshold without changing the card. */
  evaluate(measure: Measure): Evaluation {
    return evaluateMeasure(this.metric, this.threshold, measure);
  }

  review({ measure, waived, reviewDate }: CardReview): ReviewResult {
    const evaluation = this.evaluate(measure);
    const previousLevel = this.#level;
    const decision = waived ? 'CONFORM' : evaluation.conformity;

    this.#level = transitions[decision](previousLevel);
    this.#lastReviewDate = reviewDate;

    return Object.freeze({
      cardId: this.id,
      evaluation,
      waived,
      previousLevel,
      newLevel: this.#level,
    });
  }
}
