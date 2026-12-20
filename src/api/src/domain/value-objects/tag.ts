export class InvalidTagError extends Error {
  constructor() {
    super('Tag must not be blank.');
    this.name = 'InvalidTagError';
  }
}

export class Tag {
  readonly value: string;

  constructor(value: string) {
    const normalized = typeof value === 'string' ? value.trim() : '';
    if (normalized === '') {
      throw new InvalidTagError();
    }

    this.value = normalized;
    Object.freeze(this);
  }

  equals(other: Tag): boolean {
    return this.value === other.value;
  }
}
