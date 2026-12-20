import {
  Tag,
  InvalidTagError,
} from '../../../../src/domain/value-objects/tag.js';

describe('Tag', () => {
  it.each([
    ['api', 'api'],
    ['  Clean Code  ', 'Clean Code'],
  ])('normalizes %j to %j', (input, expected) => {
    expect(new Tag(input).value).toBe(expected);
  });

  it.each(['', '   ', '\t\n'])('rejects %s', (input) => {
    expect(() => new Tag(input)).toThrow(InvalidTagError);
  });

  it('prevents reassignment of the value', () => {
    const object = new Tag('api');
    expect(Reflect.set(object, 'value', null)).toBe(false);
    expect(object.value).toBe('api');
  });
});
