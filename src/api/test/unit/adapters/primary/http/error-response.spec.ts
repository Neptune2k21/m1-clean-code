import {
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { toErrorResponse } from '../../../../../src/adapters/primary/http/error-response.js';
import { CardNotFoundError } from '../../../../../src/application/cards/card-not-found-error.js';
import {
  DuplicateMetricError,
  UnknownMetricError,
} from '../../../../../src/domain/metrics/metric-catalog.js';
import {
  CardAlreadyReviewedError,
  CardNotProposedError,
  SessionAlreadyStartedError,
} from '../../../../../src/domain/sessions/review-session.js';
import {
  CardId,
  InvalidCardIdError,
} from '../../../../../src/domain/value-objects/card-id.js';
import {
  InvalidLevelTransitionError,
  UnknownLevelError,
} from '../../../../../src/domain/value-objects/level.js';
import { InvalidMeasureError } from '../../../../../src/domain/value-objects/measure.js';
import { InvalidModulePathError } from '../../../../../src/domain/value-objects/module-path.js';
import { InvalidOwnerIdError } from '../../../../../src/domain/value-objects/owner-id.js';
import {
  InvalidReviewDateError,
  ReviewDate,
} from '../../../../../src/domain/value-objects/review-date.js';
import { InvalidTagError } from '../../../../../src/domain/value-objects/tag.js';
import { InvalidThresholdError } from '../../../../../src/domain/value-objects/threshold.js';

const cardId = new CardId('card-1');

describe('toErrorResponse', () => {
  it.each([
    [new InvalidModulePathError(), 400],
    [new UnknownMetricError('FILE_LENGTH'), 400],
    [new InvalidThresholdError(), 400],
    [new InvalidTagError(), 400],
    [new InvalidMeasureError(), 400],
    [new InvalidReviewDateError(), 400],
    [new InvalidCardIdError(), 400],
    [new CardNotProposedError(cardId), 400],
    [new CardAlreadyReviewedError(cardId), 400],
    [new InvalidLevelTransitionError(), 400],
    [new CardNotFoundError(cardId), 404],
    [new SessionAlreadyStartedError(new ReviewDate('2026-01-10')), 409],
  ])('answers %s with %i and its message', (error, status) => {
    expect(toErrorResponse(error)).toEqual({
      status,
      body: { message: error.message },
    });
  });

  it.each([
    new InvalidOwnerIdError(),
    new UnknownLevelError('LEVEL_9'),
    new DuplicateMetricError('TEST_COVERAGE'),
    new TypeError('x is undefined'),
    'not even an error',
  ])('hides the internal error %s behind a 500', (error) => {
    expect(toErrorResponse(error)).toEqual({
      status: 500,
      body: { message: 'Internal server error' },
    });
  });

  it('joins the messages of a validation error', () => {
    const error = new BadRequestException([
      'module must be a string',
      'threshold must be a number',
    ]);

    expect(toErrorResponse(error)).toEqual({
      status: 400,
      body: { message: 'module must be a string; threshold must be a number' },
    });
  });

  it.each([
    [new NotFoundException('Cannot GET /unknown'), 404, 'Cannot GET /unknown'],
    [new ConflictException(), 409, 'Conflict'],
    [new HttpException('Payload too large', 413), 413, 'Payload too large'],
  ])('keeps the status and message of %s', (error, status, message) => {
    expect(toErrorResponse(error)).toEqual({ status, body: { message } });
  });
});
