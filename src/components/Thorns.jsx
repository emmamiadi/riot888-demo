import { useMemo, useId } from 'react';

const DESIGNS = {
  a: [
    'M-35 90 C70 20 225 80 190 180 C165 250 55 220 75 145 C90 85 205 105 335 260',
    'M-40 300 C65 190 220 250 195 350 C175 425 55 405 65 330 C75 265 210 285 330 440',
    'M-20 500 C75 400 190 445 170 525 C155 580 65 565 45 510'
  ],
  b: [
    'M-40 100 C60 10 185 45 180 130 C175 205 65 195 65 120 C65 60 175 75 320 225',
    'M-30 285 C70 180 205 205 225 300 C245 390 110 420 65 340 C25 270 140 230 330 385',
    'M-20 500 C75 390 205 430 190 520 C180 580 75 570 45 510'
  ],
  c: [
    'M-35 75 C80 15 210 80 180 165 C150 245 45 205 70 130 C90 65 205 115 325 260',
    'M-40 310 C45 220 145 225 175 300 C205 375 105 435 55 370 C5 305 100 255 210 285 C260 300 285 370 330 440',
    'M-20 510 C70 420 185 440 175 520'
  ],
  d: [
    'M-35 105 C70 20 195 55 200 145 C205 235 75 230 65 150 C55 70 180 85 330 245',
    'M-30 300 C55 215 145 235 170 300 C200 380 95 425 50 360 C5 295 115 250 200 300 C255 335 280 390 335 445',
    'M-20 500 C75 410 190 440 185 520 C180 585 75 565 45 510'
  ],
  e: [
    'M-40 90 C65 0 205 45 185 145 C165 235 45 205 65 120 C85 45 210 100 330 260',
    'M-30 290 C65 190 200 220 210 315 C220 405 85 425 55 345 C30 275 145 245 330 430',
    'M-20 500 C75 390 200 440 180 525 C165 585 65 565 45 510'
  ]
};

export const VARIANT_KEYS = Object.keys(DESIGNS);

export default function Thorns({ variant = 'a', className = '' }) {
  const paths = useMemo(() => DESIGNS[variant] || DESIGNS.a, [variant]);
  const uid = useId().replace(/:/g, '');

  return (
    <svg className={'thorns ' + className}
      viewBox="0 0 300 560"
      aria-hidden="true"
      focusable="false">
      <defs>
        <linearGradient id={'liquid-' + uid + '-' + variant} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#17171c"/>
          <stop offset=".13" stopColor="#55565e"/>
          <stop offset=".25" stopColor="#f5f5f8"/>
          <stop offset=".36" stopColor="#777983"/>
          <stop offset=".49" stopColor="#202127"/>
          <stop offset=".62" stopColor="#d9dbe1"/>
          <stop offset=".75" stopColor="#fff"/>
          <stop offset=".88" stopColor="#777983"/>
          <stop offset="1" stopColor="#17171c"/>
        </linearGradient>
        <linearGradient id={'shine-' + uid + '-' + variant} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".95"/>
          <stop offset=".25" stopColor="#fff" stopOpacity=".12"/>
          <stop offset=".55" stopColor="#050507" stopOpacity=".75"/>
          <stop offset=".8" stopColor="#fff" stopOpacity=".55"/>
          <stop offset="1" stopColor="#fff" stopOpacity=".08"/>
        </linearGradient>
        <filter id={'shadow-' + uid + '-' + variant} x="-40%" y="-30%" width="180%" height="160%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
      </defs>

      {paths.map((d, i) => (
        <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke="#000" strokeWidth="34" opacity=".7"
            transform="translate(3 7)" filter={`url(#shadow-${uid}-${variant})`}/>
          <path d={d} stroke="#09090d" strokeWidth="30"/>
          <path d={d} stroke={`url(#liquid-${uid}-${variant})`} strokeWidth="25"/>
          <path d={d} stroke={`url(#shine-${uid}-${variant})`} strokeWidth="13" opacity=".8"/>
          <path d={d} stroke="#fff" strokeWidth="2.2" opacity=".65"
            transform="translate(-1 -2)"/>
        </g>
      ))}

      {/* Sculptural bow-like crossings */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M105 278 C25 205 5 305 95 315 C140 320 150 280 105 278 C175 240 235 290 190 330 C150 365 95 320 105 278"
          stroke="#08080c" strokeWidth="31" transform="translate(2 5)"/>
        <path d="M105 278 C25 205 5 305 95 315 C140 320 150 280 105 278 C175 240 235 290 190 330 C150 365 95 320 105 278"
          stroke={`url(#liquid-${uid}-${variant})`} strokeWidth="24"/>
        <path d="M105 278 C25 205 5 305 95 315 C140 320 150 280 105 278 C175 240 235 290 190 330 C150 365 95 320 105 278"
          stroke={`url(#shine-${uid}-${variant})`} strokeWidth="11" opacity=".75"/>
      </g>
    </svg>
  );
}
