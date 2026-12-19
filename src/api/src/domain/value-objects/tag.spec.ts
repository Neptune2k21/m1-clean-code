import { Tag, InvalidTagError } from './tag.js';

describe('Tag', () => {
  it.each(['api', '  Clean Code  '])('accepts %j', (input) => {
    expect(new Tag(input).value).toBe(input === 'api' ? 'api' : 'Clean Code');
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
