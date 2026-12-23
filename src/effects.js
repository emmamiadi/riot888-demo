import { has, tier } from './fx.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
let io, items = [], ticking = false;

// A clip-masked element has no visible area, so it can't trigger itself: masks watch their parent instead.
const links = new Map();
function reveals() {
  const all = document.querySelectorAll('[data-reveal],[data-mask],[data-split],[data-draw]');
  if (!('IntersectionObserver' in window)) { all.forEach((el) => el.classList.add('in')); return; }
  io ||= new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      (links.get(e.target) || []).forEach((x) => x.classList.add('in'));
      links.delete(e.target);
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  all.forEach((el) => {
    if (el.classList.contains('in')) return;
    const watched = el.hasAttribute('data-mask') && el.parentElement ? el.parentElement : el;
    if (!links.has(watched)) { links.set(watched, []); io.observe(watched); }
    const list = links.get(watched);
    if (!list.includes(el)) list.push(el);
  });
}

// Parallax moves elements with the individual `translate` property, so it never fights other transforms.
function parallaxFrame() {
  ticking = false;
  const vh = window.innerHeight;
  const reads = items.map((el) => {
    const box = (el.closest('section') || el.parentElement).getBoundingClientRect();
    return [el, box, parseFloat(el.dataset.speed) || 0];
  });
  for (const [el, box, speed] of reads) {
    if (box.bottom < -vh * 0.2 || box.top > vh * 1.2) continue;
    el.style.translate = `0 ${((box.top + box.height / 2 - vh / 2) * speed).toFixed(1)}px`;
  }
}
const schedule = () => { if (!ticking) { ticking = true; requestAnimationFrame(parallaxFrame); } };

function magnets() {
  const SEL = '.cta,.herobtn,.addbtn,.clear,.icons a,.icons button';
  let current = null;
  const reset = () => { if (current) current.style.translate = ''; current = null; };
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest?.(SEL);
    if (el !== current) reset();
    if (!el || el.disabled) return;
    current = el;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    el.style.translate = `${(dx * 10).toFixed(1)}px ${(dy * 8).toFixed(1)}px`;
  }, { passive: true });
  document.addEventListener('pointerleave', reset);
}

// Mouse-wheel smoothing for desktop only. Trackpads, keyboards, dialogs and inner scrollers stay native.
function smoothScroll() {
  let target = window.scrollY, current = target, active = false;
  const max = () => document.documentElement.scrollHeight - window.innerHeight;
  const loop = () => {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.5) { current = target; active = false; }
    window.scrollTo(0, current);
    if (active) requestAnimationFrame(loop);
  };
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (e.deltaMode === 0 && Math.abs(e.deltaY) < 40) return;
    for (let n = e.target; n && n !== document.body; n = n.parentElement) {
      if (n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return;
    }
    e.preventDefault();
    if (!active) { current = target = window.scrollY; active = true; requestAnimationFrame(loop); }
    target = clamp(target + (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY), 0, max());
  }, { passive: false });
  window.addEventListener('scroll', () => { if (!active) current = target = window.scrollY; }, { passive: true });
}

export function refresh() {
  if (tier === 'off') return;
  reveals();
  if (has('parallax')) { items = [...document.querySelectorAll('[data-speed]')]; parallaxFrame(); }
}

export function initEffects() {
  if (tier === 'off') return;
  const root = document.getElementById('root');
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; refresh(); });
  }).observe(root, { childList: true, subtree: true });
  if (has('parallax')) { window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule); }
  if (has('magnet')) magnets();
  if (has('smooth')) smoothScroll();
  refresh();
}
