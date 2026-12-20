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

describe('ReviewSession.start', () => {
  it('can open an empty session for an owner on a given date', () => {
    const session = start(2, []);
    expect(session.ownerId).toBe('alice');
    expect(session.date).toBe('2026-01-02');
    expect(session.proposedCardIds).toEqual([]);
    expect(session.pendingCardIds).toEqual([]);
    expect(session.results).toEqual([]);
  });
});
