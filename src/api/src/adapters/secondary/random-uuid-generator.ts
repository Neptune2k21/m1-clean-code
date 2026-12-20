import { randomUUID } from 'node:crypto';
import type { IdGenerator } from '../../application/ports/id-generator.js';
import { CardId } from '../../domain/value-objects/card-id.js';

export class RandomUuidGenerator implements IdGenerator {
  nextCardId(): CardId {
    return new CardId(randomUUID());
  }
}
