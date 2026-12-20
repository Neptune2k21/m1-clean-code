import { AtMost } from '../metrics/comparison.js';
import { Metric } from '../metrics/metric.js';
import { Level } from '../value-objects/level.js';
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
