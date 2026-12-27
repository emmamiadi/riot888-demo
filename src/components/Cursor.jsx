import { useEffect, useRef } from 'react';
import { has } from '../fx.js';

export default function Cursor() {
  const ref = useRef(null);

  useEffect(() => {
    if (!has('cursor')) return;

    const el = ref.current;
    const html = document.documentElement;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;

    const loop = () => {
      x += (tx - x) * 0.38;
      y += (ty - y) * 0.38;
      el.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3
        ? requestAnimationFrame(loop) : 0;
    };

    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      html.classList.add('chrome-cursor');
      html.classList.toggle('native', !!document.querySelector('dialog[open]'));
      tx = e.clientX;
      ty = e.clientY;

      const t = e.target;
      el.dataset.state = t.closest?.('input,textarea,select')
        ? 'text'
        : t.closest?.('a,button,label,.card,.zoom') ? 'hot' : '';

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
      <svg viewBox="0 0 32 38" width="32" height="38">
        <defs>
          <linearGradient id="pointerChrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff"/>
            <stop offset=".22" stopColor="#dfe2e8"/>
            <stop offset=".48" stopColor="#777b86"/>
            <stop offset=".7" stopColor="#f7f8fa"/>
            <stop offset="1" stopColor="#777984"/>
          </linearGradient>
          <linearGradient id="pointerShine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff"/>
            <stop offset=".5" stopColor="#aeb2bd"/>
            <stop offset="1" stopColor="#fff"/>
          </linearGradient>
          <filter id="pointerShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2"/>
          </filter>
        </defs>
        <path d="M4 2 L4 29 L11 22 L17 35 L23 32 L17 19 L28 19 Z"
          fill="#000" opacity=".65" transform="translate(1 1)" filter="url(#pointerShadow)"/>
        <path d="M3 1 L3 28 L10 21 L16 34 L22 31 L16 18 L27 18 Z"
          fill="url(#pointerChrome)" stroke="#333640" strokeWidth="1.5"
          strokeLinejoin="round"/>
        <path d="M5 4 L5 23 L10 17 L16 29"
          fill="none" stroke="url(#pointerShine)" strokeWidth="1.4"
          strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M19 30 L16 23 L22 21"
          fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth=".8"/>
      </svg>
    </div>
  );
}
