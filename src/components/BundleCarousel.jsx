import { useRef, useState } from 'react';
import Photo from './Photo.jsx';
import SectionTitle from './SectionTitle.jsx';
import { bundles } from '../data/bundles.js';
import { formatKES } from '../data/products.js';

// "Built as a set": arrows, swipe and dots move between bundles. No autoplay, so the shopper stays in control.
export default function BundleCarousel() {
  const [i, setI] = useState(0);
  const start = useRef(null);
  const swiped = useRef(false);
  const n = bundles.length;
  const go = (d) => setI((c) => (c + d + n) % n);
  const b = bundles[i];
  return (
    <section className="bundles-wrap" aria-roledescription="carousel" aria-label="Bundles">
      <SectionTitle title="Built as a set" sub="Pieces sold together." />
      <div className="split bundles-home">
      <div>
        <div className="bviewport"
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={(e) => { start.current = e.clientX; swiped.current = false; }}
          onPointerUp={(e) => { if (start.current === null) return; const dx = e.clientX - start.current; start.current = null; if (Math.abs(dx) > 50) { swiped.current = true; go(dx < 0 ? 1 : -1); } }}
          onPointerCancel={() => { start.current = null; }}>
          <div className="btrack" style={{ transform: `translateX(${-i * 100}%)` }}>
            {bundles.map((x, k) => (
              <a key={x.id} className="bslide" href="#/bundles" aria-hidden={k !== i} tabIndex={k === i ? 0 : -1}
                onClick={(e) => { if (swiped.current) { e.preventDefault(); swiped.current = false; } }}>
                <Photo file={x.images[0]} alt={x.title + ': ' + x.name} width={800} />
              </a>
            ))}
          </div>
          <button className="barrow prev" aria-label="Previous bundle" onClick={() => go(-1)}>‹</button>
          <button className="barrow next" aria-label="Next bundle" onClick={() => go(1)}>›</button>
        </div>
        <div className="bdots" role="group" aria-label="Choose a bundle">
          {bundles.map((x, k) => <button key={x.id} aria-label={x.title} aria-current={k === i ? 'true' : undefined} onClick={() => setI(k)} />)}
        </div>
      </div>
      <div className="bcopy" key={b.id}>
        <p className="bname" aria-live="polite">{b.title} <span>· {i + 1} of {n}</span></p>
        <ul>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="price">{formatKES(b.price)}</p>
        <div className="actions">
          <a className="herobtn" href={'#/product/' + b.id}>Shop {b.title} <span aria-hidden="true">›</span></a>
          <a className="textlink" href="#/bundles">View all bundles <span aria-hidden="true">→</span></a>
        </div>
      </div>
      </div>
    </section>
  );
}
