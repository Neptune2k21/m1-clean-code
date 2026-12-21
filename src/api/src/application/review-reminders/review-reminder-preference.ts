import type { OwnerId } from '../../domain/value-objects/owner-id.js';
import type { ReviewReminderTime } from '../../domain/value-objects/review-reminder-time.js';

export interface ReviewReminderPreference {
  readonly ownerId: OwnerId;
  /** Null when the owner has not chosen a reminder time yet. */
  readonly time: ReviewReminderTime | null;
}
