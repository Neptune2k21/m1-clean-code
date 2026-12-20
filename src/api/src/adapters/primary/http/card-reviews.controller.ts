import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { EvaluateMeasure } from '../../../application/cards/evaluate-measure.js';
import { RecordCardReview } from '../../../application/sessions/record-card-review.js';
import { CardId } from '../../../domain/value-objects/card-id.js';
import { MeasureRequestDto, ReviewRequestDto } from './requests.js';
import {
  toEvaluationResponse,
  toReviewOutcomeResponse,
  type EvaluationResponse,
  type ReviewOutcomeResponse,
} from './responses.js';

@Controller('cards/:cardId')
export class CardReviewsController {
  constructor(
    private readonly evaluateMeasure: EvaluateMeasure,
    private readonly recordCardReview: RecordCardReview,
  ) {}

  @Post('evaluation')
  @HttpCode(HttpStatus.OK)
  async evaluate(
    @Param('cardId') cardId: string,
    @Body() body: MeasureRequestDto,
  ): Promise<EvaluationResponse> {
    const evaluation = await this.evaluateMeasure.execute({
      cardId: new CardId(cardId),
      measuredValue: body.measuredValue,
    });
    return toEvaluationResponse(evaluation);
  }

  @Patch('review')
  async review(
    @Param('cardId') cardId: string,
    @Body() body: ReviewRequestDto,
  ): Promise<ReviewOutcomeResponse> {
    const outcome = await this.recordCardReview.execute({
      cardId: new CardId(cardId),
      measuredValue: body.measuredValue,
      waived: body.forceConformity ?? false,
    });
    return toReviewOutcomeResponse(outcome);
  }
}
