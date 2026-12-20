import type { ReviewCard } from '../../domain/cards/review-card.js';
import { Tag } from '../../domain/value-objects/tag.js';
import type { CardRepository } from '../ports/card-repository.js';
import type { CurrentUserProvider } from '../ports/current-user-provider.js';

export interface ListCardsQuery {
  readonly tags?: readonly string[];
}

function toTagFilter(values: readonly string[]): Tag[] {
  return values
    .filter((value) => value.trim() !== '')
    .map((value) => new Tag(value));
}

export class ListCards {
  constructor(
    private readonly cards: CardRepository,
    private readonly currentUser: CurrentUserProvider,
  ) {}

  async execute({ tags = [] }: ListCardsQuery = {}): Promise<
    readonly ReviewCard[]
  > {
    const filter = toTagFilter(tags);
    const cards = await this.cards.findByOwner(
      this.currentUser.currentOwnerId(),
    );

    if (filter.length === 0) {
      return cards;
    }
    return cards.filter((card) => card.hasAnyTag(filter));
  }
}
