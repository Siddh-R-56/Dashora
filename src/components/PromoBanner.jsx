import { ArrowRight, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PromoBanner() {
  return (
    <section className="promo-banner">
      <div className="promo-icon"><Leaf size={21} /></div>
      <div className="promo-copy"><span>THE NEIGHBOURHOOD FAVOURITE</span><h2>Fresh picks. Crazy quick delivery.</h2></div>
      <p>Good food, good mood — and at your door before the kettle boils.</p>
      <Link to="/#shop" className="promo-link" aria-label="Browse fresh picks"><ArrowRight size={20} /></Link>
      <span className="promo-doodle">✳</span>
    </section>
  );
}
