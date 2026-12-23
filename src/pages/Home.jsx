import { useEffect, useRef, useState } from 'react';
import HeroVideo from '../components/HeroVideo.jsx';
import Chrome3D from '../components/Chrome3D.jsx';
import Headline from '../components/Headline.jsx';
import BundleCarousel from '../components/BundleCarousel.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import Sculpture from '../components/Sculpture.jsx';
import JoinForm from '../components/JoinForm.jsx';
import ProductCard from '../components/ProductCard.jsx';
import posters from '../assets/posters.jpg';





import { products } from '../data/products.js';
import { has } from '../fx.js';

const get = (id) => products.find((p) => p.id === id);
const FEATURED = ['001', '032', '017', '006'].map(get);
const TILES = [['Jewellery', 'jewellery', '/images/jewelry.jpg'], ['Accessories', 'accessories', '/images/accessories.jpeg'], ['Belts', 'belts', '/images/belts.jpg']];

const SLIDES = [
  { img: '/images/hero-main.jpg', pos: '30% 40%' },
  { img: '/images/hero-2.jpg', pos: '55% 40%' },
];

function Arrow({ dir }) {
  return <svg viewBox="0 0 24 40" width="22" height="36" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d={dir < 0 ? 'M18 3 L5 20 L18 37' : 'M6 3 L19 20 L6 37'} /></svg>;
}

function Hero() {
  const [s, setS] = useState({ i: 0, prev: -1 });
  const [video, setVideo] = useState(false);
  const [visible, setVisible] = useState(true);
  const box = useRef(null);
  const start = useRef(null);
  const crown = has('crown');
  const go = (d) => setS((c) => ({ i: (c.i + d + SLIDES.length) % SLIDES.length, prev: c.i }));
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (!has('reveal') || !visible || video) return;
    const t = setTimeout(() => go(1), 7000);
    return () => clearTimeout(t);
  }, [s.i, visible, video]);
  useEffect(() => {
    if (s.prev < 0) return;
    const t = setTimeout(() => setS((c) => ({ ...c, prev: -1 })), 1100);
    return () => clearTimeout(t);
  }, [s.prev]);
  // Thorn crown: the next slide is revealed behind a jagged edge of spikes sweeping in from the left.
  useEffect(() => {
    if (!crown || s.prev < 0) return;
    const hero = box.current, next = hero.querySelector('.slide.on'), edge = hero.querySelector('.crown-edge');
    if (!next || !edge || !next.animate) return;
    const W = hero.clientWidth, H = hero.clientHeight, N = Math.max(4, Math.round(H / 88)), h = H / N, T = Math.round(h * 1.45);
    const poly = (X) => {
      const pts = ['0px 0px', X + 'px 0px'];
      for (let k = 0; k < N; k++) pts.push(X + T + 'px ' + (k + 0.5) * h + 'px', X + 'px ' + (k + 1) * h + 'px');
      pts.push('0px ' + H + 'px');
      return 'polygon(' + pts.join(',') + ')';
    };
    const timing = { duration: 950, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' };
    let d = 'M0 0';
    for (let k = 0; k < N; k++) d += 'L' + T + ' ' + (k + 0.5) * h + 'L0 ' + (k + 1) * h;
    edge.setAttribute('width', T + 6); edge.setAttribute('height', H); edge.setAttribute('viewBox', '-3 0 ' + (T + 6) + ' ' + H);
    edge.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    edge.style.display = 'block';
    const a1 = next.animate([{ clipPath: poly(-T) }, { clipPath: poly(W + T) }], timing);
    const a2 = edge.animate([{ transform: 'translateX(' + -T + 'px)' }, { transform: 'translateX(' + (W + T) + 'px)' }], timing);
    a1.onfinish = () => a1.cancel();
    a2.onfinish = () => { a2.cancel(); edge.style.display = 'none'; };
    return () => { a1.cancel(); a2.cancel(); edge.style.display = 'none'; };
  }, [s.i]);
  return (
    <section className={'hero' + (video ? ' has-video' : '')} data-mode={crown ? 'crown' : 'fade'} ref={box} aria-roledescription="carousel" aria-label="Featured"
      onPointerDown={(e) => { start.current = e.clientX; }}
      onPointerUp={(e) => { if (start.current !== null && Math.abs(e.clientX - start.current) > 60) go(e.clientX < start.current ? 1 : -1); start.current = null; }}>
      <HeroVideo onReady={setVideo} />
      {SLIDES.map((sl, n) => (
        <div key={n} className={'slide' + (n === s.i || (video && n === 0) ? ' on' : n === s.prev ? ' prev' : '')} aria-hidden={n !== s.i} role="group" aria-roledescription="slide">
          {!video && <img className="slide-photo" src={sl.img} alt="" style={{ objectPosition: sl.pos }} loading={n === 0 ? 'eager' : 'lazy'} decoding="async" data-speed="-0.04" />}
        </div>
      ))}
      <div className="hero-copy">
        <p className="eyebrow">RIOT888 / <i className="gl">EXPRES</i>SION WITHOUT PE<i className="gl">RM</i>ISSION</p>
        <h1 className="hero-title metal"><span>Wear your</span><span>Rebellion.</span></h1>
        <p className="hero-sub">Objects of expression. Pieces that refuse to blend in.</p>
        <div className="actions">
          <a className="herobtn" href="#/shop"><i className="gl">Shop</i> The Collection <span aria-hidden="true">›</span></a>
          <a className="textlink" href="#/about">Explore RIOT888 <span aria-hidden="true">→</span></a>
        </div>
      </div>
      {!video && <>
        <button className="harrow prev" aria-label="Previous slide" onClick={() => go(-1)}><Arrow dir={-1} /></button>
        <button className="harrow next" aria-label="Next slide" onClick={() => go(1)}><Arrow dir={1} /></button>
      </>}
      <svg className="crown-edge" aria-hidden="true" focusable="false">
        <path fill="none" stroke="#050405" strokeWidth="5" strokeLinejoin="miter" />
        <path fill="none" stroke="url(#chromeStroke)" strokeWidth="2.2" strokeLinejoin="miter" />
      </svg>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="band center">
      {has('sculpt') && <Sculpture />}
      <Headline text="Join the riot" metal />
      <p data-reveal>Hear about new drops first.</p>
      <div data-reveal><JoinForm id="join-home" /></div>
    </section>
  );
}

