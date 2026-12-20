import type { Clock } from '../../application/ports/clock.js';
import { ReviewDate } from '../../domain/value-objects/review-date.js';

const twoDigits = (value: number) => String(value).padStart(2, '0');

export class SystemClock implements Clock {
  constructor(private readonly now: () => Date = () => new Date()) {}

  today(): ReviewDate {
    const now = this.now();
    const month = twoDigits(now.getMonth() + 1);
    const day = twoDigits(now.getDate());
    return new ReviewDate(`${now.getFullYear()}-${month}-${day}`);
  }
}
