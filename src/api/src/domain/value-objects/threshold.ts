export class InvalidThresholdError extends Error {
  constructor() {
    super('Threshold must be a positive finite number.');
    this.name = 'InvalidThresholdError';
  }
}

export class Threshold {
  readonly value: number;

  constructor(value: number) {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidThresholdError();
    }

    this.value = value;
    Object.freeze(this);
  }
}
