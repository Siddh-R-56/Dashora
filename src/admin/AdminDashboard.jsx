import { useState } from 'react';
import { ArrowLeft, Box, ClipboardList, LogOut, PackagePlus, RefreshCw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categories } from '../data/categories.js';
import { apiRequest } from '../services/api.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import '../styles/admin.css';

const ADMIN_KEY_STORAGE = 'dashora-admin-key-v1';

const nextOrderStatuses = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['packing', 'cancelled'],
  packing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const emptyProduct = {
  name: '',
  detail: '',
  category: categories[0].id,
  price: '',
  originalPrice: '',
  stock: '0',
  image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=720&q=85',
};

function ProductEditor({ product, onCancel, onSave, saving }) {
  const [values, setValues] = useState(product ? { ...product, originalPrice: product.originalPrice ?? '' } : emptyProduct);
  const update = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({
      ...values,
      price: Number(values.price),
      originalPrice: values.originalPrice === '' ? null : Number(values.originalPrice),
      stock: Number(values.stock),
    });
  };

  return (
    <form className="admin-editor" onSubmit={submit}>
      <div className="admin-editor-heading"><div><span className="eyebrow">{product ? 'CATALOGUE' : 'NEW LISTING'}</span><h2>{product ? 'Edit product' : 'Add a product'}</h2></div><button type="button" className="admin-quiet-button" onClick={onCancel}>Cancel</button></div>
      <div className="admin-form-grid">
        <label>Product name<input name="name" value={values.name} onChange={update} minLength="2" maxLength="90" required /></label>
        <label>Size / detail<input name="detail" value={values.detail} onChange={update} maxLength="60" placeholder="e.g. 500 g" required /></label>
        <label>Category<select name="category" value={values.category} onChange={update}>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
        <label>Selling price (₹)<input name="price" type="number" min="1" max="100000" step="1" value={values.price} onChange={update} required /></label>
        <label>Original price (₹)<input name="originalPrice" type="number" min="1" max="100000" step="1" value={values.originalPrice} onChange={update} placeholder="Optional" /></label>
        {!product && <label>Opening stock<input name="stock" type="number" min="0" max="100000" step="1" value={values.stock} onChange={update} required /></label>}
        <label className="admin-image-field">Unsplash image URL<input name="image" type="url" value={values.image} onChange={update} required /></label>
      </div>
      <button className="button button-dark" type="submit" disabled={saving}>{saving ? 'Saving…' : product ? 'Save changes' : 'Create product'}</button>
    </form>
  );
}

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY_STORAGE) || '');
  const [keyInput, setKeyInput] = useState('');
  const [connected, setConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('catalogue');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [editorProduct, setEditorProduct] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadDashboard = async (key) => {
    const [productResult, orderResult] = await Promise.all([
      apiRequest('/api/admin/products', { adminKey: key }),
      apiRequest('/api/admin/orders', { adminKey: key }),
    ]);
    setProducts(productResult.products);
    setOrders(orderResult.orders);
    setStockDrafts(Object.fromEntries(productResult.products.map((product) => [product.id, String(product.stock)])));
    setAdminKey(key);
    setConnected(true);
    sessionStorage.setItem(ADMIN_KEY_STORAGE, key);
    setError('');
  };

  const connect = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await loadDashboard(keyInput.trim());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setBusy(true);
    setError('');
    try {
      await loadDashboard(adminKey);
      setNotice('Dashboard is up to date.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const runAdminAction = async (action, successMessage) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      await loadDashboard(adminKey);
      setEditorProduct(null);
      setNotice(successMessage);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const saveProduct = (values) => runAdminAction(
    () => editorProduct?.id
      ? apiRequest(`/api/admin/products/${editorProduct.id}`, {
          method: 'PUT',
          adminKey,
          body: JSON.stringify(values),
        })
      : apiRequest('/api/admin/products', {
          method: 'POST',
          adminKey,
          body: JSON.stringify(values),
        }),
    editorProduct?.id ? 'Product changes saved.' : 'Product added to the catalogue.',
  );

  const saveStock = (product) => runAdminAction(
    () => apiRequest(`/api/admin/products/${product.id}/inventory`, {
      method: 'PATCH',
      adminKey,
      body: JSON.stringify({ stock: Number(stockDrafts[product.id]) }),
    }),
    `${product.name} inventory updated.`,
  );

  const updateOrder = (orderId, status) => runAdminAction(
    () => apiRequest(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      adminKey,
      body: JSON.stringify({ status }),
    }),
    `Order ${orderId} updated.`,
  );

  const disconnect = () => {
    sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    setAdminKey('');
    setKeyInput('');
    setConnected(false);
    setProducts([]);
    setOrders([]);
  };

  if (!connected) {
    return (
      <section className="admin-access page-shell">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to storefront</Link>
        <form className="admin-access-card" onSubmit={connect}>
          <span className="admin-access-icon"><ShieldCheck size={24} /></span>
          <span className="eyebrow">DASHORA OPERATIONS</span>
          <h1>Admin sign in</h1>
          <p>Use the local admin access key printed in the API server terminal.</p>
          <label>Admin access key<input type="password" autoComplete="current-password" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} minLength="16" required /></label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Checking key…' : 'Open dashboard'}</button>
          <small>Admin access is local-only and protected separately from customer accounts.</small>
        </form>
      </section>
    );
  }

  const activeProducts = products.filter((product) => product.active);
  const inventoryValue = activeProducts.reduce((total, product) => total + product.price * product.stock, 0);

  return (
    <section className="admin-page page-shell">
      <div className="admin-topline">
        <div><span className="eyebrow">DASHORA OPERATIONS</span><h1>Good morning, <em>operator.</em></h1><p>Keep the neighbourhood stocked and every order moving.</p></div>
        <div className="admin-top-actions"><button type="button" className="admin-quiet-button" onClick={refresh} disabled={busy}><RefreshCw size={15} /> Refresh</button><button type="button" className="admin-quiet-button" onClick={disconnect}><LogOut size={15} /> Sign out</button></div>
      </div>

      <div className="admin-stats">
        <article><span>Active products</span><strong>{activeProducts.length}</strong><small>In the customer catalogue</small></article>
        <article><span>Open orders</span><strong>{orders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).length}</strong><small>{orders.length} total demo orders</small></article>
        <article><span>Items in stock</span><strong>{activeProducts.reduce((total, product) => total + product.stock, 0)}</strong><small>Across active products</small></article>
        <article><span>Inventory retail value</span><strong>{formatCurrency(inventoryValue)}</strong><small>Based on current selling prices</small></article>
      </div>

      <div className="admin-workspace">
        <nav className="admin-tabs" aria-label="Admin sections">
          <button type="button" className={activeTab === 'catalogue' ? 'active' : ''} onClick={() => setActiveTab('catalogue')}><Box size={16} /> Catalogue</button>
          <button type="button" className={activeTab === 'inventory' ? 'active' : ''} onClick={() => setActiveTab('inventory')}><PackagePlus size={16} /> Inventory</button>
          <button type="button" className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}><ClipboardList size={16} /> Orders <span>{orders.length}</span></button>
        </nav>

        {error && <div className="admin-feedback admin-feedback--error" role="alert">{error}</div>}
        {notice && <div className="admin-feedback" role="status">{notice}</div>}

        {activeTab === 'catalogue' && (
          <div className="admin-panel">
            {editorProduct !== null ? (
              <ProductEditor product={editorProduct?.id ? editorProduct : null} onCancel={() => setEditorProduct(null)} onSave={saveProduct} saving={busy} />
            ) : (
              <>
                <div className="admin-panel-heading"><div><h2>Product catalogue</h2><p>Manage the products customers see in store.</p></div><button className="button button-dark" type="button" onClick={() => setEditorProduct({})}><PackagePlus size={16} /> Add product</button></div>
                <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>
                  {products.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.image} alt="" /><span><strong>{product.name}</strong><small>{product.detail}</small></span></div></td><td>{categories.find((category) => category.id === product.category)?.name || product.category}</td><td>{formatCurrency(product.price)}</td><td>{product.stock}</td><td><span className={`admin-status ${product.active ? 'is-active' : 'is-muted'}`}>{product.active ? 'Live' : 'Hidden'}</span></td><td><div className="admin-row-actions"><button type="button" onClick={() => setEditorProduct(product)}>Edit</button><button type="button" onClick={() => runAdminAction(() => apiRequest(`/api/admin/products/${product.id}`, { method: product.active ? 'DELETE' : 'PUT', adminKey, ...(product.active ? {} : { body: JSON.stringify({ active: true }) }) }), product.active ? 'Product hidden from storefront.' : 'Product restored to storefront.')}>{product.active ? 'Hide' : 'Restore'}</button></div></td></tr>)}
                </tbody></table></div>
              </>
            )}
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Inventory levels</h2><p>Set available stock. Sold-out products can’t be ordered.</p></div></div>
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Available</th><th>Stock status</th><th>Action</th></tr></thead><tbody>
              {activeProducts.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.image} alt="" /><span><strong>{product.name}</strong><small>{product.detail}</small></span></div></td><td>{categories.find((category) => category.id === product.category)?.name || product.category}</td><td><input className="stock-input" type="number" min="0" max="100000" step="1" aria-label={`Stock for ${product.name}`} value={stockDrafts[product.id] ?? product.stock} onChange={(event) => setStockDrafts((current) => ({ ...current, [product.id]: event.target.value }))} /></td><td><span className={`admin-status ${product.stock > 0 ? 'is-active' : 'is-low'}`}>{product.stock > 0 ? product.stock < 5 ? 'Running low' : 'In stock' : 'Sold out'}</span></td><td><button className="admin-save-stock" type="button" disabled={busy || Number(stockDrafts[product.id]) === product.stock} onClick={() => saveStock(product)}>Save stock</button></td></tr>)}
            </tbody></table></div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="admin-panel">
            <div className="admin-panel-heading"><div><h2>Customer orders</h2><p>Review demo orders and move them through fulfilment.</p></div></div>
            {orders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer & address</th><th>Items</th><th>Total</th><th>Status</th><th>Update</th></tr></thead><tbody>
              {orders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong><small className="admin-date">{new Date(order.placedAt).toLocaleString()}</small></td><td><strong>{order.name}</strong><small className="admin-address">{order.address}</small><small className="admin-address">{order.phone}</small></td><td>{order.items.reduce((count, item) => count + item.quantity, 0)} items</td><td>{formatCurrency(order.total)}</td><td><span className={`admin-status status-${order.status}`}>{order.status.replaceAll('_', ' ')}</span></td><td><select aria-label={`Update status for ${order.id}`} value={order.status} disabled={busy || !nextOrderStatuses[order.status].length} onChange={(event) => updateOrder(order.id, event.target.value)}><option value={order.status}>{order.status.replaceAll('_', ' ')}</option>{nextOrderStatuses[order.status].map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></td></tr>)}
            </tbody></table></div> : <div className="admin-empty"><ClipboardList size={26} /><h3>No orders yet</h3><p>Demo checkouts will appear here as soon as a customer places one.</p></div>}
          </div>
        )}
      </div>
      <div className="admin-footnote"><ShieldCheck size={14} /> Demo operations only. No payment or real-world delivery is processed.</div>
    </section>
  );
}
