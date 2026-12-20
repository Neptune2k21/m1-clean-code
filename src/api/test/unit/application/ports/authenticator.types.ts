import { expectTypeOf } from 'vitest';
import type { Authenticator } from '../../../../src/application/ports/authenticator.js';
import type { CardId } from '../../../../src/domain/value-objects/card-id.js';
import type { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';

type Authenticate = Authenticator['authenticate'];

expectTypeOf<Authenticate>().toEqualTypeOf<
  (credential: string) => Promise<OwnerId | null>
>();

type Identity = Awaited<ReturnType<Authenticate>>;
// @ts-expect-error A card id cannot represent an authenticated owner.
expectTypeOf<CardId>().toMatchTypeOf<Identity>();
