import { useEffect, useRef, useState } from 'react';
import Thorns, { VARIANT_KEYS } from './Thorns.jsx';
import { has } from '../fx.js';

// Big chrome thorn clusters in the page margins. They sit only beside the content column (never over
// products) and swap to a different cluster as the visitor scrolls down the page.
export default function SideThorns() {
  const [s, setS] = useState({ i: 0, prev: -1 });
  const box = useRef(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      const i = Math.min(VARIANT_KEYS.length - 1, Math.floor(p * VARIANT_KEYS.length));
      setS((c) => (c.i === i ? c : { i, prev: c.i }));
      if (box.current) box.current.style.setProperty('--py', ((p - 0.5) * 70).toFixed(1) + 'px');
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);
  useEffect(() => {
    if (s.prev < 0) return;
    const t = setTimeout(() => setS((c) => ({ ...c, prev: -1 })), 1000);
    return () => clearTimeout(t);
  }, [s.prev]);
  if (!has('reveal')) return null;
  const live = [s.i, s.prev].filter((n) => n >= 0);
  return (
    <div className="sidethorns" ref={box} aria-hidden="true">
      {['sl', 'sr'].map((side) => (
        <div key={side} className={side}>
          {live.map((n) => <Thorns key={n} variant={VARIANT_KEYS[n]} className={n === s.i ? 'in' : 'out'} />)}
        </div>
      ))}
    </div>
  );
}
