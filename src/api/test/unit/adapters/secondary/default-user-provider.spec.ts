import { DefaultUserProvider } from '../../../../src/adapters/secondary/default-user-provider.js';

describe('DefaultUserProvider', () => {
  it('always acts for the same single user', () => {
    const users = new DefaultUserProvider();

    expect(users.currentOwnerId().equals(users.currentOwnerId())).toBe(true);
    expect(
      new DefaultUserProvider().currentOwnerId().equals(users.currentOwnerId()),
    ).toBe(true);
  });
});
