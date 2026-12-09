import { ShoppingBasket } from 'lucide-react';
import { useState } from 'react';

export default function ImageWithFallback({ src, alt = '', className = '', loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`image-fallback ${className}`}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <ShoppingBasket size={28} strokeWidth={1.5} />
      </span>
    );
  }

  return <img className={className} src={src} alt={alt} loading={loading} onError={() => setFailed(true)} />;
}
