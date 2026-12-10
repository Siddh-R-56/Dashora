import { timingSafeEqual } from 'node:crypto';
import express from 'express';
import { createCommerceStore } from './commerceStore.js';

function isValidAdminKey(candidate, expected) {
  if (typeof candidate !== 'string') return false;
  const provided = Buffer.from(candidate);
  const configured = Buffer.from(expected);
  return provided.length === configured.length && timingSafeEqual(provided, configured);
}

function sendValidationError(response, error) {
  response.status(400).json({ error: error.message });
}

function requireJsonObject(request, response, next) {
  if (!request.body || typeof request.body !== 'object' || Array.isArray(request.body)) {
    return response.status(400).json({ error: 'Request body must be a JSON object.' });
  }
  return next();
}

export function createApp({ adminKey, store = createCommerceStore() }) {
  if (!adminKey || adminKey.length < 16) {
    throw new Error('DASHORA_ADMIN_KEY must be configured with at least 16 characters.');
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/products', (request, response) => {
    const { category, search } = request.query;
    response.json({ products: store.listProducts({ category, search }) });
  });

  app.get('/api/products/:id', (request, response) => {
    const product = store.getProduct(request.params.id);
    if (!product || !product.active) return response.status(404).json({ error: 'Product not found.' });
    return response.json({ product });
  });

  app.post('/api/orders', requireJsonObject, (request, response) => {
    try {
      return response.status(201).json({ order: store.createOrder(request.body) });
    } catch (error) {
      return sendValidationError(response, error);
    }
  });

  app.use('/api/admin', (request, response, next) => {
    if (!isValidAdminKey(request.get('x-admin-key'), adminKey)) {
      return response.status(401).json({ error: 'Valid admin access key required.' });
    }
    return next();
  });

  app.get('/api/admin/orders', (_request, response) => {
    response.json({ orders: store.listOrders() });
  });

  app.get('/api/admin/products', (_request, response) => {
    response.json({ products: store.listProducts({ includeInactive: true }) });
  });

  app.patch('/api/admin/orders/:id', requireJsonObject, (request, response) => {
    try {
      const order = store.updateOrderStatus(request.params.id, request.body.status);
      if (!order) return response.status(404).json({ error: 'Order not found.' });
      return response.json({ order });
    } catch (error) {
      return sendValidationError(response, error);
    }
  });

  app.post('/api/admin/products', requireJsonObject, (request, response) => {
    try {
      return response.status(201).json({ product: store.createProduct(request.body) });
    } catch (error) {
      return sendValidationError(response, error);
    }
  });

  app.put('/api/admin/products/:id', requireJsonObject, (request, response) => {
    try {
      const product = store.updateProduct(request.params.id, request.body);
      if (!product) return response.status(404).json({ error: 'Product not found.' });
      return response.json({ product });
    } catch (error) {
      return sendValidationError(response, error);
    }
  });

  app.patch('/api/admin/products/:id/inventory', requireJsonObject, (request, response) => {
    try {
      const product = store.updateInventory(request.params.id, request.body.stock);
      if (!product) return response.status(404).json({ error: 'Product not found.' });
      return response.json({ product });
    } catch (error) {
      return sendValidationError(response, error);
    }
  });

  app.delete('/api/admin/products/:id', (request, response) => {
    const product = store.deactivateProduct(request.params.id);
    if (!product) return response.status(404).json({ error: 'Product not found.' });
    return response.json({ product });
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'API route not found.' });
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'Request body must be valid JSON.' });
    }
    console.error('Unhandled API error:', error);
    return response.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  return app;
}
