// Header icons: chrome-outlined, with thorn details. The gradients (#chromeStroke, #chromeFill) are defined once in App.
const S = { fill: 'none', stroke: 'url(#chromeStroke)', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' };
const F = { fill: 'url(#chromeFill)', stroke: '#0a0a0d', strokeWidth: 0.5, strokeLinejoin: 'round' };

export const ClawIcon = ({ open }) => (
  <svg className={'claw' + (open ? ' open' : '')} viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false">
    <path className="t1" {...F} d="M2 5.2 C9 4 16 4.8 22.5 8.6 C16 7.6 9 7.8 2 8.4Z" />
    <path className="t2" {...F} d="M2 10.8 C8 10.2 13 10.5 18.5 12.9 C13 12.4 8 12.5 2 13.4Z" />
    <path className="t3" {...F} d="M2 16.2 C9 16.4 15 17.4 21.5 20.4 C15 19.6 9 19 2 19Z" />
  </svg>
);

export const CartIcon = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
    <path {...S} d="M5.2 9.5h13.6l1.2 11H4z" />
    <path {...F} d="M6.8 9.5 C6.4 2.6 17.6 2.6 17.2 9.5 L15.4 9.5 C15.6 5 8.4 5 8.6 9.5Z" />
  </svg>
);

export const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    <circle {...S} cx="10.2" cy="10.2" r="6.2" />
    <path {...F} d="M14.2 15.4 L16 13.8 L21.8 20.6 L20.2 22Z" />
  </svg>
);

export const AccountIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    <circle {...S} cx="12" cy="8" r="4" />
    <path {...S} d="M4 21c0-4.2 3.6-6.6 8-6.6s8 2.4 8 6.6" />
    <path {...F} d="M12 11.6 L13 13.6 L12 15.6 L11 13.6Z" />
  </svg>
);
