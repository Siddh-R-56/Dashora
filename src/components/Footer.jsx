import { Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandMark from './BrandMark.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <BrandMark light />
          <p>Freshness meets speed.<br />Your neighbourhood, on fast-forward.</p>
          <div className="social-links">
            <a href="https://www.instagram.com/" aria-label="Instagram"><Instagram size={17} /></a>
            <a href="https://www.linkedin.com/" aria-label="LinkedIn"><Linkedin size={17} /></a>
          </div>
        </div>
        <div className="footer-column"><h3>Good stuff</h3><Link to="/#shop">Fruits & veggies</Link><Link to="/#shop">Dairy & eggs</Link><Link to="/#shop">Snacks & drinks</Link><Link to="/#shop">Home essentials</Link></div>
        <div className="footer-column"><h3>About Dashora</h3><p>We bring everyday neighbourhood favourites to your door in around 10 minutes.</p><Link to="/#about">Our promise</Link><Link to="/admin">Admin dashboard</Link></div>
        <div className="footer-column footer-contact"><h3>Say hello</h3><span><MapPin size={15} /> Indiranagar, Bengaluru</span><a href="mailto:hello@dashora.demo"><Mail size={15} /> hello@dashora.demo</a><a href="tel:+918000000010"><Phone size={15} /> +91 80000 00010</a></div>
      </div>
      <div className="footer-bottom"><span>© 2026 DASHORA. Made for the neighbourhood.</span><span>Demo experience · No real deliveries or payments</span></div>
    </footer>
  );
}
