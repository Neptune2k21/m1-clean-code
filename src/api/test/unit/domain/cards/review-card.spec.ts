import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { AtMost } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import {
  InvalidLevelTransitionError,
  Level,
} from '../../../../src/domain/value-objects/level.js';
import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Tag } from '../../../../src/domain/value-objects/tag.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

const properties = {
  id: new CardId('card-1'),
  ownerId: new OwnerId('owner-1'),
  module: new ModulePath('src/order.ts'),
  metric: new Metric('CYCLOMATIC_COMPLEXITY', 'Complexity', '—', new AtMost()),
  threshold: new Threshold(10),
};

const REVIEW_DATE = new ReviewDate('2026-01-15');

function review(
  card: ReviewCard,
  value: number,
  { waived = false, reviewDate = REVIEW_DATE } = {},
) {
  return card.review({ measure: new Measure(value), waived, reviewDate });
}

function afterConformingReviews(count: number) {
  const card = ReviewCard.create(properties);
  for (let day = 1; day <= count; day++) {
    review(card, 10, { reviewDate: new ReviewDate(`2026-01-0${day}`) });
  }
  return card;
}

describe('ReviewCard.create', () => {
  it('creates an unreviewed level 1 card without requiring tags', () => {
    const card = ReviewCard.create(properties);

    expect(card).toMatchObject(properties);
    expect(card.tags).toEqual([]);
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBeNull();
  });

  it('protects the card from changes to the supplied tags', () => {
    const tag = new Tag('Backend');
    const tags = [tag];
    const card = ReviewCard.create({ ...properties, tags });
    tags.pop();

    expect(card.tags).toEqual([tag]);
    expect(Object.isFrozen(card.tags)).toBe(true);
  });

  it('prevents external changes to identity and review state', () => {
    const card = ReviewCard.create(properties);

    expect(Reflect.set(card, 'id', new CardId('other'))).toBe(false);
    expect(Reflect.set(card, 'level', Level.LEVEL_6)).toBe(false);
    expect(Reflect.set(card, 'lastReviewDate', REVIEW_DATE)).toBe(false);
  });
});

describe('ReviewCard tags', () => {
  const tags = (...values: string[]) => values.map((value) => new Tag(value));

  it('keeps each tag once, in the order first given', () => {
    const card = ReviewCard.create({
      ...properties,
      tags: tags('back', 'domain', ' back ', 'Back'),
    });

    expect(card.tags).toEqual(tags('back', 'domain', 'Back'));
  });

  it.each([
    [['domain'], true],
    [['front', 'back'], true],
    [['Back'], false],
    [['front'], false],
    [[], false],
  ])('matches the filter %j: %s', (filter, expected) => {
    const card = ReviewCard.create({
      ...properties,
      tags: tags('back', 'domain'),
    });

    expect(card.hasAnyTag(tags(...filter))).toBe(expected);
  });

  it('never matches a filter when it has no tags', () => {
    const card = ReviewCard.create(properties);

    expect(card.hasAnyTag(tags('back'))).toBe(false);
  });
});

describe('ReviewCard.restore', () => {
  it('rebuilds a stored card with its review state', () => {
    const tags = [new Tag('Backend')];
    const card = ReviewCard.restore({
      ...properties,
      tags,
      level: Level.LEVEL_4,
      lastReviewDate: REVIEW_DATE,
    });

    expect(card).toMatchObject({ ...properties, tags });
    expect(card.level).toBe(Level.LEVEL_4);
    expect(card.lastReviewDate).toBe(REVIEW_DATE);
  });

  it('gives an independent copy of an existing card', () => {
    const original = afterConformingReviews(2);
    const copy = ReviewCard.restore(original);

    review(copy, 13);

    expect(copy.level).toBe(Level.LEVEL_1);
    expect(original.level).toBe(Level.LEVEL_3);
    expect(original.lastReviewDate?.value).toBe('2026-01-02');
  });

  it('continues the review cycle from the restored level', () => {
    const card = ReviewCard.restore({
      ...properties,
      level: Level.LEVEL_6,
      lastReviewDate: REVIEW_DATE,
    });

    review(card, 10);

    expect(card.level).toBe(Level.STABILIZED);
  });
});

