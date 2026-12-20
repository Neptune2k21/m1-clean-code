import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

const ALICE = new OwnerId('alice');
const BOB = new OwnerId('bob');

function newCard(id: string, ownerId = ALICE) {
  return ReviewCard.create({
    id: new CardId(id),
    ownerId,
    module: new ModulePath(`src/${id}.ts`),
    metric: metricCatalog.getByCode('CYCLOMATIC_COMPLEXITY'),
    threshold: new Threshold(10),
  });
}

function reviewConform(card: ReviewCard) {
  card.review({
    measure: new Measure(5),
    waived: false,
    reviewDate: new ReviewDate('2026-01-02'),
  });
}

describe('InMemoryCardRepository', () => {
  it('finds a saved card by id', async () => {
    const cards = new InMemoryCardRepository();
    await cards.save(newCard('a'));

    expect(await cards.findById(new CardId('a'))).toMatchObject({
      id: new CardId('a'),
      level: Level.LEVEL_1,
    });
  });

  it('finds nothing for an unknown id', async () => {
    const cards = new InMemoryCardRepository();

    expect(await cards.findById(new CardId('missing'))).toBeNull();
  });

  it('lists the cards of one owner only, in saving order', async () => {
    const cards = new InMemoryCardRepository([newCard('a'), newCard('b', BOB)]);
    await cards.save(newCard('c'));

    const found = await cards.findByOwner(ALICE);

    expect(found.map((card) => card.id.value)).toEqual(['a', 'c']);
  });

  it('replaces the stored card on a new save', async () => {
    const cards = new InMemoryCardRepository();
    const card = newCard('a');
    await cards.save(card);

    reviewConform(card);
    await cards.save(card);

    expect((await cards.findById(card.id))?.level).toBe(Level.LEVEL_2);
    expect(await cards.findByOwner(ALICE)).toHaveLength(1);
  });

  describe('never shares a reference with the storage', () => {
    it('ignores changes made to a card after saving it', async () => {
      const cards = new InMemoryCardRepository();
      const card = newCard('a');
      await cards.save(card);

      reviewConform(card);

      expect((await cards.findById(card.id))?.level).toBe(Level.LEVEL_1);
    });

    it('ignores changes made to an initial card', async () => {
      const card = newCard('a');
      const cards = new InMemoryCardRepository([card]);

      reviewConform(card);

      expect((await cards.findById(card.id))?.level).toBe(Level.LEVEL_1);
    });

    it('ignores changes made to a card it returned', async () => {
      const cards = new InMemoryCardRepository([newCard('a')]);
      const [listed] = await cards.findByOwner(ALICE);
      const found = await cards.findById(new CardId('a'));

      reviewConform(listed);
      reviewConform(found!);

      expect((await cards.findById(new CardId('a')))?.level).toBe(
        Level.LEVEL_1,
      );
    });
  });
});
