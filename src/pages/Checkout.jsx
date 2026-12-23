import { useState } from 'react';
import { formatKES } from '../data/products.js';

const FIELDS = [
  ['name', 'Full name', 'text', 'name'], ['phone', 'Phone number', 'tel', 'tel'], ['email', 'Email', 'email', 'email'],
  ['county', 'County', 'text', 'address-level1'], ['town', 'Town', 'text', 'address-level2'], ['address', 'Delivery address', 'text', 'street-address'],
];
const RULES = { phone: /^(\+?254|0)[17]\d{8}$/, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };
const HINTS = { phone: 'Use a Kenyan number like 0712345678.', email: 'Enter an email like name@example.com.' };

export default function Checkout({ cart }) {
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form'); // form | pay | success | failed
  const [order, setOrder] = useState(null);

  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const found = {};
    for (const [id, label] of FIELDS) {
      const v = data[id].trim();
      if (!v) found[id] = 'Enter your ' + label.toLowerCase() + '.';
      else if (RULES[id] && !RULES[id].test(v.replace(id === 'phone' ? /[\s-]/g : '', ''))) found[id] = HINTS[id];
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    setOrder({ ref: 'DEMO-' + Date.now().toString(36).toUpperCase(), total: cart.subtotal });
    setStep('pay');
  };

  if (step === 'success') return <section className="center"><h1>Demo order placed</h1><p>{order.ref}, {formatKES(order.total)}. No money moved and no order was sent.</p><a className="cta" href="#/shop">Keep shopping</a></section>;
  if (step === 'failed') return <section className="center"><h1>Payment not completed</h1><p>Your cart is still saved. This was a simulation.</p><button className="cta" onClick={() => setStep('pay')}>Try again</button></section>;
  if (cart.lines.length === 0) return <section className="center"><h1>Your cart is empty</h1><a className="cta" href="#/shop">Shop all pieces</a></section>;

  return (
    <section className="checkout">
      <h1>Checkout</h1>
      <p className="warn">Demonstration checkout. Nothing is charged or stored. Please don’t enter real details.</p>
      <ul className="summary">
        {cart.lines.map(({ product: p, qty }) => <li className="row" key={p.id}><span>{qty} × {p.name}</span><span>{formatKES(p.price * qty)}</span></li>)}
        <li className="row total"><span>Subtotal</span><span className="price">{formatKES(cart.subtotal)}</span></li>
      </ul>
      <p className="muted">Delivery is calculated separately and is not included.</p>
      {step === 'pay' ? (
        <div>
          <p>Paystack would open here. Choose an outcome to preview:</p>
          <div className="actions">
            <button className="cta" onClick={() => { cart.clear(); setStep('success'); }}>Simulate success</button>
            <button className="cta ghost" onClick={() => setStep('failed')}>Simulate failure</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          {FIELDS.map(([id, label, type, auto]) => (
            <label key={id}>{label}
              <input name={id} type={type} autoComplete={auto} aria-invalid={!!errors[id]} />
              {errors[id] && <span className="sold">{errors[id]}</span>}
            </label>
          ))}
          <button className="cta">Continue to demo payment</button>
        </form>
      )}
    </section>
  );
}
