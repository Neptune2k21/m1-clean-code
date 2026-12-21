export class InvalidReviewReminderTimeError extends Error {
  constructor() {
    super('Review reminder time must be a local time in HH:mm format.');
    this.name = 'InvalidReviewReminderTimeError';
  }
}

const LOCAL_TIME_FORMAT = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** Time of day chosen by the user, without a date or time zone. */
export class ReviewReminderTime {
  // oxlint-disable-next-line no-unused-private-class-members
  declare private readonly brand: 'ReviewReminderTime';

  constructor(readonly value: string) {
    if (typeof value !== 'string' || !LOCAL_TIME_FORMAT.test(value)) {
      throw new InvalidReviewReminderTimeError();
    }

    Object.freeze(this);
  }
}
