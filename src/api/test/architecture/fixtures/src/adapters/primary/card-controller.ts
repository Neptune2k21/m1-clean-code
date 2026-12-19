import { Controller, Post } from '@nestjs/common';
import { CreateCard } from '../../application/create-card.js';
import type { CardResponse } from './card-response.js';

@Controller('cards')
export class CardController {
  constructor(private readonly createCard: CreateCard) {}

  @Post()
  create(): CardResponse {
    this.createCard.execute();
    return { id: 'card-1' };
  }
}
