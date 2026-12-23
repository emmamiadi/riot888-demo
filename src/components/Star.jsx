// Faceted four-point star: each point is split into a lit and a shaded facet, with a bevel rim and a glint.
// tone="red" is the cart badge colour.
const POINTS = [[12, 0], [24, 12], [12, 24], [0, 12]];
const INNER = [[14.4, 9.6], [14.4, 14.4], [9.6, 14.4], [9.6, 9.6]];
const TONES = {
  chrome: { lit: ['#ffffff', '#dcdce2', '#b9bac3', '#f1f1f5'], shade: ['#8b8c97', '#4f4f59', '#2c2c33', '#6b6c77'], glint: '#fff' },
  red: { lit: ['#ff93a8', '#ff6482', '#e8405f', '#ff7e96'], shade: ['#a01a38', '#6e0f24', '#4a0a1b', '#8a132d'], glint: '#ffd2da' },
};

export default function Star({ size = 18, className = '', tone = 'chrome', glint = true }) {
  const { lit, shade, glint: g } = TONES[tone];
  const c = [12, 12];
  const facets = POINTS.flatMap((p, i) => {
    const a = INNER[(i + 3) % 4], b = INNER[i];
    return [<path key={'l' + i} d={`M${c} L${a} L${p}Z`} fill={lit[i]} />, <path key={'s' + i} d={`M${c} L${p} L${b}Z`} fill={shade[i]} />];
  });
  return (
    <svg className={'star ' + className} width={size} height={size} viewBox="-1 -1 26 26" aria-hidden="true" focusable="false" style={{ filter: 'drop-shadow(0 1px 1.5px #000c)' }}>
      {facets}
      <path d="M12 0 14.4 9.6 24 12 14.4 14.4 12 24 9.6 14.4 0 12 9.6 9.6Z" fill="none" stroke="#0a0a0d" strokeWidth=".9" strokeLinejoin="round" />
      <path d="M12 1.6 13.4 9.2 M12 1.6 10.8 9" stroke={g} strokeOpacity=".9" strokeWidth=".6" fill="none" />
      {glint && <circle cx="12" cy="12" r="1.6" fill={g} fillOpacity=".85" />}
    </svg>
  );
}
