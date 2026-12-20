import type { OwnerId } from '../../domain/value-objects/owner-id.js';

/**
 * The user the use cases act for. Every card and session belongs to this
 * owner. A single default user stands in until authentication is added; a real
 * provider would read the authenticated user without changing the use cases.
 */
export interface CurrentUserProvider {
  currentOwnerId(): OwnerId;
}
