import { useEffect, useRef } from 'react';
import { has } from '../fx.js';

// Native dialog gives focus trapping and Escape to close; we add a short slide-out before closing.
export default function Dialog({ open, onClose, className, label, children }) {
  const ref = useRef(null);
  const timer = useRef(0);
  useEffect(() => {
    const d = ref.current;
    clearTimeout(timer.current);
    if (open) {
      d.classList.remove('closing');
      if (!d.open) d.showModal();
    } else if (d.open) {
      if (has('drawer')) {
        d.classList.add('closing');
        timer.current = setTimeout(() => { d.close(); d.classList.remove('closing'); }, 240);
      } else d.close();
    }
    return () => clearTimeout(timer.current);
  }, [open]);
  return (
    <dialog ref={ref} className={className} aria-label={label} onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="inner">{children}</div>
    </dialog>
  );
}
