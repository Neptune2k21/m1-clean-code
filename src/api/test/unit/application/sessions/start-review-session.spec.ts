import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { StartReviewSession } from '../../../../src/application/sessions/start-review-session.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CalendarDueCardsPolicy } from '../../../../src/domain/policies/calendar-due-cards-policy.js';
import { SessionAlreadyStartedError } from '../../../../src/domain/sessions/review-session.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import {
  InvalidReviewDateError,
  ReviewDate,
} from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { FixedClock } from '../fakes/fixed-clock.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { InMemoryReviewSessionRepository } from '../../../../src/adapters/secondary/in-memory-review-session-repository.js';

const ALICE = new OwnerId('alice');
const BOB = new OwnerId('bob');
const TODAY = '2026-01-10';

function cardAt(id: string, level: Level, ownerId = ALICE) {
  return ReviewCard.restore({
    id: new CardId(id),
    ownerId,
    module: new ModulePath(`src/${id}.ts`),
    metric: metricCatalog.getByCode('TEST_COVERAGE'),
    threshold: new Threshold(80),
    level,
    lastReviewDate: null,
  });
}

async function setup(cards: ReviewCard[] = []) {
  const cardRepository = new InMemoryCardRepository();
  for (const card of cards) {
    await cardRepository.save(card);
  }
  const sessions = new InMemoryReviewSessionRepository();
  const startSession = new StartReviewSession(
    cardRepository,
    sessions,
    new FixedClock(TODAY),
    new DefaultUserProvider(ALICE),
    new CalendarDueCardsPolicy(),
  );
  const proposedIdsOn = async (date?: string) => {
    const started = await startSession.execute(date ? { date } : undefined);
    return started.cards.map((card) => card.id.value);
  };
  return { sessions, startSession, proposedIdsOn };
}

describe('StartReviewSession', () => {
  it('starts today when no date is given', async () => {
    const { startSession } = await setup();

    const started = await startSession.execute();

    expect(started.date.value).toBe(TODAY);
  });

  it('starts on the given date', async () => {
    const { startSession } = await setup();

    const started = await startSession.execute({ date: '2026-02-01' });

    expect(started.date.value).toBe('2026-02-01');
  });

  it('proposes the due cards of the current user only', async () => {
    const { startSession } = await setup([
      cardAt('mine', Level.LEVEL_1),
      cardAt('bobs', Level.LEVEL_1, BOB),
      cardAt('done', Level.STABILIZED),
    ]);

    const started = await startSession.execute();

    expect(started.cards).toHaveLength(1);
    expect(started.cards[0]).toMatchObject({
      id: new CardId('mine'),
      level: Level.LEVEL_1,
    });
  });

  it('saves the session as the current one', async () => {
    const { sessions, startSession } = await setup([
      cardAt('a', Level.LEVEL_1),
    ]);

    await startSession.execute();

    const current = await sessions.findLatest(ALICE);
    expect(current?.date.value).toBe(TODAY);
    expect(current?.pendingCardIds).toEqual([new CardId('a')]);
  });

  it('refuses a second session on the same date', async () => {
    const { sessions, startSession } = await setup([
      cardAt('a', Level.LEVEL_1),
    ]);
    await startSession.execute({ date: TODAY });

    await expect(startSession.execute()).rejects.toThrow(
      SessionAlreadyStartedError,
    );
    expect((await sessions.findFirst(ALICE))?.date.value).toBe(TODAY);
  });

  it('allows a session on an earlier date without one', async () => {
    const { startSession } = await setup();
    await startSession.execute({ date: '2026-01-05' });

    await expect(
      startSession.execute({ date: '2026-01-03' }),
    ).resolves.toMatchObject({ date: new ReviewDate('2026-01-03') });
  });

  it('rejects a date that is not a calendar date', async () => {
    const { startSession } = await setup();

    await expect(startSession.execute({ date: '2026-02-30' })).rejects.toThrow(
      InvalidReviewDateError,
    );
  });

  it('counts calendar days from the first session', async () => {
    const { proposedIdsOn } = await setup([
      cardAt('level-2', Level.LEVEL_2),
      cardAt('level-3', Level.LEVEL_3),
    ]);

    expect(await proposedIdsOn('2026-01-01')).toEqual([]);
    expect(await proposedIdsOn('2026-01-03')).toEqual(['level-3']);
  });

  it('proposes again the cards left unreviewed in the previous session', async () => {
    const { proposedIdsOn } = await setup([
      cardAt('level-2', Level.LEVEL_2),
      cardAt('level-3', Level.LEVEL_3),
    ]);
    await proposedIdsOn('2026-01-01');
    await proposedIdsOn('2026-01-03');

    expect(await proposedIdsOn('2026-01-04')).toEqual(['level-2', 'level-3']);
  });
});
