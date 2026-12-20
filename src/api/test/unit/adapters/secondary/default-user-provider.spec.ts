import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { seedCards } from '../../../../src/adapters/secondary/seed-cards.js';
import { ListCards } from '../../../../src/application/cards/list-cards.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';

describe('DefaultUserProvider', () => {
  it('keeps the configured identity independent of other instances', () => {
    const first = new DefaultUserProvider(new OwnerId('first'));
    const second = new DefaultUserProvider(new OwnerId('second'));

    expect(first.currentOwnerId().value).toBe('first');
    expect(second.currentOwnerId().value).toBe('second');
    expect(first.currentOwnerId().value).toBe('first');
  });

  it('makes seeded cards visible only to the configured owner', async () => {
    const owner = new DefaultUserProvider(new OwnerId('demo'));
    const other = new DefaultUserProvider(new OwnerId('other'));
    const initial = seedCards(owner.currentOwnerId(), metricCatalog);
    const cards = new InMemoryCardRepository(initial);

    expect(initial.length).toBeGreaterThan(0);
    expect(await new ListCards(cards, owner).execute()).toHaveLength(
      initial.length,
    );
    expect(await new ListCards(cards, other).execute()).toEqual([]);
  });
});
