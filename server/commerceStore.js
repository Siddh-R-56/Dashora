import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { categories } from '../src/data/categories.js';
import { products as seedProducts } from '../src/data/products.js';

const ORDER_STATUSES = [
  'placed',
  'confirmed',
  'packing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const NEXT_ORDER_STATUSES = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packing', 'cancelled'],
  packing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const categoryIds = new Set(categories.map((category) => category.id));

function createSeedState() {
  return {
    products: seedProducts.map((product) => ({
      ...product,
      stock: 10,
      active: true,
    })),
    orders: [],
  };
}

function readState(filePath) {
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.orders)) {
      throw new Error('Commerce data must contain product and order arrays.');
    }
    return parsed;
  } catch (error) {
    if (error.code === 'ENOENT') return createSeedState();
    throw error;
  }
}

function writeState(filePath, state) {
  mkdirSync(dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${process.pid}.tmp`;
  writeFileSync(temporaryPath, JSON.stringify(state, null, 2), 'utf8');
  renameSync(temporaryPath, filePath);
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function cleanProductInput(input, existing = {}) {
  const name = typeof input.name === 'string' ? input.name.trim() : existing.name;
  const detail = typeof input.detail === 'string' ? input.detail.trim() : existing.detail;
  const category = input.category ?? existing.category;
  const price = input.price ?? existing.price;
  const originalPrice = input.originalPrice === null
    ? undefined
    : input.originalPrice ?? existing.originalPrice;
  const image = typeof input.image === 'string' ? input.image.trim() : existing.image;

  if (typeof name !== 'string' || name.length < 2 || name.length > 90) {
    throw new Error('Product name must be between 2 and 90 characters.');
  }
  if (typeof detail !== 'string' || detail.length < 1 || detail.length > 60) {
    throw new Error('Product size or detail must be between 1 and 60 characters.');
  }
  if (!categoryIds.has(category)) throw new Error('Choose a valid product category.');
  if (!Number.isInteger(price) || price < 1 || price > 100000) {
    throw new Error('Price must be a whole number between ₹1 and ₹100,000.');
  }
  if (
    originalPrice !== undefined &&
    (!Number.isInteger(originalPrice) || originalPrice <= price || originalPrice > 100000)
  ) {
    throw new Error('Original price must be greater than the selling price.');
  }
  if (
    typeof image !== 'string' ||
    image.length > 500 ||
    !/^https:\/\/images\.unsplash\.com\/[\w-]+/.test(image)
  ) {
    throw new Error('Use a valid Unsplash HTTPS product image URL.');
  }

  return {
    name,
    detail,
    category,
    price,
    ...(originalPrice === undefined ? {} : { originalPrice }),
    image,
  };
}

function validateStock(stock) {
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
    throw new Error('Stock must be a whole number between 0 and 100,000.');
  }
}

function getDeliveryFee(subtotal) {
  return subtotal === 0 || subtotal >= 299 ? 0 : 25;
}

export function createCommerceStore(filePath = resolve('server/data/commerce-store.json')) {
  let state = readState(filePath);

  function persist(nextState) {
    writeState(filePath, nextState);
    state = nextState;
  }

  return {
    listProducts({ category, search, includeInactive = false } = {}) {
      const normalizedSearch = search?.trim().toLowerCase() || '';
      return state.products.filter((product) => {
        if (!includeInactive && !product.active) return false;
        if (category && product.category !== category) return false;
        if (
          normalizedSearch &&
          !`${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(normalizedSearch)
        ) {
          return false;
        }
        return true;
      });
    },

    getProduct(id) {
      return state.products.find((product) => product.id === id) || null;
    },

    createProduct(input) {
      const product = cleanProductInput(input);
      const baseId = slugify(product.name) || 'product';
      let id = baseId;
      let suffix = 2;
      while (state.products.some((entry) => entry.id === id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }

      const created = {
        id,
        ...product,
        stock: input.stock ?? 0,
        active: true,
      };
      validateStock(created.stock);
      persist({ ...state, products: [...state.products, created] });
      return created;
    },

    updateProduct(id, input) {
      const current = state.products.find((product) => product.id === id);
      if (!current) return null;
      const updated = {
        ...current,
        ...cleanProductInput(input, current),
        ...(typeof input.active === 'boolean' ? { active: input.active } : {}),
      };
      persist({
        ...state,
        products: state.products.map((product) => (product.id === id ? updated : product)),
      });
      return updated;
    },

    updateInventory(id, stock) {
      validateStock(stock);
      const current = state.products.find((product) => product.id === id);
      if (!current) return null;
      const updated = { ...current, stock };
      persist({
        ...state,
        products: state.products.map((product) => (product.id === id ? updated : product)),
      });
      return updated;
    },

    deactivateProduct(id) {
      const current = state.products.find((product) => product.id === id);
      if (!current) return null;
      const updated = { ...current, active: false };
      persist({
        ...state,
        products: state.products.map((product) => (product.id === id ? updated : product)),
      });
      return updated;
    },

    createOrder(input) {
      if (typeof input.name !== 'string' || input.name.trim().length < 2 || input.name.trim().length > 70) {
        throw new Error('Enter a name between 2 and 70 characters.');
      }
      const phone = typeof input.phone === 'string' ? input.phone.replace(/\D/g, '') : '';
      if (!/^[6-9]\d{9}$/.test(phone)) throw new Error('Enter a valid 10-digit Indian mobile number.');
      if (
        typeof input.address !== 'string' ||
        input.address.trim().length < 8 ||
        input.address.trim().length > 220
      ) {
        throw new Error('Enter an address between 8 and 220 characters.');
      }
      if (!Array.isArray(input.items) || input.items.length < 1 || input.items.length > 50) {
        throw new Error('An order must contain between 1 and 50 product lines.');
      }

      const requestedById = new Map();
      input.items.forEach((item) => {
        if (
          !item ||
          typeof item.id !== 'string' ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99
        ) {
          throw new Error('Each order item must have a valid product and quantity.');
        }
        const product = state.products.find((entry) => entry.id === item.id && entry.active);
        if (!product) throw new Error(`Product "${item.id}" is not available.`);
        const existing = requestedById.get(product.id);
        const quantity = (existing?.quantity || 0) + item.quantity;
        if (quantity > 99) throw new Error('A product quantity cannot exceed 99 per order.');
        requestedById.set(product.id, {
          id: product.id,
          name: product.name,
          detail: product.detail,
          image: product.image,
          price: product.price,
          quantity,
        });
      });
      const requestedItems = [...requestedById.values()];
      for (const item of requestedItems) {
        const product = state.products.find((entry) => entry.id === item.id);
        if (product.stock < item.quantity) {
          throw new Error(`${product.name} has only ${product.stock} left in stock.`);
        }
      }

      const subtotal = requestedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryFee = getDeliveryFee(subtotal);
      const order = {
        id: `DA-${randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()}`,
        name: input.name.trim(),
        phone,
        address: input.address.trim(),
        items: requestedItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: 'placed',
        placedAt: new Date().toISOString(),
      };

      const products = state.products.map((product) => {
        const ordered = requestedItems.find((item) => item.id === product.id);
        return ordered ? { ...product, stock: product.stock - ordered.quantity } : product;
      });
      persist({ products, orders: [order, ...state.orders] });
      return order;
    },

    listOrders() {
      return state.orders;
    },

    updateOrderStatus(id, status) {
      if (!ORDER_STATUSES.includes(status)) throw new Error('Choose a valid order status.');
      const order = state.orders.find((entry) => entry.id === id);
      if (!order) return null;
      if (!NEXT_ORDER_STATUSES[order.status].includes(status)) {
        throw new Error(`An order cannot move from ${order.status} to ${status}.`);
      }

      const products = status === 'cancelled'
        ? state.products.map((product) => {
            const ordered = order.items.find((item) => item.id === product.id);
            return ordered ? { ...product, stock: product.stock + ordered.quantity } : product;
          })
        : state.products;
      const updated = { ...order, status, updatedAt: new Date().toISOString() };
      persist({
        products,
        orders: state.orders.map((entry) => (entry.id === id ? updated : entry)),
      });
      return updated;
    },
  };
}
