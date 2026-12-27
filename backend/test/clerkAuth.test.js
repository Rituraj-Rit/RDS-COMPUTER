import assert from 'node:assert/strict';
import test from 'node:test';
import { getVerifiedPrimaryEmail } from '../src/utils/clerk.js';

test('only the verified primary Clerk email is considered for Admin authorization', () => {
  const user = {
    primaryEmailAddressId: 'primary',
    emailAddresses: [
      { id: 'other', emailAddress: 'admin@example.com', verification: { status: 'verified' } },
      { id: 'primary', emailAddress: ' Admin@Example.com ', verification: { status: 'verified' } }
    ]
  };
  assert.equal(getVerifiedPrimaryEmail(user), 'admin@example.com');
  assert.equal(getVerifiedPrimaryEmail({
    ...user,
    emailAddresses: user.emailAddresses.map((email) => ({
      ...email,
      verification: { status: 'unverified' }
    }))
  }), null);
});
