import Photo from './Photo.jsx';
import { formatKES } from '../data/products.js';
import { useWishlist } from '../wishlist.jsx';
import { CartIcon } from './Icons.jsx';

const Heart = ({ on }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20.5S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.4C20.5 15 12 20.5 12 20.5z" />
  </svg>
);
export default function ProductCard({ product: p, onAdd, i = 0 }) {
  const wish = useWishlist();
  const on = wish.has(p.id);
  return (
    <article className="card" data-reveal style={{ '--d': i % 4 }}>
      <div className="media">
        <a href={'#/product/' + p.id} className="frame">
          <Photo file={p.images[0]} alt={p.name} focus={p.focus?.[p.images[0]]} />
          {p.images[1] && <Photo file={p.images[1]} alt="" className="alt" focus={p.focus?.[p.images[1]]} />}
        </a>
        <button className="heart" aria-pressed={on} aria-label={(on ? 'Remove from wishlist: ' : 'Add to wishlist: ') + p.name} onClick={() => wish.toggle(p.id)}><Heart on={on} /></button>
      </div>
      <div className="info">
        <a href={'#/product/' + p.id}><h3>{p.name}</h3></a>
        <span className="price">{formatKES(p.price)}</span>
        <span className={'stock' + (p.inStock ? '' : ' out')}><i />{p.inStock ? 'In Stock' : 'Sold out'}</span>
      </div>
      <button className="addbtn" disabled={!p.inStock} onClick={() => onAdd(p.id)} aria-label={(p.inStock ? 'Add to cart: ' : 'Sold out: ') + p.name}>
        {p.inStock ? 'Add to cart' : 'Sold out'} <CartIcon />
      </button>
    </article>
  );
}
