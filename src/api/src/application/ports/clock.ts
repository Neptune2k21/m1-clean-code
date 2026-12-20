import type { ReviewDate } from '../../domain/value-objects/review-date.js';

/** Today's date, used when a session is started without an explicit date. */
export interface Clock {
  today(): ReviewDate;
}
