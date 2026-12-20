import type { IdGenerator } from '../../../../src/application/ports/id-generator.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';

export class SequentialIdGenerator implements IdGenerator {
  #lastNumber = 0;

  nextCardId(): CardId {
    this.#lastNumber += 1;
    return new CardId(`card-${this.#lastNumber}`);
  }
}
