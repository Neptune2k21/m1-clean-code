export class InvalidCardIdError extends Error {
  constructor() {
    super('Card id must not be blank.');
    this.name = 'InvalidCardIdError';
  }
}

export class CardId {
  /** Type-only brand making ids nominal: TypeScript rejects a CardId where another id is expected. */
  // oxlint-disable-next-line no-unused-private-class-members
  declare private readonly brand: 'CardId';

  readonly value: string;

  constructor(value: string) {
    if (value.trim() === '') {
      throw new InvalidCardIdError();
    }

    this.value = value;
    Object.freeze(this);
  }

  equals(other: CardId): boolean {
    return this.value === other.value;
  }
}
