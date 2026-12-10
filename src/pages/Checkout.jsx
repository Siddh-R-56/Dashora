import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, PackageOpen, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { products } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { getDeliveryFee } from '../utils/cartUtils.js';
import ImageWithFallback from '../components/ImageWithFallback.jsx';
import { apiRequest } from '../services/api.js';
import { useProducts } from '../context/ProductContext.jsx';

export default function Checkout() {
  const { items, subtotal, total, clearCart } = useCart();
  const { products: liveProducts } = useProducts();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!items.length) {
    return (
      <div className="page-shell checkout-page">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to shopping</Link>
        <div className="empty-search checkout-empty">
          <span className="empty-search-icon"><PackageOpen size={25} /></span>
          <h3>Your bag is empty</h3>
          <p>Pick a few favourites and come back when you’re ready.</p>
          <Link className="button button-dark" to="/">Browse Dashora</Link>
        </div>
      </div>
    );
  }

  const deliveryFee = getDeliveryFee(subtotal);

  const placeOrder = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const phone = String(formData.get('phone') || '').replace(/\D/g, '');
    const address = String(formData.get('address') || '').trim();
    if (name.length < 2) {
      setFormError('Enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (address.length < 8) {
      setFormError('Enter a delivery address with at least 8 characters.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const { order } = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          name,
          phone,
          address,
          items: items.map(({ id, quantity }) => ({ id, quantity })),
        }),
      });
      localStorage.setItem('dashora-last-order-v1', JSON.stringify(order));
      clearCart();
      navigate('/order-confirmation', { state: { order } });
    } catch (requestError) {
      setFormError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell checkout-page">
      <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="checkout-title"><span className="eyebrow">ALMOST AT YOUR DOOR</span><h1>One last <em>little thing.</em></h1><p>Just the essentials, and we’ll get your good stuff moving.</p></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={placeOrder}>
          <section className="checkout-panel">
            <div className="checkout-step"><span>01</span><div><h2>Your details</h2><p>Who should we say hello to?</p></div></div>
            <label className="form-field">Full name<input name="name" type="text" placeholder="e.g. Aanya Sharma" minLength="2" maxLength="70" required /></label>
            <label className="form-field">Mobile number<div className="phone-input"><span>+91</span><input name="phone" type="tel" inputMode="numeric" placeholder="10-digit number" maxLength="14" required /></div></label>
            <label className="form-field">Delivery address<textarea name="address" placeholder="Flat / house, street, landmark" minLength="8" maxLength="220" required /></label>
          </section>
          <section className="demo-notice"><ShieldCheck size={19} /><div><strong>Safe, simple demo checkout</strong><p>No payment is collected and no real delivery is created.</p></div></section>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="button button-lime place-order-button" type="submit" disabled={submitting}>{submitting ? 'Placing order…' : 'Place demo order'} {!submitting && <ArrowRight size={17} />}</button>
        </form>

        <aside className="order-summary">
          <div className="summary-title"><h2>Your little haul</h2><span>{items.reduce((count, item) => count + item.quantity, 0)} items</span></div>
          <div className="summary-products">{items.map((item) => {
            const product = liveProducts.find((entry) => entry.id === item.id) || products.find((entry) => entry.id === item.id);
            return product ? <div className="summary-product" key={item.id}><ImageWithFallback src={product.image} alt="" /><span><strong>{product.name}</strong><small>{item.quantity} × {formatCurrency(product.price)}</small></span><b>{formatCurrency(product.price * item.quantity)}</b></div> : null;
          })}</div>
          <div className="summary-lines"><div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div><div><span>Delivery</span><span>{deliveryFee ? formatCurrency(deliveryFee) : <b className="free-label">FREE</b>}</span></div><div className="summary-total"><strong>Total to pay</strong><strong>{formatCurrency(total)}</strong></div></div>
          <div className="delivery-estimate"><span><Clock3 size={17} /></span><div><strong>At your door in 10 minutes</strong><small>Estimated, for demo purposes</small></div><CheckCircle2 size={16} /></div>
        </aside>
      </div>
    </div>
  );
}
