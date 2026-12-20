import type { CurrentUserProvider } from '../../application/ports/current-user-provider.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';

export class DefaultUserProvider implements CurrentUserProvider {
  constructor(private readonly ownerId: OwnerId) {}

  currentOwnerId(): OwnerId {
    return this.ownerId;
  }
}
