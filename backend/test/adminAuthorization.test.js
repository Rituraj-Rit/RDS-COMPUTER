import assert from 'node:assert/strict';
import test from 'node:test';
import { isAssignedAdmin } from '../src/utils/adminAuthorization.js';

test('only the fixed configured email and verified primary email authorize Admin access', () => {
  const allowedSettings = { admin_email: '  RDSComputer44@Gmail.com  ' };
  assert.equal(isAssignedAdmin(allowedSettings, 'rdscomputer44@gmail.com'), true);
  assert.equal(isAssignedAdmin(allowedSettings, 'other@example.com'), false);
  assert.equal(isAssignedAdmin({ admin_email: 'other@example.com' }, 'other@example.com'), false);
  assert.equal(isAssignedAdmin({ admin_email: null }, 'rdscomputer44@gmail.com'), false);
  assert.equal(isAssignedAdmin(allowedSettings, ''), false);
});

test('an email matching neither the fixed policy nor the Supabase setting is rejected', () => {
  assert.equal(isAssignedAdmin(
    { admin_email: 'unrelated@example.com' },
    'other@example.com'
  ), false);
  assert.equal(isAssignedAdmin(null, 'other@example.com'), false);
});
