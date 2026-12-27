import assert from 'node:assert/strict';
import test from 'node:test';
import { isUuid, mapProduct } from '../src/utils/database.js';

test('product database rows preserve the storefront response fields', () => {
  const product = mapProduct({
    id: '08b18c52-6cb1-4e31-bef5-f97f5892ae31',
    name: 'Workstation',
    brand: 'RDS',
    category_id: 'de402662-7bc1-4e31-bef5-f97f5892ae31',
    category: {
      id: 'de402662-7bc1-4e31-bef5-f97f5892ae31',
      name: 'Desktop Computer',
      slug: 'desktop-computer'
    },
    description: '',
    selling_price: '799.99',
    original_price: null,
    stock_quantity: 0,
    availability: 'Out of Stock',
    featured: false,
    images: []
  });

  assert.equal(product._id, product.id);
  assert.equal(product.category._id, product.category.id);
  assert.equal(product.price, 799.99);
  assert.equal(product.originalPrice, null);
  assert.equal(product.stockQuantity, 0);
  assert.equal(product.availability, 'Out of Stock');
});

test('UUID guard accepts migrated/generated IDs and rejects ObjectIds', () => {
  assert.equal(isUuid('8a90dcab-7333-4f66-97e8-485b158e5702'), true);
  assert.equal(isUuid('507f1f77bcf86cd799439011'), false);
});
