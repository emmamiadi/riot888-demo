import Photo from '../components/Photo.jsx';
import Headline from '../components/Headline.jsx';
import Star from '../components/Star.jsx';
import { bundles } from '../data/bundles.js';
import { formatKES } from '../data/products.js';


export default function Bundles({ onAdd }) {
  return (
    <>
      <section className="banner">
        <img className="banner-photo" src='/images/bundles-hero.jpeg' alt="" style={{ objectPosition: '50% 80%' }} decoding="async" data-speed="-0.04" />
        <div className="banner-copy">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">Bundles</span></nav>
          <Headline as="h1" text="BUNDLES" metal className="banner-title" />
          <p>Built as a set.</p>
        </div>
      </section>
      <section className="bundlelist">
        <div className="bgrid">
          {bundles.map((b, i) => (
            <article className="bcard" key={b.id} data-reveal style={{ '--d': i % 2 }}>
              <a className="bphoto" href={'#/product/' + b.id}><Photo file={b.images[0]} alt={b.title + ': ' + b.name} width={800} /></a>
              <div className="binfo">
                <h2 className="metal">{b.title}</h2>
                <ul>{b.items.map((t) => <li key={t}><Star size={12} glint={false} />{t}</li>)}</ul>
                <p className="price">{formatKES(b.price)}</p>
                <span className={'stock' + (b.inStock ? '' : ' out')}><i />{b.inStock ? 'In Stock' : 'Sold out'}</span>
                <div className="actions">
                  <button className="addbtn" disabled={!b.inStock} onClick={() => onAdd(b.id)} aria-label={(b.inStock ? 'Add to cart: ' : 'Sold out: ') + b.title}>{b.inStock ? 'Add to cart' : 'Sold out'}</button>
                  <a className="textlink" href={'#/product/' + b.id}>Details <span aria-hidden="true">→</span></a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
