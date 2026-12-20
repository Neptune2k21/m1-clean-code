import type { CurrentUserProvider } from '../../../../src/application/ports/current-user-provider.js';
import type { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';


export class FixedUserProvider implements CurrentUserProvider {
  constructor(private readonly ownerId: OwnerId) {}

  currentOwnerId(): OwnerId {
    return this.ownerId;
  }
}
