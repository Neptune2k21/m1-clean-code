export class InvalidMeasureError extends Error {
  constructor() {
    super('Measure must be a non-negative finite number.');
    this.name = 'InvalidMeasureError';
  }
}

export class Measure {
  readonly value: number;

  constructor(value: number) {
    if (!Number.isFinite(value) || value < 0) {
      throw new InvalidMeasureError();
    }

    this.value = value;
    Object.freeze(this);
  }
}
