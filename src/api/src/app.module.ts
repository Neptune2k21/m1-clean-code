import { Module } from '@nestjs/common';
import { CardReviewsController } from './adapters/primary/http/card-reviews.controller.js';
import { CardsController } from './adapters/primary/http/cards.controller.js';
import { MetricsController } from './adapters/primary/http/metrics.controller.js';
import { ReviewSessionsController } from './adapters/primary/http/review-sessions.controller.js';
import { DefaultUserProvider } from './adapters/secondary/default-user-provider.js';
import { InMemoryCardRepository } from './adapters/secondary/in-memory-card-repository.js';
import { InMemoryReviewSessionRepository } from './adapters/secondary/in-memory-review-session-repository.js';
import { RandomUuidGenerator } from './adapters/secondary/random-uuid-generator.js';
import { seedCards } from './adapters/secondary/seed-cards.js';
import { SystemClock } from './adapters/secondary/system-clock.js';
import { CreateCard } from './application/cards/create-card.js';
import { EvaluateMeasure } from './application/cards/evaluate-measure.js';
import { ListCards } from './application/cards/list-cards.js';
import { ListMetrics } from './application/metrics/list-metrics.js';
import type { CardRepository } from './application/ports/card-repository.js';
import type { Clock } from './application/ports/clock.js';
import type { CurrentUserProvider } from './application/ports/current-user-provider.js';
import type { IdGenerator } from './application/ports/id-generator.js';
import type { ReviewSessionRepository } from './application/ports/review-session-repository.js';
import { RecordCardReview } from './application/sessions/record-card-review.js';
import { StartReviewSession } from './application/sessions/start-review-session.js';
import { metricCatalog } from './domain/metrics/metric-catalog.js';
import { CalendarDueCardsPolicy } from './domain/policies/calendar-due-cards-policy.js';
import type { DueCardsPolicy } from './domain/policies/due-cards-policy.js';
import { OwnerId } from './domain/value-objects/owner-id.js';


const DEFAULT_OWNER = new OwnerId('default-user');

const CARD_REPOSITORY = Symbol('CardRepository');
const REVIEW_SESSION_REPOSITORY = Symbol('ReviewSessionRepository');
const CLOCK = Symbol('Clock');
const ID_GENERATOR = Symbol('IdGenerator');
const CURRENT_USER = Symbol('CurrentUserProvider');
const DUE_CARDS_POLICY = Symbol('DueCardsPolicy');

@Module({
  controllers: [
    MetricsController,
    CardsController,
    CardReviewsController,
    ReviewSessionsController,
  ],
  providers: [
    {
      provide: CURRENT_USER,
      useValue: new DefaultUserProvider(DEFAULT_OWNER),
    },
    {
      provide: CARD_REPOSITORY,
      useFactory: (currentUser: CurrentUserProvider) =>
        new InMemoryCardRepository(
          seedCards(currentUser.currentOwnerId(), metricCatalog),
        ),
      inject: [CURRENT_USER],
    },
    {
      provide: REVIEW_SESSION_REPOSITORY,
      useFactory: () => new InMemoryReviewSessionRepository(),
    },
    { provide: CLOCK, useValue: new SystemClock() },
    { provide: ID_GENERATOR, useValue: new RandomUuidGenerator() },
    { provide: DUE_CARDS_POLICY, useValue: new CalendarDueCardsPolicy() },
    {
      provide: ListMetrics,
      useFactory: () => new ListMetrics(metricCatalog),
    },
    {
      provide: CreateCard,
      useFactory: (
        cards: CardRepository,
        ids: IdGenerator,
        currentUser: CurrentUserProvider,
      ) => new CreateCard(cards, ids, currentUser, metricCatalog),
      inject: [CARD_REPOSITORY, ID_GENERATOR, CURRENT_USER],
    },
    {
      provide: ListCards,
      useFactory: (cards: CardRepository, currentUser: CurrentUserProvider) =>
        new ListCards(cards, currentUser),
      inject: [CARD_REPOSITORY, CURRENT_USER],
    },
    {
      provide: EvaluateMeasure,
      useFactory: (cards: CardRepository, currentUser: CurrentUserProvider) =>
        new EvaluateMeasure(cards, currentUser),
      inject: [CARD_REPOSITORY, CURRENT_USER],
    },
    {
      provide: StartReviewSession,
      useFactory: (
        cards: CardRepository,
        sessions: ReviewSessionRepository,
        clock: Clock,
        currentUser: CurrentUserProvider,
        policy: DueCardsPolicy,
      ) => new StartReviewSession(cards, sessions, clock, currentUser, policy),
      inject: [
        CARD_REPOSITORY,
        REVIEW_SESSION_REPOSITORY,
        CLOCK,
        CURRENT_USER,
        DUE_CARDS_POLICY,
      ],
    },
    {
      provide: RecordCardReview,
      useFactory: (
        cards: CardRepository,
        sessions: ReviewSessionRepository,
        currentUser: CurrentUserProvider,
      ) => new RecordCardReview(cards, sessions, currentUser),
      inject: [CARD_REPOSITORY, REVIEW_SESSION_REPOSITORY, CURRENT_USER],
    },
  ],
})
export class AppModule {}
