import type { Clock } from '../../../../src/application/ports/clock.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';

export class FixedClock implements Clock {
  constructor(private readonly date: string) {}

  today(): ReviewDate {
    return new ReviewDate(this.date);
  }
}
