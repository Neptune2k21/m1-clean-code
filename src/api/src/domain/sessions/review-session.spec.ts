import { ReviewCard } from '../cards/review-card.js';
import { AtMost } from '../metrics/comparison.js';
import { evaluate } from '../metrics/evaluation.js';
import { Metric } from '../metrics/metric.js';
import { CalendarDueCardsPolicy } from '../policies/calendar-due-cards-policy.js';
import { Level } from '../value-objects/level.js';
import { Measure } from '../value-objects/measure.js';
import { ModulePath } from '../value-objects/module-path.js';
import { Threshold } from '../value-objects/threshold.js';
import { ReviewSession } from './review-session.js';

const policy = new CalendarDueCardsPolicy();

function start(dayNumber: number, cards: ReviewCard[], previous?: ReviewSession) {
  return ReviewSession.start({
    ownerId: 'alice',
    context: { dayNumber, sessionDate: `2026-01-0${dayNumber}` },
    cards, policy, previous,
  });
}

function makeCard(id: string, advances = 0, ownerId = 'alice') {
  const card = ReviewCard.create({
    id, ownerId, module: new ModulePath('src/order.ts'),
    metric: new Metric('CYCLOMATIC_COMPLEXITY', 'Complexity', '—', new AtMost()),
    threshold: new Threshold(10),
  });
  for (let i = 1; i <= advances; i++) {
    card.applyReview({
      evaluation: evaluate(card.metric, card.threshold, new Measure(10)),
      sessionDate: `2025-12-0${i}`, waived: false,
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
      makeCard('daily'), makeCard('daily'), makeCard('early', 1),
      makeCard('due', 2), makeCard('other', 0, 'bob'), makeCard('done', 6),
    ]);
    expect(session.proposedCardIds).toEqual(['daily', 'due']);
    expect(session.pendingCardIds).toEqual(['daily', 'due']);
  });

  it('uses the supplied policy and never schedules a stabilized card', () => {
    const session = ReviewSession.start({
      ownerId: 'alice', context: { dayNumber: 1, sessionDate: '2026-01-01' },
      cards: [makeCard('early', 1), makeCard('done', 6)],
      policy: { isDue: () => true },
    });
    expect(session.proposedCardIds).toEqual(['early']);
  });
});
