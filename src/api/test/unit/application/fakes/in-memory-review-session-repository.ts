import type { ReviewSessionRepository } from '../../../../src/application/ports/review-session-repository.js';
import { ReviewSession } from '../../../../src/domain/sessions/review-session.js';
import type { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import type { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';

export class InMemoryReviewSessionRepository implements ReviewSessionRepository {
  #sessions: ReviewSession[] = [];

  findLatest(ownerId: OwnerId): Promise<ReviewSession | null> {
    return Promise.resolve(this.copy(this.sessionsOf(ownerId).at(-1)));
  }

  findLatestOnOrBefore(
    ownerId: OwnerId,
    date: ReviewDate,
  ): Promise<ReviewSession | null> {
    const onOrBefore = this.sessionsOf(ownerId).filter(
      (session) => !date.isBefore(session.date),
    );
    return Promise.resolve(this.copy(onOrBefore.at(-1)));
  }

  findFirst(ownerId: OwnerId): Promise<ReviewSession | null> {
    return Promise.resolve(this.copy(this.sessionsOf(ownerId).at(0)));
  }

  save(session: ReviewSession): Promise<void> {
    const others = this.#sessions.filter(
      (stored) =>
        !stored.ownerId.equals(session.ownerId) ||
        !stored.date.equals(session.date),
    );
    this.#sessions = [...others, ReviewSession.restore(session)];
    return Promise.resolve();
  }

  private sessionsOf(ownerId: OwnerId): ReviewSession[] {
    return this.#sessions
      .filter((session) => session.ownerId.equals(ownerId))
      .sort((first, second) => first.date.daysSince(second.date));
  }

  private copy(session: ReviewSession | undefined): ReviewSession | null {
    return session ? ReviewSession.restore(session) : null;
  }
}
