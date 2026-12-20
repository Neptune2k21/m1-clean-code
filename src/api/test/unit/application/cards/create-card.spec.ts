import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { CreateCard } from '../../../../src/application/cards/create-card.js';
import {
  metricCatalog,
  UnknownMetricError,
} from '../../../../src/domain/metrics/metric-catalog.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { InvalidModulePathError } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { InvalidTagError } from '../../../../src/domain/value-objects/tag.js';
import { InvalidThresholdError } from '../../../../src/domain/value-objects/threshold.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { SequentialIdGenerator } from '../fakes/sequential-id-generator.js';

const ALICE = new OwnerId('alice');

function setup() {
  const cards = new InMemoryCardRepository();
  const createCard = new CreateCard(
    cards,
    // pas de random dans les tests
    new SequentialIdGenerator(),
    new DefaultUserProvider(ALICE),
    metricCatalog,
  );
  return { cards, createCard };
}

describe('CreateCard', () => {
  it('creates an unreviewed level 1 card for the current user', async () => {
    const { createCard } = setup();

    const card = await createCard.execute({
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
    });

    expect(card.id).toEqual(new CardId('card-1'));
    expect(card.ownerId).toBe(ALICE);
    expect(card.module.value).toBe('src/order/OrderService.ts');
    expect(card.metric).toBe(metricCatalog.getByCode('CYCLOMATIC_COMPLEXITY'));
    expect(card.threshold.value).toBe(10);
    expect(card.tags).toEqual([]);
    expect(card.level).toBe(Level.LEVEL_1);
    expect(card.lastReviewDate).toBeNull();
  });

  it('saves the card in the repository', async () => {
    const { cards, createCard } = setup();

    const card = await createCard.execute({
      module: 'src/order/OrderService.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
    });

    const stored = await cards.findById(card.id);
    expect(stored).toMatchObject({ id: card.id, level: Level.LEVEL_1 });
  });

  it('gives each new card its own id', async () => {
    const { createCard } = setup();
    const command = {
      module: 'src/a.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
    };

    const first = await createCard.execute(command);
    const second = await createCard.execute(command);

    expect(first.id.equals(second.id)).toBe(false);
  });

  it('keeps each tag once, trimmed', async () => {
    const { createCard } = setup();

    const card = await createCard.execute({
      module: 'src/a.ts',
      metric: 'DUPLICATION_RATE',
      threshold: 5,
      tags: [' back ', 'domain', 'back', 'Back'],
    });

    expect(card.tags.map((tag) => tag.value)).toEqual([
      'back',
      'domain',
      'Back',
    ]);
  });

  it.each([
    ['a blank module', { module: '  ' }, InvalidModulePathError],
    ['an unknown metric', { metric: 'FILE_LENGTH' }, UnknownMetricError],
    ['a zero threshold', { threshold: 0 }, InvalidThresholdError],
    ['a negative threshold', { threshold: -3 }, InvalidThresholdError],
    ['a blank tag', { tags: ['back', ''] }, InvalidTagError],
  ])('rejects %s without saving anything', async (_, invalid, error) => {
    const { cards, createCard } = setup();

    await expect(
      createCard.execute({
        module: 'src/a.ts',
        metric: 'TEST_COVERAGE',
        threshold: 80,
        ...invalid,
      }),
    ).rejects.toThrow(error);
    expect(await cards.findByOwner(ALICE)).toEqual([]);
  });
});
