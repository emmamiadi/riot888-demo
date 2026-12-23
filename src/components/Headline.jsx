import { has } from '../fx.js';

// Words rise through a mask when scrolled into view. Plain text when motion is off.
export default function Headline({ as: Tag = 'h2', text, metal, className = '' }) {
  const cls = [className, metal && 'metal'].filter(Boolean).join(' ');
  if (!has('typo')) return <Tag className={cls || undefined}>{text}</Tag>;
  return (
    <Tag className={cls + ' hl'} data-split aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true">
          <span className="word"><span className="w" style={{ '--i': i }}>{w}</span></span>{' '}
        </span>
      ))}
    </Tag>
  );
}
