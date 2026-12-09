import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Clock3, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback.jsx';

export default function Hero() {
  return (
    <section className="hero-wrap">
      <div className="hero">
        <div className="hero-copy">
          <motion.div className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <Sparkles size={14} /> YOUR NEIGHBOURHOOD, ON FAST-FORWARD
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.08 }}>
            Everything you need.<br />
            <span>Before you even wait.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.17 }}>
            The good stuff, from your local favourites to your front door in around 10 minutes.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }}>
            <Link to="/#shop" className="button button-lime">Shop the good stuff <ArrowUpRight size={17} /></Link>
            <div className="hero-note"><span className="note-icon"><Clock3 size={16} /></span><span>Free delivery on orders over ₹299</span></div>
          </motion.div>
          <motion.div className="hero-proof" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42 }}>
            <span className="proof-avatars"><i>R</i><i>A</i><i>S</i></span>
            <span><strong>4.9/5</strong> from 2,000+ happy neighbours</span>
          </motion.div>
        </div>

        <div className="hero-visual" aria-label="Fresh groceries ready for delivery">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <motion.div className="hero-photo-main" animate={{ y: [0, -8, 0], rotate: [0, 1, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}>
            <ImageWithFallback src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=88" alt="A colorful basket of fresh market produce" loading="eager" />
          </motion.div>
          <motion.div className="float-card float-card--tomato" animate={{ y: [0, -11, 0], rotate: [-6, -2, -6] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}>
            <ImageWithFallback src="https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=300&q=85" alt="" loading="eager" />
          </motion.div>
          <motion.div className="float-card float-card--orange" animate={{ y: [0, 9, 0], rotate: [5, 1, 5] }} transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}>
            <ImageWithFallback src="https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=300&q=85" alt="" loading="eager" />
          </motion.div>
          <div className="floating-delivery"><span className="delivery-badge-icon"><Clock3 size={17} /></span><span><strong>At your door in</strong><b>10 minutes</b></span><ArrowDownRight className="delivery-arrow" size={18} /></div>
          <div className="fresh-stamp"><span>FRESH</span><strong>✓</strong><small>NEAR YOU</small></div>
        </div>
      </div>
      <div className="hero-underlay"><span>01 / FRESH PICKS</span><span>GOOD THINGS, RIGHT AROUND THE CORNER</span></div>
    </section>
  );
}
