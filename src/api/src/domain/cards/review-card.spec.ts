import { AtMost } from '../metrics/comparison.js';
import { evaluate } from '../metrics/evaluation.js';
import { Measure } from '../value-objects/measure.js';
import { Metric } from '../metrics/metric.js';
import { InvalidLevelTransitionError, Level } from '../value-objects/level.js';
import { ModulePath } from '../value-objects/module-path.js';
import { Tag } from '../value-objects/tag.js';
import { Threshold } from '../value-objects/threshold.js';
import { ReviewCard } from './review-card.js';

const properties = {
  id: 'card-1',
  ownerId: 'owner-1',
  module: new ModulePath('src/order.ts'),
  metric: new Metric('CYCLOMATIC_COMPLEXITY', 'Complexity', '—', new AtMost()),
  threshold: new Threshold(10),
};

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

    expect(Reflect.set(card, 'id', 'other')).toBe(false);
    expect(Reflect.set(card, 'level', Level.LEVEL_6)).toBe(false);
    expect(Reflect.set(card, 'lastReviewDate', '2026-01-15')).toBe(false);
  });
});

function decision(card: ReviewCard, value: number, sessionDate = '2026-01-15') {
  return {
    sessionDate,
    evaluation: evaluate(card.metric, card.threshold, new Measure(value)),
    waived: false,
  };
}

function afterConformingReviews(count: number) {
  const card = ReviewCard.create(properties);
  for (let day = 1; day <= count; day++) {
    card.applyReview(decision(card, 10, `2026-01-0${day}`));
  }
  return card;
}

describe('ReviewCard.applyReview', () => {
  it('advances on each conforming review and records the session date', () => {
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
      const sessionDate = `2026-01-0${index + 1}`;
      card.applyReview(decision(card, 10, sessionDate));
      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(sessionDate);
    });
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
      card.applyReview(decision(card, 12));

      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe('2026-01-15');
    },
  );

  it.each([0, 1, 4, 5])(
    'resets for a major deviation after %i advances',
    (count) => {
      const card = afterConformingReviews(count);
      card.applyReview(decision(card, 13));

      expect(card.level).toBe(Level.LEVEL_1);
      expect(card.lastReviewDate).toBe('2026-01-15');
    },
  );

  it.each([
    [2, 12, Level.LEVEL_4],
    [2, 13, Level.LEVEL_4],
    [5, 13, Level.STABILIZED],
  ] as const)(
    'advances after %i reviews when %i is waived',
    (count, value, target) => {
      const card = afterConformingReviews(count);
      const result = { ...decision(card, value), waived: true };
      const original = { ...result.evaluation };

      card.applyReview(result);

      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(result.sessionDate);
      expect(result.evaluation).toEqual(original);
    },
  );

  it('keeps a waiver local to the reviewed session', () => {
    const tags = [new Tag('Backend')];
    const card = ReviewCard.create({ ...properties, tags });
    const preview = decision(card, 13);

    expect(preview.evaluation.conformity).toBe('MAJOR_DEVIATION');
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBeNull();

    card.applyReview({ ...preview, waived: true });
    expect(card.level).toBe(Level.LEVEL_2);
    expect(preview.evaluation.deviationRate).toBeCloseTo(0.3);

    card.applyReview(decision(card, 12, '2026-01-17'));
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBe('2026-01-17');
    expect(card).toMatchObject({ ...properties, tags });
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
      const result = { ...decision(card, value), waived };

      expect(() => card.applyReview(result)).toThrow(
        InvalidLevelTransitionError,
      );
      expect(card.level).toBe(Level.STABILIZED);
      expect(card.lastReviewDate).toBe(previousDate);
    },
  );
});
