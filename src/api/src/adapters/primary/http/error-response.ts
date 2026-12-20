import { HttpException, HttpStatus } from '@nestjs/common';
import { CardNotFoundError } from '../../../application/cards/card-not-found-error.js';
import { InvalidLevelTransitionError } from '../../../domain/value-objects/level.js';
import { UnknownMetricError } from '../../../domain/metrics/metric-catalog.js';
import {
  CardAlreadyReviewedError,
  CardNotProposedError,
  SessionAlreadyStartedError,
} from '../../../domain/sessions/review-session.js';
import { InvalidCardIdError } from '../../../domain/value-objects/card-id.js';
import { InvalidMeasureError } from '../../../domain/value-objects/measure.js';
import { InvalidModulePathError } from '../../../domain/value-objects/module-path.js';
import { InvalidReviewDateError } from '../../../domain/value-objects/review-date.js';
import { InvalidTagError } from '../../../domain/value-objects/tag.js';
import { InvalidThresholdError } from '../../../domain/value-objects/threshold.js';

type ErrorClass = abstract new (...args: never[]) => Error;

const statusByError = new Map<ErrorClass, HttpStatus>([
  [InvalidModulePathError, HttpStatus.BAD_REQUEST],
  [UnknownMetricError, HttpStatus.BAD_REQUEST],
  [InvalidThresholdError, HttpStatus.BAD_REQUEST],
  [InvalidTagError, HttpStatus.BAD_REQUEST],
  [InvalidMeasureError, HttpStatus.BAD_REQUEST],
  [InvalidReviewDateError, HttpStatus.BAD_REQUEST],
  [InvalidCardIdError, HttpStatus.BAD_REQUEST],
  [CardNotProposedError, HttpStatus.BAD_REQUEST],
  [CardAlreadyReviewedError, HttpStatus.BAD_REQUEST],
  [InvalidLevelTransitionError, HttpStatus.BAD_REQUEST],
  [CardNotFoundError, HttpStatus.NOT_FOUND],
  [SessionAlreadyStartedError, HttpStatus.CONFLICT],
]);

export interface ErrorResponse {
  readonly status: HttpStatus;
  readonly body: { readonly message: string };
}

const INTERNAL_ERROR: ErrorResponse = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  body: { message: 'Internal server error' },
};

export function toErrorResponse(exception: unknown): ErrorResponse {
  if (exception instanceof HttpException) {
    return fromHttpException(exception);
  }

  if (exception instanceof Error) {
    const status = statusOf(exception);
    if (status !== undefined) {
      return { status, body: { message: exception.message } };
    }
  }

  return INTERNAL_ERROR;
}

function statusOf(error: Error): HttpStatus | undefined {
  for (const [errorClass, status] of statusByError) {
    if (error instanceof errorClass) {
      return status;
    }
  }
  return undefined;
}

/** on passe directement par la framework */
function fromHttpException(exception: HttpException): ErrorResponse {
  const response = exception.getResponse();
  const message =
    typeof response === 'object' && 'message' in response
      ? response.message
      : exception.message;

  return {
    status: exception.getStatus(),
    body: {
      message: Array.isArray(message) ? message.join('; ') : String(message),
    },
  };
}
