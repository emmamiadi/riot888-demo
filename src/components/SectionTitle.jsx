import Headline from './Headline.jsx';
import Star from './Star.jsx';

// Rule, star, italic chrome heading, star, rule. Optional line of text beneath.
export default function SectionTitle({ title, sub }) {
  return (
    <div className="stitle">
      <div className="srow"><span className="rule" /><Star size={30} /><Headline text={title} metal /><Star size={30} /><span className="rule" /></div>
      {sub && <p data-reveal>{sub}</p>}
    </div>
  );
}
