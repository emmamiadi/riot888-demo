import { useEffect, useRef, useState } from 'react';
import { has } from '../fx.js';

// Plays clips listed in /hero/clips.json: [{ id, desktop, mobile, poster, durationMs }].
// Cuts between clips with fade, wipe and dip-to-black. Renders nothing (the stills hero stays)
// when the list is missing, motion is reduced, or data saving is on.
const FADE_MS = 900;
const TYPES = has('glitch') ? ['fade', 'wipe', 'dip'] : ['fade'];

export function usable(list) {
  return Array.isArray(list) && list.filter((c) => c && c.desktop && c.mobile).map((c) => ({ ...c, durationMs: Math.min(Math.max(+c.durationMs || 10000, 3000), 15000) }));
}

export default function HeroVideo({ onReady }) {
  const [clips, setClips] = useState([]);
  const [s, setS] = useState({ i: 0, prev: -1, n: 0 });
  const [visible, setVisible] = useState(true);
  const box = useRef(null);

  useEffect(() => {
    const calm = !has('reveal') || window.location.protocol === 'file:';
    if (calm) return;
    let cancelled = false;
    fetch('./hero/clips.json').then((r) => (r.ok ? r.json() : [])).then((list) => {
      const ok = usable(list);
      if (!cancelled && ok.length) { setClips(ok); onReady(true); }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [onReady]);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  });
  useEffect(() => {
    if (clips.length < 2 || !visible) return;
    const t = setTimeout(() => setS((c) => ({ i: (c.i + 1) % clips.length, prev: c.i, n: c.n + 1 })), clips[s.i].durationMs - FADE_MS);
    return () => clearTimeout(t);
  }, [clips, s.i, visible]);
  useEffect(() => {
    if (s.prev < 0) return;
    const t = setTimeout(() => setS((c) => ({ ...c, prev: -1 })), 1400);
    return () => clearTimeout(t);
  }, [s.prev]);

  if (!clips.length) return <span ref={box} hidden />;
  const mobile = window.matchMedia('(max-width: 799px)').matches;
  return (
    <div ref={box} className="herovideo" data-t={TYPES[s.n % TYPES.length]} aria-hidden="true">
      {clips.map((c, i) => {
        const near = i === s.i || i === s.prev || i === (s.i + 1) % clips.length;
        const playing = (i === s.i || i === s.prev) && visible;
        return (
          <video key={c.id} className={i === s.i ? 'on' : i === s.prev ? 'prev' : ''} muted loop playsInline preload={near ? 'auto' : 'none'}
            poster={c.poster} src={near ? (mobile ? c.mobile : c.desktop) : undefined}
            ref={(v) => { if (v) (playing ? v.play().catch(() => {}) : v.pause()); }} />
        );
      })}
    </div>
  );
}
