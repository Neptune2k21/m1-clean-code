import {
  CardId,
  InvalidCardIdError,
} from '../../../../src/domain/value-objects/card-id.js';

describe('CardId', () => {
  it.each(['3f1c9a52-0d8e-4b7a-9c61-2e5f4a8b7d10', 'card-1'])(
    'accepts %j',
    (input) => {
      expect(new CardId(input).value).toBe(input);
    },
  );

  it.each(['', '   ', '\t\n'])('rejects %j', (input) => {
    expect(() => new CardId(input)).toThrow(InvalidCardIdError);
  });

  it('is equal to another id with the same value', () => {
    const id = new CardId('card-1');

    expect(id.equals(new CardId('card-1'))).toBe(true);
    expect(id.equals(new CardId('card-2'))).toBe(false);
  });

  it('prevents reassignment of the value', () => {
    const id = new CardId('card-1');
    expect(Reflect.set(id, 'value', 'card-2')).toBe(false);
    expect(id.value).toBe('card-1');
  });
});
