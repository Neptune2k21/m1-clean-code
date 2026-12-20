import type { CardId } from '../../domain/value-objects/card-id.js';

/** Supplies the identity of each new card. */
export interface IdGenerator {
  nextCardId(): CardId;
}
