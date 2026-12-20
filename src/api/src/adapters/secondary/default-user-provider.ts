import type { CurrentUserProvider } from '../../application/ports/current-user-provider.js';
import { OwnerId } from '../../domain/value-objects/owner-id.js';


export class DefaultUserProvider implements CurrentUserProvider {
  readonly #ownerId = new OwnerId('default-user');

  currentOwnerId(): OwnerId {
    return this.#ownerId;
  }
}
