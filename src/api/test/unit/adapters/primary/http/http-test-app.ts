import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ApiExceptionFilter } from '../../../../../src/adapters/primary/http/api-exception.filter.js';
import { CardReviewsController } from '../../../../../src/adapters/primary/http/card-reviews.controller.js';
import { CardsController } from '../../../../../src/adapters/primary/http/cards.controller.js';
import { MetricsController } from '../../../../../src/adapters/primary/http/metrics.controller.js';
import { requestValidationPipe } from '../../../../../src/adapters/primary/http/request-validation-pipe.js';
import { ReviewSessionsController } from '../../../../../src/adapters/primary/http/review-sessions.controller.js';
import { DefaultUserProvider } from '../../../../../src/adapters/secondary/default-user-provider.js';
import { InMemoryCardRepository } from '../../../../../src/adapters/secondary/in-memory-card-repository.js';
import { InMemoryReviewSessionRepository } from '../../../../../src/adapters/secondary/in-memory-review-session-repository.js';
import { CreateCard } from '../../../../../src/application/cards/create-card.js';
import { EvaluateMeasure } from '../../../../../src/application/cards/evaluate-measure.js';
import { ListCards } from '../../../../../src/application/cards/list-cards.js';
import { ListMetrics } from '../../../../../src/application/metrics/list-metrics.js';
import { RecordCardReview } from '../../../../../src/application/sessions/record-card-review.js';
import { StartReviewSession } from '../../../../../src/application/sessions/start-review-session.js';
import { metricCatalog } from '../../../../../src/domain/metrics/metric-catalog.js';
import { CalendarDueCardsPolicy } from '../../../../../src/domain/policies/calendar-due-cards-policy.js';
import { OwnerId } from '../../../../../src/domain/value-objects/owner-id.js';
import { FixedClock } from '../../../application/fakes/fixed-clock.js';
import { SequentialIdGenerator } from '../../../application/fakes/sequential-id-generator.js';

export const TODAY = '2026-01-10';

export async function createHttpTestApp(): Promise<INestApplication> {
  const cards = new InMemoryCardRepository();
  const sessions = new InMemoryReviewSessionRepository();
  const currentUser = new DefaultUserProvider(new OwnerId('alice'));
  const ids = new SequentialIdGenerator();

  const moduleRef = await Test.createTestingModule({
    controllers: [
      MetricsController,
      CardsController,
      CardReviewsController,
      ReviewSessionsController,
    ],
    providers: [
      { provide: ListMetrics, useValue: new ListMetrics(metricCatalog) },
      {
        provide: CreateCard,
        useValue: new CreateCard(cards, ids, currentUser, metricCatalog),
      },
      { provide: ListCards, useValue: new ListCards(cards, currentUser) },
      {
        provide: EvaluateMeasure,
        useValue: new EvaluateMeasure(cards, currentUser),
      },
      {
        provide: RecordCardReview,
        useValue: new RecordCardReview(cards, sessions, currentUser),
      },
      {
        provide: StartReviewSession,
        useValue: new StartReviewSession(
          cards,
          sessions,
          new FixedClock(TODAY),
          currentUser,
          new CalendarDueCardsPolicy(),
        ),
      },
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(requestValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());
  await app.init();
  return app;
}
