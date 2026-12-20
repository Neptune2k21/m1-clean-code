import { InMemoryReviewSessionRepository } from '../../../../src/adapters/secondary/in-memory-review-session-repository.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { metricCatalog } from '../../../../src/domain/metrics/metric-catalog.js';
import { CalendarDueCardsPolicy } from '../../../../src/domain/policies/calendar-due-cards-policy.js';
import { ReviewSession } from '../../../../src/domain/sessions/review-session.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';

const ALICE = new OwnerId('alice');
const BOB = new OwnerId('bob');

const card = ReviewCard.create({
  id: new CardId('a'),
  ownerId: ALICE,
  module: new ModulePath('src/a.ts'),
  metric: metricCatalog.getByCode('TEST_COVERAGE'),
  threshold: new Threshold(80),
});

function sessionOn(date: string, ownerId = ALICE) {
  return ReviewSession.start({
    ownerId,
    context: { dayNumber: 1, sessionDate: new ReviewDate(date) },
    cards: ownerId === ALICE ? [card] : [],
    policy: new CalendarDueCardsPolicy(),
  });
}

async function repositoryWith(...sessions: ReviewSession[]) {
  const repository = new InMemoryReviewSessionRepository();
  for (const session of sessions) {
    await repository.save(session);
  }
  return repository;
}

const dateOf = (session: ReviewSession | null) => session?.date.value ?? null;

describe('InMemoryReviewSessionRepository', () => {
  it('finds nothing for an owner without sessions', async () => {
    const sessions = await repositoryWith(sessionOn('2026-01-05', BOB));

    expect(await sessions.findLatest(ALICE)).toBeNull();
    expect(await sessions.findFirst(ALICE)).toBeNull();
    expect(
      await sessions.findLatestOnOrBefore(ALICE, new ReviewDate('2026-01-05')),
    ).toBeNull();
  });

  it('finds the first and latest sessions by date, whatever the saving order', async () => {
    const sessions = await repositoryWith(
      sessionOn('2026-01-05'),
      sessionOn('2026-01-01'),
      sessionOn('2026-01-09'),
      sessionOn('2026-01-20', BOB),
    );

    expect(dateOf(await sessions.findFirst(ALICE))).toBe('2026-01-01');
    expect(dateOf(await sessions.findLatest(ALICE))).toBe('2026-01-09');
  });

  it.each([
    ['2026-01-05', '2026-01-05'],
    ['2026-01-07', '2026-01-05'],
    ['2026-01-04', '2026-01-01'],
    ['2025-12-31', null],
  ])('finds the latest session on or before %s', async (date, expected) => {
    const sessions = await repositoryWith(
      sessionOn('2026-01-01'),
      sessionOn('2026-01-05'),
      sessionOn('2026-01-09'),
    );

    const found = await sessions.findLatestOnOrBefore(
      ALICE,
      new ReviewDate(date),
    );

    expect(dateOf(found)).toBe(expected);
  });

  it('replaces the session of the same owner and date on a new save', async () => {
    const session = sessionOn('2026-01-05');
    const sessions = await repositoryWith(
      session,
      sessionOn('2026-01-05', BOB),
    );

    recordReview(session);
    await sessions.save(session);

    const latest = await sessions.findLatest(ALICE);
    expect(latest?.results).toHaveLength(1);
    expect(dateOf(await sessions.findFirst(ALICE))).toBe('2026-01-05');
    expect(dateOf(await sessions.findLatest(BOB))).toBe('2026-01-05');
  });

  describe('never shares a reference with the storage', () => {
    it('ignores changes made to a session after saving it', async () => {
      const session = sessionOn('2026-01-05');
      const sessions = await repositoryWith(session);

      recordReview(session);

      expect((await sessions.findLatest(ALICE))?.results).toEqual([]);
    });

    it('ignores changes made to a session it returned', async () => {
      const sessions = await repositoryWith(sessionOn('2026-01-05'));

      recordReview((await sessions.findLatest(ALICE))!);

      expect((await sessions.findLatest(ALICE))?.results).toEqual([]);
    });
  });
});

function recordReview(session: ReviewSession) {
  const reviewed = ReviewCard.restore(card);
  session.ensureCanReview(reviewed);
  session.record(
    reviewed.review({
      measure: new Measure(90),
      waived: false,
      reviewDate: session.date,
    }),
  );
}
