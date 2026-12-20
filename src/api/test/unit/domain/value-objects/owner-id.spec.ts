import {
  OwnerId,
  InvalidOwnerIdError,
} from '../../../../src/domain/value-objects/owner-id.js';

describe('OwnerId', () => {
  it.each(['3f1c9a52-0d8e-4b7a-9c61-2e5f4a8b7d10', 'owner-1'])(
    'accepts %j',
    (input) => {
      expect(new OwnerId(input).value).toBe(input);
    },
  );

  it.each(['', '   ', '\t\n'])('rejects %j', (input) => {
    expect(() => new OwnerId(input)).toThrow(InvalidOwnerIdError);
  });

  it('is equal to another id with the same value', () => {
    const id = new OwnerId('owner-1');

    expect(id.equals(new OwnerId('owner-1'))).toBe(true);
    expect(id.equals(new OwnerId('owner-2'))).toBe(false);
  });

  it('prevents reassignment of the value', () => {
    const id = new OwnerId('owner-1');
    expect(Reflect.set(id, 'value', 'owner-2')).toBe(false);
    expect(id.value).toBe('owner-1');
  });
});
