import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { CardNotFoundError } from '../../../../src/application/cards/card-not-found-error.js';
import { findOwnedCard } from '../../../../src/application/cards/find-owned-card.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

const ALICE = new OwnerId('alice');

const cards = new InMemoryCardRepository([
  ReviewCard.create({
    id: new CardId('a'),
    ownerId: ALICE,
    module: new ModulePath('src/a.ts'),
    metric: metricCatalog.getByCode('TEST_COVERAGE'),
    threshold: new Threshold(80),
  }),
]);

describe('findOwnedCard', () => {
  it("returns the owner's card", async () => {
    const card = await findOwnedCard(cards, new CardId('a'), ALICE);

    expect(card.id).toEqual(new CardId('a'));
  });

  it.each([
    ['an unknown card', new CardId('missing'), ALICE],
    ["another owner's card", new CardId('a'), new OwnerId('bob')],
  ])('reports %s as not found', async (_, cardId, ownerId) => {
    await expect(findOwnedCard(cards, cardId, ownerId)).rejects.toThrow(
      new CardNotFoundError(cardId),
    );
  });
});
