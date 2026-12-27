import { normalizeEmail } from './adminAuthorization.js';

export function getVerifiedPrimaryEmail(user) {
  const primaryEmail = Array.isArray(user?.emailAddresses)
    ? user.emailAddresses.find((email) => email.id === user.primaryEmailAddressId)
    : null;

  if (primaryEmail?.verification?.status !== 'verified') return null;
  return normalizeEmail(primaryEmail.emailAddress) || null;
}
