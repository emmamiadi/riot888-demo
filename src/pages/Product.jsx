import { useRef, useState } from 'react';
import Photo from '../components/Photo.jsx';
import Dialog from '../components/Dialog.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import { products, formatKES } from '../data/products.js';
import { MAX_QTY } from '../cart.js';
import { has } from '../fx.js';

export default function Product({ product: p, onAdd }) {
  const [shot, setShot] = useState(0);
  const [qty, setQty] = useState(1);
  const [full, setFull] = useState(false);
  const [wide, setWide] = useState(false);
  const start = useRef(null);
  const swiped = useRef(false);
  const focus = p.focus?.[p.images[shot]];
  const related = products.filter((x) => x.category === p.category && x.id !== p.id && x.inStock).slice(0, 4);
  const go = (d) => { setShot((s) => (s + d + p.images.length) % p.images.length); setWide(false); };
  const down = (e) => { start.current = e.clientX; swiped.current = false; };
  const up = (e) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 50 && p.images.length > 1) { swiped.current = true; go(dx < 0 ? 1 : -1); }
  };
  const hover = (e) => {
    if (!has('hoverzoom') || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--ox', ((e.clientX - r.left) / r.width) * 100 + '%');
    e.currentTarget.style.setProperty('--oy', ((e.clientY - r.top) / r.height) * 100 + '%');
  };
  return (
    <>
      <section className="detail">
        <div>
          <div className="gallery" onDragStart={(e) => e.preventDefault()} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { start.current = null; }}>
            {focus && wide ? (
              <div className="fullshot">
                <Photo key={shot + 'w'} file={p.images[shot]} alt={p.name + ', full styled photo'} width={900} eager />
                <span className="pin" style={{ left: focus[0] + '%', top: focus[1] + '%' }} />
              </div>
            ) : (
              <button className="zoom" data-mask onPointerMove={hover} onClick={() => { if (swiped.current) swiped.current = false; else setFull(true); }} aria-label="View photo full screen">
                <Photo key={shot} file={p.images[shot]} alt={p.name} width={900} eager focus={focus} />
              </button>
            )}
            {p.images.length > 1 && (
              <>
                <button className="arrow prev" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
                <button className="arrow next" onClick={() => go(1)} aria-label="Next photo">›</button>
              </>
            )}
          </div>
          {focus && (
            <p className="looknote"><span className="tag">Styled look</span>
              <button onClick={() => setWide(!wide)}>{wide ? 'Show close-up' : 'Show full photo'}</button></p>
          )}
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.map((f, i) => (
                <button key={f} aria-pressed={i === shot} aria-label={'Photo ' + (i + 1)} onClick={() => { setShot(i); setWide(false); }}>
                  <Photo file={f} alt="" width={160} focus={p.focus?.[f]} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="name">{p.name}</h1>
          <p className="price big">{formatKES(p.price)}</p>
          <p className={p.inStock ? '' : 'sold'}>{p.inStock ? 'In stock at time of snapshot' : 'Sold out'}</p>
          {p.description && <p>{p.description}</p>}
          {p.inStock && (
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One fewer">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(MAX_QTY, qty + 1))} aria-label="One more">+</button>
            </div>
          )}
          <button className="cta wide" disabled={!p.inStock} onClick={() => onAdd(p.id, qty)}>{p.inStock ? 'Add to cart' : 'Sold out'}</button>
          <p className="muted">Delivery fees are calculated separately based on your location. The store contacts you after your order.</p>
        </div>
      </section>
      {related.length > 0 && (
        <section><SectionTitle title={'More ' + p.category.toLowerCase()} /><div className="grid">{related.map((x, i) => <ProductCard key={x.id} product={x} onAdd={onAdd} i={i} />)}</div></section>
      )}
      <Dialog open={full} onClose={() => setFull(false)} className="full" label={p.name}>
        <button onClick={() => setFull(false)}>Close</button>
        <Photo file={p.images[shot]} alt={p.name} width={1600} />
      </Dialog>
    </>
  );
}
