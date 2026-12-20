import type { ReviewSession } from '../../domain/sessions/review-session.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';
import type { ReviewDate } from '../../domain/value-objects/review-date.js';

/**
 * Stores review sessions. An owner has at most one session per date, so the
 * owner and the date identify a session.
 */
export interface ReviewSessionRepository {
  /** The current session: cards are reviewed in the owner's latest session. */
  findLatest(ownerId: OwnerId): Promise<ReviewSession | null>;

  /**
   * The session to compare with before starting one on the given date: on the
   * same date it forbids a second session, earlier it supplies the cards left
   * unreviewed.
   */
  findLatestOnOrBefore(
    ownerId: OwnerId,
    date: ReviewDate,
  ): Promise<ReviewSession | null>;

  /** The owner's first session, whose date is day 1 of the review calendar. */
  findFirst(ownerId: OwnerId): Promise<ReviewSession | null>;

  /** Adds the session or replaces the stored session of the same owner and date. */
  save(session: ReviewSession): Promise<void>;
}
