import {
  InvalidReviewReminderTimeError,
  ReviewReminderTime,
} from '../../../../src/domain/value-objects/review-reminder-time.js';

describe('ReviewReminderTime', () => {
  it.each(['00:00', '08:30', '23:59'])('accepts %s', (input) => {
    expect(new ReviewReminderTime(input).value).toBe(input);
  });

  it.each(['', '8:30', '24:00', '12:60', '08:30:00', '08:30Z', '08:30\n'])(
    'rejects %j',
    (input) => {
      expect(() => new ReviewReminderTime(input)).toThrow(
        InvalidReviewReminderTimeError,
      );
    },
  );

  it('rejects a non-string value that converts to a valid time', () => {
    const input = { toString: () => '08:30' };
    // @ts-expect-error Simulate a caller bypassing TypeScript.
    const construct = () => new ReviewReminderTime(input);
    expect(construct).toThrow(InvalidReviewReminderTimeError);
  });

  it('prevents reassignment of the validated time', () => {
    const time = new ReviewReminderTime('08:30');
    expect(Reflect.set(time, 'value', '24:00')).toBe(false);
    expect(time.value).toBe('08:30');
  });
});
