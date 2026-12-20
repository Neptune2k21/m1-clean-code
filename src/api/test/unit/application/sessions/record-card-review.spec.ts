import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';
import { InMemoryCardRepository } from '../../../../src/adapters/secondary/in-memory-card-repository.js';
import { InMemoryReviewSessionRepository } from '../../../../src/adapters/secondary/in-memory-review-session-repository.js';
import { CardNotFoundError } from '../../../../src/application/cards/card-not-found-error.js';
import { RecordCardReview } from '../../../../src/application/sessions/record-card-review.js';
import { StartReviewSession } from '../../../../src/application/sessions/start-review-session.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CalendarDueCardsPolicy } from '../../../../src/domain/policies/calendar-due-cards-policy.js';
import {
  CardAlreadyReviewedError,
  CardNotProposedError,
} from '../../../../src/domain/sessions/review-session.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { InvalidMeasureError } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { FixedClock } from '../fakes/fixed-clock.js';

const ALICE = new OwnerId('alice');
const TODAY = '2026-01-10';

function complexityCard(id: string, level: Level, ownerId = ALICE) {
  return ReviewCard.restore({
    id: new CardId(id),
    ownerId,
    module: new ModulePath(`src/${id}.ts`),
    metric: metricCatalog.getByCode('CYCLOMATIC_COMPLEXITY'),
    threshold: new Threshold(10),
    level,
    lastReviewDate: null,
  });
}

async function setup(...initialCards: ReviewCard[]) {
  const cards = new InMemoryCardRepository(initialCards);
  const sessions = new InMemoryReviewSessionRepository();
  const currentUser = new DefaultUserProvider(ALICE);
  const startSession = (date?: string) =>
    new StartReviewSession(
      cards,
      sessions,
      new FixedClock(TODAY),
      currentUser,
      new CalendarDueCardsPolicy(),
    ).execute(date ? { date } : undefined);
  const recordReview = new RecordCardReview(cards, sessions, currentUser);
  const review = (id: string, measuredValue: number, waived?: boolean) =>
    recordReview.execute({ cardId: new CardId(id), measuredValue, waived });
  const storedLevel = async (id: string) =>
    (await cards.findById(new CardId(id)))?.level;

  return { sessions, startSession, review, storedLevel };
}

describe('RecordCardReview', () => {
  it('moves a conform card up and saves it with the session date', async () => {
    const { startSession, review, storedLevel } = await setup(
      complexityCard('a', Level.LEVEL_1),
    );
    await startSession();

    const outcome = await review('a', 8);

    expect(outcome).toMatchObject({
      previousLevel: Level.LEVEL_1,
      waived: false,
      evaluation: { measuredValue: 8, conformity: 'CONFORM' },
    });
    expect(outcome.card.level).toBe(Level.LEVEL_2);
    expect(outcome.card.lastReviewDate?.value).toBe(TODAY);
    expect(await storedLevel('a')).toBe(Level.LEVEL_2);
  });

  it.each([
    [12, Level.LEVEL_2, 'MINOR_DEVIATION'],
    [13, Level.LEVEL_1, 'MAJOR_DEVIATION'],
  ])(
    'moves a level 3 card measured at %i down to %o',
    async (measuredValue, expected, conformity) => {
      const { startSession, review, storedLevel } = await setup(
        complexityCard('a', Level.LEVEL_3),
      );
      await startSession('2026-01-01');
      await startSession('2026-01-03');

      const outcome = await review('a', measuredValue);

      expect(outcome.evaluation.conformity).toBe(conformity);
      expect(await storedLevel('a')).toBe(expected);
    },
  );

  it('moves a waived card up but keeps its real deviation', async () => {
    const { startSession, review, storedLevel } = await setup(
      complexityCard('a', Level.LEVEL_1),
    );
    await startSession();

    const outcome = await review('a', 13, true);

    expect(outcome.waived).toBe(true);
    expect(outcome.evaluation).toMatchObject({
      conformity: 'MAJOR_DEVIATION',
      deviationRate: 0.3,
    });
    expect(await storedLevel('a')).toBe(Level.LEVEL_2);
  });

  it('dates the review with the latest session, not with today', async () => {
    const { startSession, review } = await setup(
      complexityCard('a', Level.LEVEL_1),
    );
    await startSession('2026-02-01');

    const outcome = await review('a', 8);

    expect(outcome.card.lastReviewDate?.value).toBe('2026-02-01');
  });

  it('records the review in the session', async () => {
    const { sessions, startSession, review } = await setup(
      complexityCard('a', Level.LEVEL_1),
      complexityCard('b', Level.LEVEL_1),
    );
    await startSession();

    await review('a', 8);

    const session = await sessions.findLatest(ALICE);
    expect(session?.results.map((result) => result.cardId)).toEqual([
      new CardId('a'),
    ]);
    expect(session?.pendingCardIds).toEqual([new CardId('b')]);
  });

  describe('refuses the review and changes nothing', () => {
    it('for a card that was not proposed in the session', async () => {
      const { startSession, review, storedLevel } = await setup(
        complexityCard('a', Level.LEVEL_2),
      );
      await startSession('2026-01-01');

      await expect(review('a', 8)).rejects.toThrow(CardNotProposedError);
      expect(await storedLevel('a')).toBe(Level.LEVEL_2);
    });

    it('when no session has been started', async () => {
      const { review, storedLevel } = await setup(
        complexityCard('a', Level.LEVEL_1),
      );

      await expect(review('a', 8)).rejects.toThrow(CardNotProposedError);
      expect(await storedLevel('a')).toBe(Level.LEVEL_1);
    });

    it('for a card already reviewed in the session', async () => {
      const { startSession, review, storedLevel } = await setup(
        complexityCard('a', Level.LEVEL_1),
      );
      await startSession();
      await review('a', 8);

      await expect(review('a', 13)).rejects.toThrow(CardAlreadyReviewedError);
      expect(await storedLevel('a')).toBe(Level.LEVEL_2);
    });

    it('for an invalid measure', async () => {
      const { startSession, review, storedLevel } = await setup(
        complexityCard('a', Level.LEVEL_1),
      );
      await startSession();

      await expect(review('a', -1)).rejects.toThrow(InvalidMeasureError);
      expect(await storedLevel('a')).toBe(Level.LEVEL_1);
    });

    it.each([
      ['an unknown card', 'missing'],
      ["another owner's card", 'bobs'],
    ])('for %s, reported as not found', async (_, id) => {
      const { startSession, review } = await setup(
        complexityCard('bobs', Level.LEVEL_1, new OwnerId('bob')),
      );
      await startSession();

      await expect(review(id, 8)).rejects.toThrow(CardNotFoundError);
    });
  });
});
