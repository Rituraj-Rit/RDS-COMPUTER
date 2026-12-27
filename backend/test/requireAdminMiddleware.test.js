import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequireAdmin } from '../src/middleware/requireAdminFactory.js';

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

function mockDb(adminRow) {
  return {
    from(table) {
      assert.equal(table, 'admin_settings');
      return {
        select() { return this; },
        eq() { return this; },
        async maybeSingle() {
          return { data: adminRow, error: null };
        }
      };
    }
  };
}

test('returns 401 when Clerk session is missing or unauthenticated', async () => {
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: false, userId: null })
  });
  const req = { get: () => '' };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('returns 401 when Authorization Bearer header is missing', async () => {
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: true, userId: 'user_123' })
  });
  const req = { get: () => '' };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('returns 403 when Clerk primary email is unverified', async () => {
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: true, userId: 'user_123' }),
    clerk: {
      users: {
        async getUser() {
          return {
            primaryEmailAddressId: 'em_1',
            emailAddresses: [
              { id: 'em_1', emailAddress: 'rdscomputer44@gmail.com', verification: { status: 'unverified' } }
            ]
          };
        }
      }
    },
    db: mockDb({ id: 1, admin_email: 'rdscomputer44@gmail.com' })
  });
  const req = { get: (name) => (name.toLowerCase() === 'authorization' ? 'Bearer tok' : '') };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test('returns 403 for any email other than rdscomputer44@gmail.com', async () => {
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: true, userId: 'user_456' }),
    clerk: {
      users: {
        async getUser() {
          return {
            primaryEmailAddressId: 'em_1',
            emailAddresses: [
              { id: 'em_1', emailAddress: 'intruder@gmail.com', verification: { status: 'verified' } }
            ]
          };
        }
      }
    },
    db: mockDb({ id: 1, admin_email: 'rdscomputer44@gmail.com' })
  });
  const req = {
    get: (name) => (name.toLowerCase() === 'authorization' ? 'Bearer tok' : ''),
    body: { email: 'rdscomputer44@gmail.com', role: 'admin' }
  };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test('returns 403 when admin_settings row is missing in Supabase', async () => {
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: true, userId: 'user_admin' }),
    clerk: {
      users: {
        async getUser() {
          return {
            primaryEmailAddressId: 'em_1',
            emailAddresses: [
              { id: 'em_1', emailAddress: 'rdscomputer44@gmail.com', verification: { status: 'verified' } }
            ]
          };
        }
      }
    },
    db: mockDb(null)
  });
  const req = { get: (name) => (name.toLowerCase() === 'authorization' ? 'Bearer tok' : '') };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test('authorizes rdscomputer44@gmail.com when verified in Clerk and matched in Supabase', async () => {
  const adminRow = { id: 1, admin_email: 'rdscomputer44@gmail.com', created_at: '2026-12-27T00:00:00Z' };
  const db = mockDb(adminRow);
  const middleware = createRequireAdmin({
    getAuthFn: () => ({ isAuthenticated: true, userId: 'user_admin' }),
    clerk: {
      users: {
        async getUser() {
          return {
            primaryEmailAddressId: 'em_1',
            emailAddresses: [
              { id: 'em_1', emailAddress: '  RDSComputer44@Gmail.com ', verification: { status: 'verified' } }
            ]
          };
        }
      }
    },
    db
  });
  const req = { get: (name) => (name.toLowerCase() === 'authorization' ? 'Bearer tok' : '') };
  const res = mockRes();
  let nextCalled = false;

  await middleware(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(req.admin, adminRow);
  assert.equal(req.adminSupabase, db);
});
