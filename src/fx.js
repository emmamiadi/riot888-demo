// Decides how much motion this visitor gets. Reduced-motion and data-saver always win.
// Test any level with ?fx=off | lite | mid | full on the page address.
const LITE = ['reveal', 'mask', 'bump', 'drawer', 'page', 'typo', 'metal'];
const MID = [...LITE, 'logo3d', 'glitch', 'linework', 'crown'];
const FULL = [...MID, 'parallax', 'cursor', 'magnet', 'smooth', 'sculpt', 'liquid', 'sheen', 'hoverzoom'];
const FLAGS = { off: [], lite: LITE, mid: MID, full: FULL };

function detect() {
  const match = (q) => window.matchMedia(q).matches;
  const nav = navigator;
  if (match('(prefers-reduced-motion: reduce)') || nav.connection?.saveData) return 'off';
  const forced = new URLSearchParams(window.location.search).get('fx');
  if (forced in FLAGS) return forced;
  const fine = match('(hover: hover) and (pointer: fine)');
  const slow = /2g|3g/.test(nav.connection?.effectiveType || '');
  const weak = !fine && ((nav.deviceMemory && nav.deviceMemory <= 3) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || slow);
  if (weak) return 'lite';
  return fine ? 'full' : 'mid';
}

export const tier = detect();
export const has = (flag) => FLAGS[tier].includes(flag);
export const initFx = () => { document.documentElement.dataset.fx = tier; };
