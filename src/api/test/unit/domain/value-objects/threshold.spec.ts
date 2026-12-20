import {
  Threshold,
  InvalidThresholdError,
} from '../../../../src/domain/value-objects/threshold.js';

describe('Threshold', () => {
  it.each([0.01, 7, 10])('accepts %j', (input) => {
    expect(new Threshold(input).value).toBe(input);
  });

  it.each([0, -1, NaN, Infinity, -Infinity])('rejects %s', (input) => {
    expect(() => new Threshold(input)).toThrow(InvalidThresholdError);
  });

  it('prevents reassignment of the value', () => {
    const object = new Threshold(7);
    expect(Reflect.set(object, 'value', null)).toBe(false);
    expect(object.value).toBe(7);
  });
});
