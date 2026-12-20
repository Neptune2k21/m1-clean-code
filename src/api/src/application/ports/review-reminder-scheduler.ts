import type { OwnerId } from '../../domain/value-objects/owner-id.js';
import type { ReviewReminderTime } from '../../domain/value-objects/review-reminder-time.js';

export interface ReviewReminderScheduler {
  schedule(ownerId: OwnerId, time: ReviewReminderTime): Promise<void>;
}