describe('ReviewCard.evaluate', () => {
  it('compares a measure with the card threshold without changing the card', () => {
    const card = ReviewCard.create(properties);

    expect(card.evaluate(new Measure(13))).toEqual({
      measuredValue: 13,
      threshold: 10,
      comparison: 'AT_MOST',
      deviationRate: 0.3,
      conformity: 'MAJOR_DEVIATION',
    });
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBeNull();
  });
});

describe('ReviewCard.review', () => {
  it('advances on each conforming review and records the review date', () => {
    const card = ReviewCard.create(properties);
    const targets = [
      Level.LEVEL_2,
      Level.LEVEL_3,
      Level.LEVEL_4,
      Level.LEVEL_5,
      Level.LEVEL_6,
      Level.STABILIZED,
    ];

    targets.forEach((target, index) => {
      const reviewDate = new ReviewDate(`2026-01-0${index + 1}`);
      review(card, 10, { reviewDate });
      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(reviewDate);
    });
  });

  it('returns an immutable snapshot of the review', () => {
    const card = afterConformingReviews(1);
    const result = review(card, 12);

    expect(result).toEqual({
      cardId: properties.id,
      evaluation: {
        measuredValue: 12,
        threshold: 10,
        comparison: 'AT_MOST',
        deviationRate: 0.2,
        conformity: 'MINOR_DEVIATION',
      },
      waived: false,
      previousLevel: Level.LEVEL_2,
      newLevel: Level.LEVEL_1,
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.evaluation)).toBe(true);
  });

  it.each([
    [0, Level.LEVEL_1],
    [1, Level.LEVEL_1],
    [2, Level.LEVEL_2],
    [5, Level.LEVEL_5],
  ] as const)(
    'steps back for a minor deviation after %i advances',
    (count, target) => {
      const card = afterConformingReviews(count);
      review(card, 12);

      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(REVIEW_DATE);
    },
  );

  it.each([0, 1, 4, 5])(
    'resets for a major deviation after %i advances',
    (count) => {
      const card = afterConformingReviews(count);
      review(card, 13);

      expect(card.level).toBe(Level.LEVEL_1);
      expect(card.lastReviewDate).toBe(REVIEW_DATE);
    },
  );

  it.each([
    [2, 12, Level.LEVEL_4, 'MINOR_DEVIATION'],
    [2, 13, Level.LEVEL_4, 'MAJOR_DEVIATION'],
    [5, 13, Level.STABILIZED, 'MAJOR_DEVIATION'],
  ] as const)(
    'advances after %i reviews when %i is waived',
    (count, value, target, conformity) => {
      const card = afterConformingReviews(count);
      const result = review(card, value, { waived: true });

      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(REVIEW_DATE);
      expect(result).toMatchObject({
        waived: true,
        newLevel: target,
        evaluation: { conformity },
      });
    },
  );

  it('keeps a waiver local to the review it was granted for', () => {
    const card = ReviewCard.create(properties);

    review(card, 13, { waived: true });
    expect(card.level).toBe(Level.LEVEL_2);

    const nextDate = new ReviewDate('2026-01-17');
    review(card, 12, { reviewDate: nextDate });
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBe(nextDate);
  });

  it.each([
    [10, false],
    [12, false],
    [13, false],
    [10, true],
    [12, true],
    [13, true],
  ] as const)(
    'rejects measure %i on a stabilized card (waived: %s)',
    (value, waived) => {
      const card = afterConformingReviews(6);
      const previousDate = card.lastReviewDate;

      expect(() => review(card, value, { waived })).toThrow(
        InvalidLevelTransitionError,
      );
      expect(card.level).toBe(Level.STABILIZED);
      expect(card.lastReviewDate).toBe(previousDate);
    },
  );
});
