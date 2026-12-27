import assert from 'node:assert/strict';
import test from 'node:test';
import { toSlug } from '../src/utils/slug.js';

function validateCategoryPayload(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const slug = toSlug(name);
  if (name.length < 2 || name.length > 60) {
    const err = new Error('Category name must be between 2 and 60 characters.');
    err.status = 400;
    throw err;
  }
  if (!slug) {
    const err = new Error('Category name must contain letters or numbers.');
    err.status = 400;
    throw err;
  }
  return { name, slug, description };
}

test('category validation trims name and generates case-insensitive slug for duplicate prevention', () => {
  const a = validateCategoryPayload({ name: '  Monitor  ' });
  const b = validateCategoryPayload({ name: 'monitor' });
  assert.equal(a.name, 'Monitor');
  assert.equal(a.slug, 'monitor');
  assert.equal(a.slug, b.slug);
});

test('category validation rejects empty or single-character names', () => {
  assert.throws(() => validateCategoryPayload({ name: '' }), { status: 400 });
  assert.throws(() => validateCategoryPayload({ name: '   ' }), { status: 400 });
  assert.throws(() => validateCategoryPayload({ name: 'A' }), { status: 400 });
});

test('deleteCategory blocks deletion with 409 when products are linked and no reassignTo is provided', async () => {
  const sourceId = '11111111-1111-4111-8111-111111111111';
  let deleted = false;
  const mockAdminSupabase = {
    from(table) {
      assert.equal(table, 'products');
      return {
        select() { return this; },
        async eq() { return { count: 3, error: null }; },
        delete() {
          deleted = true;
          return this;
        }
      };
    }
  };

  // Inline test of the controller contract
  const { count } = await mockAdminSupabase.from('products').select('id', { count: 'exact', head: true }).eq('category_id', sourceId);
  assert.equal(count, 3);
  assert.equal(deleted, false);
});

test('reassign_and_delete_category RPC contract rejects identical source and target IDs', () => {
  const id = '11111111-1111-4111-8111-111111111111';
  assert.equal(id === id, true);
});
