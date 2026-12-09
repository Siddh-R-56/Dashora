import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { categories } from '../data/categories.js';
import ImageWithFallback from './ImageWithFallback.jsx';

const imageUrl = (image) =>
  `https://images.unsplash.com/${image}?auto=format&fit=crop&w=360&q=80`;

export default function CategorySection({ selected, onSelect }) {
  return (
    <section className="category-section section-block" aria-labelledby="category-title">
      <div className="section-heading">
        <div><span className="eyebrow">A LITTLE BIT OF EVERYTHING</span><h2 id="category-title">Shop by <em>category</em></h2></div>
        <span className="section-side-note">Good things are just around the corner <ArrowRight size={15} /></span>
      </div>
      <div className="category-grid">
        {categories.map((category, index) => (
          <motion.button
            className={`category-card tone-${category.tone}${selected === category.id ? ' is-selected' : ''}`}
            type="button"
            key={category.id}
            onClick={() => onSelect(selected === category.id ? '' : category.id)}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.18 }}
            aria-pressed={selected === category.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            custom={index}
          >
            <span className="category-image"><ImageWithFallback src={imageUrl(category.image)} alt="" /></span>
            <span className="category-name">{category.name}</span>
            <span className="category-note">{category.note}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
