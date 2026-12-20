import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { AtMost } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';
import { CalendarDueCardsPolicy } from '../../../../src/domain/policies/calendar-due-cards-policy.js';
import {
  CardAlreadyReviewedError,
  CardNotProposedError,
  ReviewSession,
  SessionAlreadyStartedError,
} from '../../../../src/domain/sessions/review-session.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

const ALICE = new OwnerId('alice');
const BOB = new OwnerId('bob');
const policy = new CalendarDueCardsPolicy();

function context(dayNumber: number) {
  return {
    dayNumber,
    sessionDate: new ReviewDate(`2026-01-0${dayNumber}`),
  };
}

function start(
  dayNumber: number,
  cards: ReviewCard[],
  previous?: ReviewSession,
) {
  return ReviewSession.start({
    ownerId: ALICE,
    context: context(dayNumber),
    cards,
    policy,
    previous,
  });
}

function makeCard(id: string, advances = 0, ownerId = ALICE) {
  const card = ReviewCard.create({
    id: new CardId(id),
    ownerId,
    module: new ModulePath('src/order.ts'),
    metric: new Metric(
      'CYCLOMATIC_COMPLEXITY',
      'Complexity',
      '—',
      new AtMost(),
    ),
    threshold: new Threshold(10),
  });
  for (let i = 1; i <= advances; i++) {
    card.review({
      measure: new Measure(10),
      waived: false,
      reviewDate: new ReviewDate(`2025-12-0${i}`),
    });
  }
  return card;
}

/** The orchestration expected from the application layer. */
function reviewInSession(
  session: ReviewSession,
  card: ReviewCard,
  value: number,
  waived = false,
) {
  session.ensureCanReview(card);
  const result = card.review({
    measure: new Measure(value),
    waived,
    reviewDate: session.date,
  });
  session.record(result);
  return result;
}

function ids(values: readonly CardId[]) {
  return values.map((id) => id.value);
}

describe('ReviewSession.start', () => {
  it('can open an empty session for an owner on a given date', () => {
    const session = start(2, []);
    expect(session.ownerId).toBe(ALICE);
    expect(session.date.value).toBe('2026-01-02');
    expect(session.proposedCardIds).toEqual([]);
    expect(session.pendingCardIds).toEqual([]);
    expect(session.results).toEqual([]);
  });

  it('only proposes due cards owned by the user, once per id', () => {
    const session = start(3, [
      makeCard('daily'),
      makeCard('daily'),
      makeCard('early', 1),
      makeCard('due', 2),
      makeCard('other', 0, BOB),
      makeCard('done', 6),
    ]);
    expect(ids(session.proposedCardIds)).toEqual(['daily', 'due']);
    expect(ids(session.pendingCardIds)).toEqual(['daily', 'due']);
  });

  it('isolates session state from changes to input and returned collections', () => {
    const card = makeCard('a');
    const cards = [card];
    const session = start(1, cards);
    cards.pop();
    Reflect.deleteProperty(session.proposedCardIds, '0');
    Reflect.deleteProperty(session.pendingCardIds, '0');
    expect(ids(session.proposedCardIds)).toEqual(['a']);
    expect(ids(session.pendingCardIds)).toEqual(['a']);

    const result = reviewInSession(session, card, 10);
    Reflect.deleteProperty(session.results, '0');
    expect(session.results).toEqual([result]);
  });

  it('uses the supplied policy and never schedules a stabilized card', () => {
    const session = ReviewSession.start({
      ownerId: ALICE,
      context: context(1),
      cards: [makeCard('early', 1), makeCard('done', 6)],
      policy: { isDue: () => true },
    });
    expect(ids(session.proposedCardIds)).toEqual(['early']);
  });
});

describe('One session per day', () => {
  it('rejects a second session for the same owner on the same date', () => {
    const today = start(2, [makeCard('a')]);

    expect(() => start(2, [makeCard('a')], today)).toThrow(
      SessionAlreadyStartedError,
    );
  });

  it('allows a session on the same date for another owner', () => {
    const bobsSession = ReviewSession.start({
      ownerId: BOB,
      context: context(2),
      cards: [],
      policy,
    });

    expect(() => start(2, [makeCard('a')], bobsSession)).not.toThrow();
  });
});

