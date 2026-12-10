import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import { getDeliveryFee } from '../utils/cartUtils.js';
import CartItem from './CartItem.jsx';

export default function CartDrawer({ open, onClose }) {
  const { items, subtotal, total, count } = useCart();
  const { products: liveProducts } = useProducts();
  const deliveryFee = getDeliveryFee(subtotal);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-backdrop" type="button" aria-label="Close cart" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
            <div className="drawer-header">
              <div><span className="eyebrow">YOUR GOOD STUFF</span><h2 id="cart-title">Your bag <span>({count})</span></h2></div>
              <button className="drawer-close" type="button" onClick={onClose} aria-label="Close cart"><X size={19} /></button>
            </div>
            {items.length ? (
              <>
                <div className="cart-delivery-note"><span>✦</span> You’re one quick trip away from happy.</div>
                <div className="cart-items-list">
                  {items.map((item) => {
                    const product = liveProducts.find((entry) => entry.id === item.id) || products.find((entry) => entry.id === item.id);
                    return product ? <CartItem key={item.id} item={item} product={product} /> : null;
                  })}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                  <div><span>Delivery</span><span>{deliveryFee ? formatCurrency(deliveryFee) : <b className="free-label">FREE</b>}</span></div>
                  <div className="cart-total"><strong>Total</strong><strong>{formatCurrency(total)}</strong></div>
                  <Link className="button button-lime checkout-button" to="/checkout" onClick={onClose}>Continue to checkout <ArrowRight size={17} /></Link>
                  <small>Demo checkout · no payment will be collected</small>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <div className="empty-bag-art"><span>🥬</span><ShoppingBag size={62} strokeWidth={1.1} /></div>
                <h3>Your bag is taking a breather</h3>
                <p>Add a few fresh favourites and we’ll be on our way.</p>
                <button className="button button-dark" type="button" onClick={onClose}>Find your favourites</button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
