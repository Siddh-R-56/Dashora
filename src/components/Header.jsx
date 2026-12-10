import { MapPin, ShoppingBag, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import BrandMark from './BrandMark.jsx';
import SearchBar from './SearchBar.jsx';

export default function Header({ search, onSearch, onCartOpen }) {
  const { count } = useCart();
  const [location, setLocation] = useState('Indiranagar, Bengaluru');

  return (
    <header className="site-header">
      <div className="header-inner">
        <BrandMark />
        <label className="location-button">
          <span className="location-pin"><MapPin size={17} /></span>
          <span className="location-copy"><small>Delivering to</small><select className="location-select" aria-label="Choose delivery location" value={location} onChange={(event) => setLocation(event.target.value)}><option>Indiranagar, Bengaluru</option><option>Koramangala, Bengaluru</option><option>HSR Layout, Bengaluru</option></select></span>
        </label>
        <SearchBar value={search} onChange={onSearch} />
        <div className="delivery-pill"><span className="delivery-pulse" /> <strong>10 min</strong><span>delivery</span></div>
        <span className="profile-indicator" aria-label="Profile features are planned for a future version" title="Profile features coming soon">
          <UserRound size={20} />
        </span>
        <Link className="admin-nav-link" to="/admin">Admin</Link>
        <button className="cart-button" type="button" onClick={onCartOpen} aria-label={`Open cart, ${count} items`}>
          <ShoppingBag size={19} />
          <span>Cart</span>
          {count > 0 && <span className="cart-count">{count}</span>}
        </button>
      </div>
    </header>
  );
}
