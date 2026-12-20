import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateCard } from '../../../application/cards/create-card.js';
import { ListCards } from '../../../application/cards/list-cards.js';
import { CreateCardDto } from './requests.js';
import { toCardResponse, type CardResponse } from './responses.js';

function asList(tags: string | string[] | undefined): string[] {
  return tags === undefined ? [] : [tags].flat();
}

@Controller('cards')
export class CardsController {
  constructor(
    private readonly createCard: CreateCard,
    private readonly listCards: ListCards,
  ) {}

  @Get()
  async list(@Query('tags') tags?: string | string[]): Promise<CardResponse[]> {
    const cards = await this.listCards.execute({ tags: asList(tags) });
    return cards.map(toCardResponse);
  }

  @Post()
  async create(@Body() body: CreateCardDto): Promise<CardResponse> {
    const card = await this.createCard.execute({
      module: body.module,
      metric: body.metric,
      threshold: body.threshold,
      tags: body.tags ?? [],
    });
    return toCardResponse(card);
  }
}
