import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';
import ImageWithFallback from './ImageWithFallback.jsx';

export default function CartItem({ item, product }) {
  const { setQuantity, removeItem } = useCart();

  return (
    <article className="cart-item">
      <ImageWithFallback src={product.image} alt="" />
      <div className="cart-item-info">
        <h3>{product.name}</h3>
        <span>{product.detail}</span>
        <strong>{formatCurrency(product.price * item.quantity)}</strong>
      </div>
      <div className="quantity-control" aria-label={`Quantity: ${item.quantity}`}>
        <button type="button" onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${product.name} quantity`}><Minus size={13} /></button>
        <span>{item.quantity}</span>
        <button type="button" onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${product.name} quantity`}><Plus size={13} /></button>
      </div>
      <button className="remove-item" type="button" onClick={() => removeItem(item.id)} aria-label={`Remove ${product.name}`}><Trash2 size={15} /></button>
    </article>
  );
}
