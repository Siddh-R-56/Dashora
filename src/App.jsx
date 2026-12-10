import { useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Checkout from './pages/Checkout.jsx';
import Home from './pages/Home.jsx';
import OrderConfirmation from './pages/OrderConfirmation.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSearch = (value) => {
    setSearch(value);
    if (location.pathname !== '/') navigate('/');
  };

  return (
    <>
      <Header
        search={search}
        onSearch={handleSearch}
        onCartOpen={() => setCartOpen(true)}
      />
      <main>
        <Routes>
          <Route path="/" element={<Home search={search} onSearch={setSearch} />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Home search={search} onSearch={setSearch} />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
