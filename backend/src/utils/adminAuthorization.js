export const FIXED_ADMIN_EMAIL = 'rdscomputer44@gmail.com';

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isAssignedAdmin(adminSettings, verifiedPrimaryEmail) {
  const configuredEmail = normalizeEmail(adminSettings?.admin_email);
  const verifiedEmail = normalizeEmail(verifiedPrimaryEmail);
  return configuredEmail === FIXED_ADMIN_EMAIL
    && verifiedEmail === FIXED_ADMIN_EMAIL
    && configuredEmail === verifiedEmail;
}
