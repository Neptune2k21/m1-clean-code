import type { OwnerId } from '../../domain/value-objects/owner-id.js';

export interface Authenticator {
  /** Returns the verified owner or null if the credential is rejected. */
  authenticate(credential: string): Promise<OwnerId | null>;
}
