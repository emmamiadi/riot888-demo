import { useEffect, useRef } from 'react';
import { has } from '../fx.js';
import Star from './Star.jsx';

// A chrome four-point star that trails the mouse. Desktop only; the system cursor returns in dialogs and text fields.
export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!has('cursor')) return;
    const el = ref.current, html = document.documentElement;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.4; y += (ty - y) * 0.4;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      html.classList.add('chrome-cursor');
      html.classList.toggle('native', !!document.querySelector('dialog[open]'));
      tx = e.clientX; ty = e.clientY;
      const t = e.target;
      el.dataset.state = t.closest?.('input,textarea,select') ? 'text' : t.closest?.('a,button,label,.card,.zoom') ? 'hot' : '';
      el.style.opacity = 1;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const gone = () => { el.style.opacity = 0; };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', gone);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', gone);
      html.classList.remove('chrome-cursor', 'native');
    };
  }, []);
  if (!has('cursor')) return null;
  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <Star size={28} />
    </div>
  );
}
