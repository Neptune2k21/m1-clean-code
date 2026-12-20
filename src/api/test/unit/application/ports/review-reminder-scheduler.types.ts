import { expectTypeOf } from 'vitest';
import type { ReviewReminderScheduler } from '../../../../src/application/ports/review-reminder-scheduler.js';
import type { ReviewReminderPreference } from '../../../../src/application/review-reminders/review-reminder-preference.js';
import type { CardId } from '../../../../src/domain/value-objects/card-id.js';
import type { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import type { ReviewReminderTime } from '../../../../src/domain/value-objects/review-reminder-time.js';

expectTypeOf<ReviewReminderPreference>().toEqualTypeOf<{
  readonly ownerId: OwnerId;
  readonly time: ReviewReminderTime | null;
}>();

type Schedule = ReviewReminderScheduler['schedule'];
expectTypeOf<Schedule>().toEqualTypeOf<
  (ownerId: OwnerId, time: ReviewReminderTime) => Promise<void>
>();

type ScheduleArguments = Parameters<Schedule>;
// @ts-expect-error A card ID does not identify the reminder owner.
expectTypeOf<CardId>().toMatchTypeOf<ScheduleArguments[0]>();
// @ts-expect-error A raw string is not a validated reminder time.
expectTypeOf<string>().toMatchTypeOf<ScheduleArguments[1]>();
// @ts-expect-error A structurally similar object has not validated its time.
expectTypeOf<{ readonly value: string }>().toMatchTypeOf<
  ScheduleArguments[1]
>();
// @ts-expect-error An unset preference cannot be scheduled.
expectTypeOf<null>().toMatchTypeOf<ScheduleArguments[1]>();
