import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createApp } from './app.js';
import { createCommerceStore } from './commerceStore.js';

test('catalogue, inventory and order API protects admin actions and persists changes', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'dashora-api-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));

  const storePath = join(directory, 'commerce-store.json');
  const store = createCommerceStore(storePath);
  const server = createServer(createApp({ adminKey: 'test-admin-key-at-least-16', store }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const adminKey = 'test-admin-key-at-least-16';

  const request = async (path, { admin = false, ...options } = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'content-type': 'application/json' } : {}),
        ...(admin ? { 'x-admin-key': adminKey } : {}),
        ...options.headers,
      },
    });
    return { status: response.status, body: await response.json() };
  };

  const catalogue = await request('/api/products?category=fruits');
  assert.equal(catalogue.status, 200);
  assert.ok(catalogue.body.products.length > 0);
  assert.ok(catalogue.body.products.every((product) => product.category === 'fruits'));

  const unauthorized = await request('/api/admin/products');
  assert.equal(unauthorized.status, 401);

  const newProduct = await request('/api/admin/products', {
    method: 'POST',
    admin: true,
    body: JSON.stringify({
      name: 'Test Pears',
      detail: '3 pieces',
      category: 'fruits',
      price: 75,
      originalPrice: 90,
      stock: 5,
      image: 'https://images.unsplash.com/photo-1519996529931-28324d4a2d7a',
    }),
  });
  assert.equal(newProduct.status, 201);
  assert.equal(newProduct.body.product.stock, 5);
  const productId = newProduct.body.product.id;

  const invalidStock = await request(`/api/admin/products/${productId}/inventory`, {
    method: 'PATCH',
    admin: true,
    body: JSON.stringify({ stock: -1 }),
  });
  assert.equal(invalidStock.status, 400);

  const stockUpdate = await request(`/api/admin/products/${productId}/inventory`, {
    method: 'PATCH',
    admin: true,
    body: JSON.stringify({ stock: 8 }),
  });
  assert.equal(stockUpdate.body.product.stock, 8);

  const unavailableOrder = await request('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Neighbour',
      phone: '9876543210',
      address: '22 Test Road, Bengaluru',
      items: [{ id: productId, quantity: 9 }],
    }),
  });
  assert.equal(unavailableOrder.status, 400);
  assert.equal(store.getProduct(productId).stock, 8);

  const duplicateOrderItems = await request('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Neighbour',
      phone: '9876543210',
      address: '22 Test Road, Bengaluru',
      items: [{ id: productId, quantity: 1 }, { id: productId, quantity: 2 }],
    }),
  });
  assert.equal(duplicateOrderItems.status, 201);
  assert.equal(duplicateOrderItems.body.order.items.length, 1);
  assert.equal(duplicateOrderItems.body.order.items[0].quantity, 3);
  assert.equal(duplicateOrderItems.body.order.subtotal, 225);
  assert.equal(duplicateOrderItems.body.order.deliveryFee, 25);
  assert.equal(store.getProduct(productId).stock, 5);

  const invalidOrder = await request('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Neighbour',
      phone: '12345',
      address: '22 Test Road, Bengaluru',
      items: [{ id: productId, quantity: 1 }],
    }),
  });
  assert.equal(invalidOrder.status, 400);

  const orderId = duplicateOrderItems.body.order.id;
  const invalidTransition = await request(`/api/admin/orders/${orderId}`, {
    method: 'PATCH',
    admin: true,
    body: JSON.stringify({ status: 'delivered' }),
  });
  assert.equal(invalidTransition.status, 400);

  const confirmOrder = await request(`/api/admin/orders/${orderId}`, {
    method: 'PATCH',
    admin: true,
    body: JSON.stringify({ status: 'confirmed' }),
  });
  assert.equal(confirmOrder.body.order.status, 'confirmed');
  const cancelOrder = await request(`/api/admin/orders/${orderId}`, {
    method: 'PATCH',
    admin: true,
    body: JSON.stringify({ status: 'cancelled' }),
  });
  assert.equal(cancelOrder.body.order.status, 'cancelled');
  assert.equal(store.getProduct(productId).stock, 8);

  const deactivate = await request(`/api/admin/products/${productId}`, {
    method: 'DELETE',
    admin: true,
  });
  assert.equal(deactivate.body.product.active, false);
  assert.equal((await request(`/api/products/${productId}`)).status, 404);
  assert.equal((await request('/api/admin/products', { admin: true })).body.products.find((product) => product.id === productId).active, false);

  const persistedStore = createCommerceStore(storePath);
  assert.equal(persistedStore.listOrders()[0].status, 'cancelled');
  assert.equal(persistedStore.getProduct(productId).stock, 8);
});
