import {
  Measure,
  InvalidMeasureError,
} from '../../../../src/domain/value-objects/measure.js';

describe('Measure', () => {
  it.each([0, 8.4, 10])('accepts %j', (input) => {
    expect(new Measure(input).value).toBe(input);
  });

  it.each([-1, NaN, Infinity, -Infinity])('rejects %s', (input) => {
    expect(() => new Measure(input)).toThrow(InvalidMeasureError);
  });

  it('prevents reassignment of the value', () => {
    const object = new Measure(0);
    expect(Reflect.set(object, 'value', null)).toBe(false);
    expect(object.value).toBe(0);
  });
});
