import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import ImageWithFallback from './ImageWithFallback.jsx';

export default function ProductCard({ product, quantity = 0 }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  const handleAdd = () => {
    addItem(product.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 650);
  };

  return (
    <motion.article className="product-card" whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <div className="product-image-wrap">
        {discount && <span className="discount-tag">{discount}% off</span>}
        <ImageWithFallback src={product.image} alt={product.name} />
        {quantity > 0 && <span className="product-in-cart">{quantity} in bag</span>}
        <button className={`add-button${justAdded ? ' just-added' : ''}`} type="button" onClick={handleAdd} disabled={product.stock < 1} aria-label={product.stock < 1 ? `${product.name} is out of stock` : `Add ${product.name} to cart`}>
          {product.stock < 1 ? <span>Sold out</span> : <>{justAdded ? <Check size={18} /> : <Plus size={18} />}<span>{justAdded ? 'Added' : 'Add'}</span></>}
        </button>
      </div>
      <div className="product-details">
        <h3>{product.name}</h3>
        <span className="product-detail">{product.detail}</span>
        <div className="product-prices">
          <strong>{formatCurrency(product.price)}</strong>
          {product.originalPrice && <del>{formatCurrency(product.originalPrice)}</del>}
        </div>
      </div>
    </motion.article>
  );
}
