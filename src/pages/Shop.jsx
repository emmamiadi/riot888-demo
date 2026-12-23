import { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import Headline from '../components/Headline.jsx';
import Photo from '../components/Photo.jsx';


import { products, categories } from '../data/products.js';
import { groups } from '../data/groups.js';

const BANNERS = {
  all: ['/images/hero-main.jpg', '50% 35%'],
  jewellery: ['/images/jewelry-hero.jpg', '60% 40%'],
  accessories: ['/images/accessories-hero.jpg', '60% 40%'],
  belts: ['/images/belts-hero.jpg', '60% 40%']
}

// "#/shop/<slug>" is a group (jewellery, accessories, belts) or a single category name.
function resolve(arg) {
  const key = (arg || '').toLowerCase();
  if (groups[key]) return { group: key, title: groups[key].title, sub: groups[key].sub, scope: groups[key].categories };
  const cat = categories.find((c) => c.toLowerCase() === key);
  if (cat) return { group: 'all', title: cat, sub: 'Statement pieces. Everyday rebellion.', scope: [cat] };
  return { group: 'all', title: 'Shop all', sub: 'Statement pieces. Everyday rebellion.', scope: categories };
}

const Check = ({ checked, onChange, children }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={onChange} /><span className="box" aria-hidden="true" />{children}</label>
);

export default function Shop({ arg, onAdd, focusSearch }) {
  const r = resolve(arg);
  const [avail, setAvail] = useState({ in: false, out: false });
  const [cats, setCats] = useState([]);
  const [sort, setSort] = useState('featured');
  const [view, setView] = useState('grid');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => { setAvail({ in: false, out: false }); setCats([]); }, [arg]);

  const scoped = useMemo(() => products.filter((p) => r.scope.includes(p.category)), [arg]);
  const q = query.trim().toLowerCase();
  const shown = scoped.filter((p) => (cats.length === 0 || cats.includes(p.category))
    && !(avail.in && !avail.out && !p.inStock) && !(avail.out && !avail.in && p.inStock)
    && (p.code + ' ' + p.name + ' ' + p.category).toLowerCase().includes(q));
  if (sort !== 'featured') shown.sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));
  const clear = () => { setAvail({ in: false, out: false }); setCats([]); setQuery(''); };
  const toggleCat = (c) => setCats((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));
  const [banner, pos] = BANNERS[r.group] || BANNERS.all;
  const inCount = scoped.filter((p) => p.inStock).length;

  return (
    <>
      <section className="banner">
        <img className="banner-photo" src={banner} alt="" style={{ objectPosition: pos }} decoding="async" data-speed="-0.04" />
        <div className="banner-copy">
          <nav className="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a> <span aria-hidden="true">›</span> <span aria-current="page">{r.title}</span></nav>
          <Headline as="h1" text={r.title.toUpperCase()} metal className="banner-title" />
          <p>{r.sub}</p>
        </div>
      </section>

      <section className="shopwrap">
        <button className="filtertoggle" aria-expanded={open} onClick={() => setOpen(!open)}>Filters</button>
        <aside className={'filters' + (open ? ' open' : '')} aria-label="Filters">
          <h2 className="ftitle"><span>Filters</span><i className="rule" /></h2>
          <fieldset>
            <legend>Availability</legend>
            <Check checked={avail.in} onChange={() => { setAvail({ ...avail, in: !avail.in }); }}>In Stock ({inCount})</Check>
            <Check checked={avail.out} onChange={() => { setAvail({ ...avail, out: !avail.out }); }}>Out of Stock ({scoped.length - inCount})</Check>
          </fieldset>
          <fieldset>
            <legend>Category</legend>
            {r.scope.map((c) => <Check key={c} checked={cats.includes(c)} onChange={() => toggleCat(c)}>{c}</Check>)}
          </fieldset>
          <button className="clear" onClick={clear}>Clear filters <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" /></svg></button>
        </aside>

        <div className="results">
          <div className="toolbar">
            <p className="count">{shown.length} Products</p>
            {focusSearch && <input type="search" value={query} autoFocus onChange={(e) => { setQuery(e.target.value); }} placeholder="Search pieces" aria-label="Search pieces" />}
            <label className="sort">Sort by:
              <select value={sort} onChange={(e) => { setSort(e.target.value); }} aria-label="Sort by">
                <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
              </select>
            </label>
            <div className="views" role="group" aria-label="View">
              <button aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => setView('grid')}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="4" width="6.5" height="6.5" /><rect x="13.5" y="4" width="6.5" height="6.5" /><rect x="4" y="13.5" width="6.5" height="6.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" /></svg></button>
              <button aria-pressed={view === 'list'} aria-label="List view" onClick={() => setView('list')}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11" /></svg></button>
            </div>
          </div>
          {shown.length === 0 && <p>No pieces match. <button className="linkbtn" onClick={clear}>Clear filters</button></p>}
          <div className={'grid shopgrid' + (view === 'list' ? ' list' : '')}>{shown.map((p, i) => <ProductCard key={p.id} product={p} onAdd={onAdd} i={i} />)}</div>
          <p className="teaser"><span>Wear your rebellion.</span><i /></p>
        </div>
      </section>
    </>
  );
}