export default function Home({ onAdd }) {
  return (
    <>
      <Hero />

      <section className="form-band">
        <SectionTitle title="Find your form." sub="Pieces for those who never dress to disappear." />
        <div className="tiles">
          {TILES.map(([name, slug, img], n) => (
            <a key={slug} href={'#/shop/' + slug} data-mask style={{ transitionDelay: n * 90 + 'ms' }}>
              <img src={img} alt="" loading="lazy" decoding="async" />
              <span className="label">{name}</span>
              <span className="go" aria-hidden="true">→</span>
            </a>
          ))}
        </div>
      </section>

      <section className="desire">
        <div className="wrap">
          <SectionTitle title="The objects of desire." sub="Statement pieces. Everyday rebellion." />
          <div className="grid">{FEATURED.map((p, i) => <ProductCard key={p.id} product={p} onAdd={onAdd} i={i} />)}</div>
          <p className="center"><a className="herobtn" href="#/shop">View all products <span aria-hidden="true">›</span></a></p>
        </div>
      </section>

      <BundleCarousel />

      <section className="band story">
        <div className="story-grid">
          <img className="story-photo" data-mask data-speed="0.05" src={posters} alt="Wall of RIOT launch posters being spray painted" loading="lazy" />
          <div className="center">
            <Chrome3D />
            <Headline text="More than just jewellery" metal />
            <p data-reveal>Belts, chains and metal for people who dress to be themselves.</p>
            <p className="muted" data-reveal>Draft copy, awaiting RIOT888’s approval.</p>
          </div>
        </div>
      </section>

      <section className="center">
        <Headline text="Style it your way" metal />
        <p data-reveal>See new pieces on the brand’s Instagram.</p>
        <a className="textlink" data-reveal style={{ '--d': 1 }} href="https://instagram.com/riot.888_" target="_blank" rel="noreferrer">@riot.888_ <span aria-hidden="true">→</span></a>
      </section>

      <Newsletter />
    </>
  );
}
