import { Body, Controller, Post } from '@nestjs/common';
import { StartReviewSession } from '../../../application/sessions/start-review-session.js';
import { StartReviewSessionDto } from './requests.js';
import {
  toReviewSessionResponse,
  type ReviewSessionResponse,
} from './responses.js';

@Controller('review-sessions')
export class ReviewSessionsController {
  constructor(private readonly startReviewSession: StartReviewSession) {}

  @Post()
  async start(
    @Body() body: StartReviewSessionDto = {},
  ): Promise<ReviewSessionResponse> {
    const session = await this.startReviewSession.execute({
      date: body.date ?? undefined,
    });
    return toReviewSessionResponse(session);
  }
}
