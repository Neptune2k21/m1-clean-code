import {
  ModulePath,
  InvalidModulePathError,
} from '../../../../src/domain/value-objects/module-path.js';

describe('ModulePath', () => {
  it.each(['src/MyModule', 'api'])('accepts %j', (input) => {
    expect(new ModulePath(input).value).toBe(input);
  });

  it.each(['', '   ', '\t\n'])('rejects %s', (input) => {
    expect(() => new ModulePath(input)).toThrow(InvalidModulePathError);
  });

  it('prevents reassignment of the value', () => {
    const object = new ModulePath('api');
    expect(Reflect.set(object, 'value', null)).toBe(false);
    expect(object.value).toBe('api');
  });
});
