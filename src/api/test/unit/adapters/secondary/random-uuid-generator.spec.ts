import { RandomUuidGenerator } from '../../../../src/adapters/secondary/random-uuid-generator.js';

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('RandomUuidGenerator', () => {
  it('gives each card a different UUID', () => {
    const ids = new RandomUuidGenerator();

    const values = Array.from({ length: 50 }, () => ids.nextCardId().value);

    expect(values.every((value) => UUID.test(value))).toBe(true);
    expect(new Set(values).size).toBe(50);
  });
});
