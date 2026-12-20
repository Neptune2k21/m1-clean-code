import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { CreateCard } from '../../../../src/application/cards/create-card.js';
import { ListCards } from '../../../../src/application/cards/list-cards.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { SequentialIdGenerator } from '../fakes/sequential-id-generator.js';

const ALICE = new OwnerId('alice');
const BOB = new OwnerId('bob');

async function setup() {
  const cards = new InMemoryCardRepository();
  // pas de random dans nos tests
  const ids = new SequentialIdGenerator();
  const createFor = (owner: OwnerId, module: string, tags: string[]) =>
    new CreateCard(
      cards,
      ids,
      new DefaultUserProvider(owner),
      metricCatalog,
    ).execute({ module, metric: 'TEST_COVERAGE', threshold: 80, tags });

  await createFor(ALICE, 'src/order.ts', ['back', 'domain']);
  await createFor(ALICE, 'src/App.tsx', ['front']);
  await createFor(ALICE, 'src/legacy.ts', []);
  await createFor(BOB, 'src/bob.ts', ['back', 'front']);

  const listCards = new ListCards(cards, new DefaultUserProvider(ALICE));
  return (tags?: string[]) =>
    listCards
      .execute(tags === undefined ? undefined : { tags })
      .then((found) => found.map((card) => card.module.value));
}

describe('ListCards', () => {
  it('lists every card of the current user and none of the others', async () => {
    const listModules = await setup();

    expect(await listModules()).toEqual([
      'src/order.ts',
      'src/App.tsx',
      'src/legacy.ts',
    ]);
  });

  it('lists every card when the tag filter is empty', async () => {
    const listModules = await setup();

    expect(await listModules([])).toHaveLength(3);
  });

  it.each([
    [['back'], ['src/order.ts']],
    [
      ['front', 'domain'],
      ['src/order.ts', 'src/App.tsx'],
    ],
    [['  front  '], ['src/App.tsx']],
    [['Back'], []],
    [['unknown'], []],
  ])('keeps the cards having at least one of %j', async (tags, expected) => {
    const listModules = await setup();

    expect(await listModules(tags)).toEqual(expected);
  });

  it.each([[['']], [['   ']]])(
    'ignores the blank tag filter %j instead of failing',
    async (tags) => {
      const listModules = await setup();

      expect(await listModules(tags)).toHaveLength(3);
    },
  );

  it('ignores blank tags next to real ones', async () => {
    const listModules = await setup();

    expect(await listModules(['', 'front'])).toEqual(['src/App.tsx']);
  });
});
