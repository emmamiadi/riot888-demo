import { useEffect, useRef, useState } from 'react';
import { useCart } from './cart.js';
import { products } from './data/products.js';
import { WishlistProvider } from './wishlist.jsx';
import logo from './assets/logo.webp';
import Bag from './components/Bag.jsx';
import Cursor from './components/Cursor.jsx';
import SideThorns from './components/SideThorns.jsx';
import JoinForm from './components/JoinForm.jsx';
import FootLogo from './components/FootLogo.jsx';
import Star from './components/Star.jsx';
import { ClawIcon, CartIcon, SearchIcon, AccountIcon } from './components/Icons.jsx';
import Dialog from './components/Dialog.jsx';
import Thorns from './components/Thorns.jsx';
import Bundles from './pages/Bundles.jsx';
import { initEffects } from './effects.js';
import { has } from './fx.js';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Checkout from './pages/Checkout.jsx';
import Info from './pages/Info.jsx';

const read = () => window.location.hash.replace(/^#\/?/, '').split('/');
const NAV = [['#/shop', 'Shop all', 'all'], ['#/shop/jewellery', 'Jewellery', 'jewellery'], ['#/shop/accessories', 'Accessories', 'accessories'], ['#/shop/belts', 'Belts', 'belts'], ['#/bundles', 'Bundles', 'bundles'], ['#/about', 'About', 'about']];

function activeKey([page, arg]) {
  if (page === 'about') return 'about';
  if (page === 'bundles') return 'bundles';
  if (page === 'shop') return ['jewellery', 'accessories', 'belts'].includes((arg || '').toLowerCase()) ? arg.toLowerCase() : 'all';
  return '';
}

export default function App() {
  const [route, setRoute] = useState(read);
  const [page, arg] = route;
  const [bagOpen, setBagOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [flash, setFlash] = useState(null);
  const [bump, setBump] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cart = useCart();
  const lastCount = useRef(cart.count);

  useEffect(() => { initEffects(); }, []);
  useEffect(() => { // cart icon wiggles when something is added
    const grew = cart.count > lastCount.current;
    lastCount.current = cart.count;
    if (!grew || !has('bump')) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 700);
    return () => clearTimeout(t);
  }, [cart.count]);
  useEffect(() => {
    const change = () => { setRoute(read()); setMenu(false); window.scrollTo(0, 0); };
    const scroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('hashchange', change);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { window.removeEventListener('hashchange', change); window.removeEventListener('scroll', scroll); };
  }, []);

  const add = (id, qty) => { cart.add(id, qty); setFlash({ id, t: Date.now() }); setBagOpen(true); };
  const product = page === 'product' && products.find((p) => p.id === arg);
  const active = activeKey(route);

  let view;
  if (!page) view = <Home onAdd={add} />;
  else if (page === 'shop' || page === 'search') view = <Shop key={page} arg={page === 'shop' ? arg : undefined} focusSearch={page === 'search'} onAdd={add} />;
  else if (page === 'bundles') view = <Bundles onAdd={add} />;
  else if (product) view = <Product key={product.id} product={product} onAdd={add} />;
  else if (page === 'checkout') view = <Checkout cart={cart} />;
  else view = <Info slug={page} />;

  return (
    <WishlistProvider>
      <div className="announce"><Star size={18} /><span>Statement pieces. Unapologetic style.</span><Star size={18} /></div>
      <header className={'top' + (scrolled ? ' scrolled' : '')}>
        <div className="topwrap">
          <button className="menu" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}><ClawIcon open={menu} /></button>
          <a className="logo" href="#/" aria-label="RIOT888 home"><img src={logo} alt="RIOT888" /></a>
          <nav className={menu ? 'open' : ''} aria-label="Main">
            {NAV.map(([h, t, k], n) => (
              <span key={h} className="navitem">
                {n > 0 && <i className="sep" aria-hidden="true"><Star size={13} /></i>}
                <a href={h} aria-current={active === k ? 'page' : undefined} onClick={() => setMenu(false)}>{t}</a>
              </span>
            ))}
          </nav>
          <div className="icons">
            <a href="#/search" aria-label="Search"><SearchIcon /></a>
            <a href="#/account" aria-label="Account"><AccountIcon /></a>
            <button className={'cartbtn' + (bump ? ' bump' : '')} onClick={() => setBagOpen(true)} aria-label={'Cart (' + cart.count + ')'}>
              <CartIcon />
              {cart.count > 0 && <span className="badge" aria-hidden="true"><Star size={30} tone="red" glint={false} /><b>{cart.count}</b></span>}
            </button>
          </div>
        </div>
      </header>
      <main className="page" key={page + (page === 'product' ? arg : '')}>{view}</main>
      <footer className="foot">
        <div className="foot-top">
          <FootLogo />
          {page && (
            <div className="foot-join">
              <h2>Join the riot</h2>
              <p>Get updates on new drops, events and more.</p>
              <JoinForm id="join-foot" />
            </div>
          )}
          <div className="foot-cols">
            <div><h2>Shop</h2><a href="#/shop">All products</a><a href="#/shop/jewellery">Jewellery</a><a href="#/shop/belts">Belts</a><a href="#/shop/accessories">Accessories</a><a href="#/bundles">Bundles</a></div>
            <div><h2>Customer support</h2><a href="#/shipping">Shipping and delivery</a><a href="#/returns">Returns and exchanges</a><a href="#/faqs">FAQs</a><a href="#/contact">Contact</a></div>
            <div><h2>Connect</h2><a href="https://instagram.com/riot.888_" target="_blank" rel="noreferrer">Instagram</a><a href="#/payment">Payment</a><a href="#/privacy">Privacy policy</a><a href="#/terms">Terms</a></div>
          </div>
        </div>
        <p className="foot-demo">Unofficial demo concept for RIOT888: no real orders or payments. Product names, prices and product photos come from the brand’s storefront.</p>
        <div className="foot-end">
          <p>© 2026 RIOT888. All rights reserved.</p>
          <div className="redrule" aria-hidden="true"><Star tone="red" size={24} /><i /><Star tone="red" size={24} /><i /><Star tone="red" size={24} /></div>
        </div>
      </footer>
      <Dialog open={menu} onClose={() => setMenu(false)} className="menupanel" label="Menu">
        <Thorns variant="c" className="mp-thorns" />
        <div className="mp-head"><h2 className="metal">Menu</h2><button className="mp-close" aria-label="Close menu" onClick={() => setMenu(false)}><ClawIcon open /></button></div>
        <nav className="mp-nav" aria-label="Main menu">
          {NAV.map(([h, t, k]) => (
            <a key={h} href={h} aria-current={active === k ? 'page' : undefined} onClick={() => setMenu(false)}><Star size={16} glint={false} />{t}</a>
          ))}
        </nav>
        <a className="textlink mp-foot" href="https://instagram.com/riot.888_" target="_blank" rel="noreferrer">Instagram <span aria-hidden="true">→</span></a>
      </Dialog>
      <Bag open={bagOpen} onClose={() => setBagOpen(false)} cart={cart} flash={flash} />
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="chromeStroke" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#9b9ba5" /><stop offset=".7" stopColor="#f1f1f4" /><stop offset="1" stopColor="#7a7a84" /></linearGradient>
          <linearGradient id="chromeFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f4f7" /><stop offset=".4" stopColor="#8d8e98" /><stop offset=".62" stopColor="#2b2b32" /><stop offset=".8" stopColor="#d7d8de" /><stop offset="1" stopColor="#6c6d77" /></linearGradient>
        </defs>
      </svg>
      <SideThorns />
      <Cursor />
    </WishlistProvider>
  );
}
