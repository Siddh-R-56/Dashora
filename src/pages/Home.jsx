import { useEffect, useState } from 'react';
import CategorySection from '../components/CategorySection.jsx';
import Hero from '../components/Hero.jsx';
import ProductSection from '../components/ProductSection.jsx';
import PromoBanner from '../components/PromoBanner.jsx';

export default function Home({ search, onSearch }) {
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (search) setCategory('');
  }, [search]);

  const selectCategory = (value) => {
    setCategory(value);
    onSearch('');
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearFilters = () => {
    setCategory('');
    onSearch('');
  };

  return (
    <div className="home-page">
      <div className="page-shell">
        <Hero />
        <PromoBanner />
        <CategorySection selected={category} onSelect={selectCategory} />
        <ProductSection search={search} category={category} onClear={clearFilters} />
        <section className="neighbour-note" id="about">
          <span className="note-spark">✳</span><p>From our neighbourhood to yours — <strong>always fresh, always close.</strong></p><span className="note-spark">✳</span>
        </section>
      </div>
    </div>
  );
}
