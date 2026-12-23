import { useEffect, useRef } from 'react';
import logo from '../assets/logo.webp';

// Footer logo: sways side to side in 3D with a shine passing over the chrome. Runs only while on screen.
export default function FootLogo() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const seen = new IntersectionObserver(([e]) => el.classList.toggle('live', e.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <a className="foot-logo" href="#/" aria-label="RIOT888 home">
      <span className="logo3d" ref={ref} style={{ '--logo': 'url(' + logo + ')' }}><img src={logo} alt="RIOT888" /></span>
    </a>
  );
}
