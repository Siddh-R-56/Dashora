import { motion } from 'framer-motion';
import { ArrowRight, Check, Clock3 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { products } from '../data/products.js';
import { formatCurrency } from '../utils/formatCurrency.js';

function getLastOrder() {
  try {
    return JSON.parse(localStorage.getItem('dashora-last-order-v1') || 'null');
  } catch {
    return null;
  }
}

export default function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order || getLastOrder();

  if (!order) {
    return <section className="confirmation-page page-shell"><div className="confirmation-card"><h1>No order to show</h1><p>Your demo order will appear here after checkout.</p><Link className="button button-lime" to="/">Back to Dashora <ArrowRight size={16} /></Link></div></section>;
  }

  return (
    <section className="confirmation-page page-shell">
      <motion.div className="confirmation-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <div className="confirmation-check"><Check size={29} strokeWidth={2.5} /></div>
        <span className="eyebrow">THAT WAS QUICK, RIGHT?</span>
        <h1>Order's <em>in motion.</em></h1>
        <p className="confirmation-intro">Thanks, {order.name || 'neighbour'}! Your demo order is all set. In a real Dashora, your local runner would be on their way.</p>
        <div className="order-id-line"><span>Demo order ID</span><strong>{order.id}</strong></div>
        <div className="confirmation-delivery"><Clock3 size={19} /><span><strong>Estimated delivery: 10 minutes</strong><small>Just for this demo — no delivery is actually scheduled.</small></span></div>
        <div className="confirmation-items">{(order.items || []).map((item) => {
          const product = products.find((entry) => entry.id === item.id);
          const name = item.name || product?.name;
          const price = item.price ?? product?.price;
          return name && price !== undefined ? <div key={item.id}><span>{item.quantity} × {name}</span><strong>{formatCurrency(price * item.quantity)}</strong></div> : null;
        })}</div>
        <div className="confirmation-total"><span>Order total</span><strong>{formatCurrency(order.total || 0)}</strong></div>
        <div className="demo-disclaimer">Demo only · No payment was taken · No real order or delivery was created</div>
        <Link className="button button-dark" to="/">Back to the good stuff <ArrowRight size={16} /></Link>
      </motion.div>
    </section>
  );
}
