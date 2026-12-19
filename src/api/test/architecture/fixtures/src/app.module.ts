import { Module } from '@nestjs/common';
import { CardController } from './adapters/primary/card-controller.js';
import { InMemoryCardRepository } from './adapters/secondary/in-memory-card-repository.js';
import { CreateCard } from './application/create-card.js';

@Module({
  controllers: [CardController],
  providers: [CreateCard, InMemoryCardRepository],
})
export class AppModule {}
