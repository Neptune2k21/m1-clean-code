import { seedCards } from '../../../../src/adapters/secondary/seed-cards.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('seedCards', () => {
  const owner = new OwnerId('default-user');
  const cards = seedCards(owner, metricCatalog);

  it('gives every card to the owner, with a distinct UUID', () => {
    const ids = cards.map((card) => card.id.value);

    expect(cards.every((card) => card.ownerId === owner)).toBe(true);
    expect(ids.every((id) => UUID.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(cards.length);
  });

  it('uses every metric of the catalog', () => {
    const codes = new Set(cards.map((card) => card.metric.code));

    expect([...codes].sort()).toEqual(
      metricCatalog.all.map((metric) => metric.code).sort(),
    );
  });

  it('starts cards at different levels, reviewed or not', () => {
    const levels = new Set(cards.map((card) => card.level));

    expect(levels.size).toBeGreaterThan(1);
    expect(levels).not.toContain(Level.STABILIZED);
    expect(cards.some((card) => card.lastReviewDate === null)).toBe(true);
    expect(cards.some((card) => card.lastReviewDate !== null)).toBe(true);
  });
});
