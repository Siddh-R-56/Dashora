import { ArrowRight, PackageOpen } from 'lucide-react';
import { products as allProducts } from '../data/products.js';
import { categories } from '../data/categories.js';
import { useCart } from '../context/CartContext.jsx';
import ProductCard from './ProductCard.jsx';

export default function ProductSection({ search, category, onClear }) {
  const { items } = useCart();
  const normalizedSearch = search.trim().toLowerCase();
  const selectedCategory = categories.find((entry) => entry.id === category);
  const visibleProducts = allProducts.filter((product) => {
    const matchesCategory = !category || product.category === category;
    const productCategory = categories.find((entry) => entry.id === product.category)?.name || '';
    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.detail.toLowerCase().includes(normalizedSearch) ||
      productCategory.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
  const title = normalizedSearch
    ? `Results for “${search.trim()}”`
    : selectedCategory
      ? selectedCategory.name
      : 'Popular near you';

  return (
    <section className="product-section section-block" id="shop" aria-labelledby="product-title">
      <div className="section-heading product-heading">
        <div><span className="eyebrow">{normalizedSearch ? 'THE GOOD STUFF, FOUND' : 'LOVED BY YOUR NEIGHBOURS'}</span><h2 id="product-title">{title}</h2></div>
        {category && <button className="text-button" type="button" onClick={onClear}>View all <ArrowRight size={15} /></button>}
      </div>
      {visibleProducts.length ? (
        <div className="product-grid">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={items.find((item) => item.id === product.id)?.quantity || 0}
            />
          ))}
        </div>
      ) : (
        <div className="empty-search">
          <span className="empty-search-icon"><PackageOpen size={25} /></span>
          <h3>No good stuff found just yet</h3>
          <p>Try another search or browse everything fresh in store.</p>
          <button className="button button-dark" type="button" onClick={onClear}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
