import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BrandMark({ light = false }) {
  return (
    <Link className={`brand-mark${light ? ' brand-mark--light' : ''}`} to="/" aria-label="Dashora home">
      <span className="brand-symbol"><Zap size={19} fill="currentColor" strokeWidth={2.5} /></span>
      <span className="brand-word">dashora<span>.</span></span>
    </Link>
  );
}