describe('Reviewing a card in a session', () => {
  it.each([
    [10, false, Level.LEVEL_3, 'CONFORM', 0],
    [12, false, Level.LEVEL_1, 'MINOR_DEVIATION', 0.2],
    [13, false, Level.LEVEL_1, 'MAJOR_DEVIATION', 0.3],
    [13, true, Level.LEVEL_3, 'MAJOR_DEVIATION', 0.3],
  ] as const)(
    'records measure %i with waiver %s',
    (value, waived, target, conformity, rate) => {
      const card = makeCard('a', 1);
      const session = start(2, [card, makeCard('b')]);
      const result = reviewInSession(session, card, value, waived);

      expect(result).toMatchObject({
        cardId: card.id,
        previousLevel: Level.LEVEL_2,
        newLevel: target,
        waived,
        evaluation: { measuredValue: value, conformity, deviationRate: rate },
      });
      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(session.date);
      expect(session.results).toEqual([result]);
      expect(ids(session.pendingCardIds)).toEqual(['b']);
      expect(ids(session.proposedCardIds)).toEqual(['a', 'b']);
    },
  );

  it.each([makeCard('missing'), makeCard('a', 0, BOB)])(
    'rejects an unproposed or foreign card %o before it is reviewed',
    (card) => {
      const session = start(2, [makeCard('a')]);

      expect(() => session.ensureCanReview(card)).toThrow(CardNotProposedError);
      expect(ids(session.pendingCardIds)).toEqual(['a']);
      expect(session.results).toEqual([]);
    },
  );

  it('refuses to record the result of an unproposed card', () => {
    const session = start(2, [makeCard('a')]);
    const result = makeCard('missing').review({
      measure: new Measure(10),
      waived: false,
      reviewDate: session.date,
    });

    expect(() => session.record(result)).toThrow(CardNotProposedError);
    expect(session.results).toEqual([]);
  });

  it.each([true, false])(
    'rejects a second review by id (same instance: %s)',
    (same) => {
      const card = makeCard('a');
      const session = start(2, [card]);
      const first = reviewInSession(session, card, 10);
      const second = same ? card : makeCard('a');
      const before = second.level;

      expect(() => session.ensureCanReview(second)).toThrow(
        CardAlreadyReviewedError,
      );
      expect(() => session.record(first)).toThrow(CardAlreadyReviewedError);
      expect(second.level).toBe(before);
      expect(session.results).toEqual([first]);
      expect(session.pendingCardIds).toEqual([]);
    },
  );
});

describe('ReviewSession.restore', () => {
  it('rebuilds a stored session with its pending cards and results', () => {
    const card = makeCard('a', 1);
    const original = start(2, [card, makeCard('b')]);
    const result = reviewInSession(original, card, 10);

    const restored = ReviewSession.restore(original);

    expect(restored).not.toBe(original);
    expect(restored.ownerId).toBe(ALICE);
    expect(restored.date).toBe(original.date);
    expect(ids(restored.proposedCardIds)).toEqual(['a', 'b']);
    expect(ids(restored.pendingCardIds)).toEqual(['b']);
    expect(restored.results).toEqual([result]);
    expect(() => restored.ensureCanReview(card)).toThrow(
      CardAlreadyReviewedError,
    );
  });

  it('keeps the copy independent from the original session', () => {
    const card = makeCard('b');
    const original = start(2, [makeCard('a'), card]);
    const copy = ReviewSession.restore(original);

    reviewInSession(copy, card, 10);

    expect(ids(copy.pendingCardIds)).toEqual(['a']);
    expect(ids(original.pendingCardIds)).toEqual(['a', 'b']);
  });

  it('rejects a stored result for a card that was not proposed', () => {
    const stranger = makeCard('stranger');
    const result = stranger.review({
      measure: new Measure(10),
      waived: false,
      reviewDate: new ReviewDate('2026-01-02'),
    });

    expect(() =>
      ReviewSession.restore({
        ownerId: ALICE,
        date: new ReviewDate('2026-01-02'),
        proposedCardIds: [new CardId('a')],
        results: [result],
      }),
    ).toThrow(CardNotProposedError);
  });
});

describe('Pending reviews', () => {
  it('carries unreviewed cards across skipped sessions until reviewed', () => {
    const card = makeCard('a', 1);
    const second = start(2, [card]);
    const third = start(3, [card], second);
    expect(ids(third.pendingCardIds)).toEqual(['a']);
    const fifth = start(5, [card], third);
    expect(ids(fifth.pendingCardIds)).toEqual(['a']);

    const result = reviewInSession(fifth, card, 13, true);
    expect(start(7, [card], fifth).proposedCardIds).toEqual([]);
    const sixth = start(6, [card], fifth);
    reviewInSession(sixth, card, 13);
    expect(result.newLevel).toBe(Level.LEVEL_3);
    expect(card.level).toBe(Level.LEVEL_1);
    expect(ids(second.pendingCardIds)).toEqual(['a']);
  });

  it('merges calendar and pending ids without restoring missing or stabilized cards', () => {
    const card = makeCard('a', 1);
    const previous = start(2, [card, makeCard('gone'), makeCard('done')]);
    const current = start(
      4,
      [card, makeCard('done', 6), makeCard('daily')],
      previous,
    );
    expect(ids(current.proposedCardIds)).toEqual(['a', 'daily']);
  });

  it('ignores pending ids from another owner or a later session', () => {
    const card = makeCard('a', 1);
    const foreign = ReviewSession.start({
      ownerId: BOB,
      cards: [makeCard('a', 0, BOB)],
      policy,
      context: context(2),
    });
    for (const previous of [foreign, start(4, [card])]) {
      expect(start(3, [card], previous).proposedCardIds).toEqual([]);
    }
  });
});
