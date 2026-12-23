import { useState } from 'react';
import { imageUrl } from '../data/products.js';

// focus = [x%, y%, zoom]: shows a close-up of the piece in a busy styled shot, photo itself untouched.
export default function Photo({ file, alt, width = 500, eager, className = '', focus }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className={'photo missing ' + className} role="img" aria-label={alt}>Photo unavailable</div>;
  const [x, y, z] = focus || [];
  const style = focus ? { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, transform: `translate(${50 - x}%, ${50 - y}%) scale(${z})` } : undefined;
  return <img className={'photo ' + (focus ? 'focus ' : '') + className} style={style} src={imageUrl(file, width)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBroken(true)} />;
}
