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

  static create({ id, ownerId, module, metric, threshold, tags = [] }: NewReviewCard): ReviewCard {
    return new ReviewCard(id, ownerId, module, metric, threshold, Object.freeze([...tags]));
  }

  get level(): Level {
    return this.#level;
  }

  get lastReviewDate(): string | null {
    return this.#lastReviewDate;
  }
}
