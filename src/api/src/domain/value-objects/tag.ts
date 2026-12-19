export class InvalidTagError extends Error {
  constructor() {
    super('Tag must not be blank.');
    this.name = 'InvalidTagError';
  }
}

export class Tag {
  readonly value: string;

  constructor(value: string) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new InvalidTagError();
    }

    this.value = value.trim();
    Object.freeze(this);
  }
}
