import { ReviewCard } from '../cards/review-card.js';
import { AtMost } from '../metrics/comparison.js';
import { evaluate } from '../metrics/evaluation.js';
import { Metric } from '../metrics/metric.js';
import { CalendarDueCardsPolicy } from '../policies/calendar-due-cards-policy.js';
import { Level } from '../value-objects/level.js';
import { Measure } from '../value-objects/measure.js';
import { ModulePath } from '../value-objects/module-path.js';
import { Threshold } from '../value-objects/threshold.js';
import {
  CardNotProposedError,
  CardAlreadyReviewedError,
  ReviewSession,
} from './review-session.js';

const policy = new CalendarDueCardsPolicy();

function start(
  dayNumber: number,
  cards: ReviewCard[],
  previous?: ReviewSession,
) {
  return ReviewSession.start({
    ownerId: 'alice',
    context: { dayNumber, sessionDate: `2026-01-0${dayNumber}` },
    cards,
    policy,
    previous,
  });
}

function makeCard(id: string, advances = 0, ownerId = 'alice') {
  const card = ReviewCard.create({
    id,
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
    card.applyReview({
      evaluation: evaluate(card.metric, card.threshold, new Measure(10)),
      sessionDate: `2025-12-0${i}`,
      waived: false,
    });
  }
  return card;
}

describe('ReviewSession.start', () => {
  it('can open an empty session for an owner on a given date', () => {
    const session = start(2, []);
    expect(session.ownerId).toBe('alice');
    expect(session.date).toBe('2026-01-02');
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
      makeCard('other', 0, 'bob'),
      makeCard('done', 6),
    ]);
    expect(session.proposedCardIds).toEqual(['daily', 'due']);
    expect(session.pendingCardIds).toEqual(['daily', 'due']);
  });

  it('isolates session state from changes to input and returned collections', () => {
    const card = makeCard('a');
    const cards = [card];
    const session = start(1, cards);
    cards.pop();
    Reflect.deleteProperty(session.proposedCardIds, '0');
    Reflect.deleteProperty(session.pendingCardIds, '0');
    expect(session.proposedCardIds).toEqual(['a']);
    expect(session.pendingCardIds).toEqual(['a']);

    const result = session.recordReview({
      card,
      measure: new Measure(10),
      waived: false,
    });
    Reflect.deleteProperty(session.results, '0');
    expect(session.results).toEqual([result]);
  });

  it('uses the supplied policy and never schedules a stabilized card', () => {
    const session = ReviewSession.start({
      ownerId: 'alice',
      context: { dayNumber: 1, sessionDate: '2026-01-01' },
      cards: [makeCard('early', 1), makeCard('done', 6)],
      policy: { isDue: () => true },
    });
    expect(session.proposedCardIds).toEqual(['early']);
  });
});

describe('ReviewSession.recordReview', () => {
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
      const result = session.recordReview({
        card,
        measure: new Measure(value),
        waived,
      });

      expect(result).toMatchObject({
        cardId: 'a',
        previousLevel: Level.LEVEL_2,
        newLevel: target,
        waived,
        evaluation: { measuredValue: value, conformity, deviationRate: rate },
      });
      expect(card.level).toBe(target);
      expect(card.lastReviewDate).toBe(session.date);
      expect(session.results).toEqual([result]);
      expect(session.pendingCardIds).toEqual(['b']);
      expect(session.proposedCardIds).toEqual(['a', 'b']);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.evaluation)).toBe(true);
    },
  );

  it.each([makeCard('missing'), makeCard('a', 0, 'bob')])(
    'rejects an unproposed or foreign card %o without changes',
    (card) => {
      const session = start(2, [makeCard('a')]);
      expect(() =>
        session.recordReview({ card, measure: new Measure(10), waived: true }),
      ).toThrow(CardNotProposedError);
      expect(card.level).toBe(Level.LEVEL_1);
      expect(card.lastReviewDate).toBeNull();
      expect(session.pendingCardIds).toEqual(['a']);
      expect(session.results).toEqual([]);
    },
  );

  it.each([true, false])(
    'rejects a second review by id (same instance: %s)',
    (same) => {
      const card = makeCard('a');
      const session = start(2, [card]);
      const first = session.recordReview({
        card,
        measure: new Measure(10),
        waived: false,
      });
      const second = same ? card : makeCard('a');
      const before = second.level;
      const date = second.lastReviewDate;

      expect(() =>
        session.recordReview({
          card: second,
          measure: new Measure(13),
          waived: false,
        }),
      ).toThrow(CardAlreadyReviewedError);
      expect(second.level).toBe(before);
      expect(second.lastReviewDate).toBe(date);
      expect(session.results).toEqual([first]);
      expect(session.pendingCardIds).toEqual([]);
    },
  );
});

describe('Pending reviews', () => {
  it('carries unreviewed cards across skipped sessions until reviewed', () => {
    const card = makeCard('a', 1);
    const second = start(2, [card]);
    evaluate(card.metric, card.threshold, new Measure(10));
    const third = start(3, [card], second);
    expect(third.pendingCardIds).toEqual(['a']);
    const fifth = start(5, [card], third);
    expect(fifth.pendingCardIds).toEqual(['a']);

    const result = fifth.recordReview({
      card,
      measure: new Measure(13),
      waived: true,
    });
    expect(start(7, [card], fifth).proposedCardIds).toEqual([]);
    const sixth = start(6, [card], fifth);
    sixth.recordReview({ card, measure: new Measure(13), waived: false });
    expect(result.newLevel).toBe(Level.LEVEL_3);
    expect(card.level).toBe(Level.LEVEL_1);
    expect(second.pendingCardIds).toEqual(['a']);
  });

  it('merges calendar and pending ids without restoring missing or stabilized cards', () => {
    const card = makeCard('a', 1);
    const previous = start(2, [card, makeCard('gone'), makeCard('done')]);
    const current = start(
      4,
      [card, makeCard('done', 6), makeCard('daily')],
      previous,
    );
    expect(current.proposedCardIds).toEqual(['a', 'daily']);
  });

  it('ignores pending ids from another owner or a non-earlier session', () => {
    const card = makeCard('a', 1);
    const foreign = ReviewSession.start({
      ownerId: 'bob',
      cards: [makeCard('a', 0, 'bob')],
      policy,
      context: { dayNumber: 2, sessionDate: '2026-01-02' },
    });
    for (const previous of [
      foreign,
      start(4, [card]),
      start(3, [makeCard('a')]),
    ]) {
      expect(start(3, [card], previous).proposedCardIds).toEqual([]);
    }
  });
});
