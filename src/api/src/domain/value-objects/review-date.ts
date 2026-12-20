export class InvalidReviewDateError extends Error {
  constructor() {
    super('Review date must be a valid calendar date (YYYY-MM-DD).');
    this.name = 'InvalidReviewDateError';
  }
}

const CALENDAR_DATE_FORMAT = /^(\d{4})-(\d{2})-(\d{2})$/;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function toEpochDay(value: string): number | null {
  const match = CALENDAR_DATE_FORMAT.exec(value);
  if (match === null) {
    return null;
  }

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isExistingDay =
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  return isExistingDay ? date.getTime() / MILLISECONDS_PER_DAY : null;
}

/** Calendar day of a review, without time of day or time zone. */
export class ReviewDate {
  readonly value: string;
  readonly #epochDay: number;

  constructor(value: string) {
    const epochDay = toEpochDay(value);
    if (epochDay === null) {
      throw new InvalidReviewDateError();
    }

    this.value = value;
    this.#epochDay = epochDay;
    Object.freeze(this);
  }

  isBefore(other: ReviewDate): boolean {
    return this.#epochDay < other.#epochDay;
  }

  daysSince(other: ReviewDate): number {
    return this.#epochDay - other.#epochDay;
  }

  equals(other: ReviewDate): boolean {
    return this.#epochDay === other.#epochDay;
  }
}
