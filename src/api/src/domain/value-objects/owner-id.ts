export class InvalidOwnerIdError extends Error {
  constructor() {
    super('Owner id must not be blank.');
    this.name = 'InvalidOwnerIdError';
  }
}

export class OwnerId {
  /** Type-only brand making ids nominal: TypeScript rejects an OwnerId where another id is expected. */
  // oxlint-disable-next-line no-unused-private-class-members
  declare private readonly brand: 'OwnerId';

  readonly value: string;

  constructor(value: string) {
    if (value.trim() === '') {
      throw new InvalidOwnerIdError();
    }

    this.value = value;
    Object.freeze(this);
  }

  equals(other: OwnerId): boolean {
    return this.value === other.value;
  }
}
