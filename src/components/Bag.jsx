import Dialog from './Dialog.jsx';
import Photo from './Photo.jsx';
import Star from './Star.jsx';
import Thorns from './Thorns.jsx';
import { formatKES } from '../data/products.js';
import { MAX_QTY } from '../cart.js';

export default function Bag({ open, onClose, cart, flash }) {
  return (
    <Dialog open={open} onClose={onClose} className="drawer" label="Shopping cart">
      <Thorns variant="b" className="drawer-thorns" />
      <div className="row"><h2 className="metal">Your cart ({cart.count})</h2><button onClick={onClose}>Close</button></div>
      <div className="drule"><i className="rule" /><Star size={20} /><i className="rule" /></div>
      {cart.lines.length === 0 && (
        <div className="empty"><Star size={36} /><p>Your cart is empty.</p><a className="herobtn" href="#/shop" onClick={onClose}>Shop all pieces <span aria-hidden="true">›</span></a></div>
      )}
      {cart.lines.map(({ product: p, qty }, n) => (
        <div className={'line' + (flash?.id === p.id ? ' added' : '')} key={p.id + (flash?.id === p.id ? flash.t : '')} style={{ '--n': n }}>
          <Photo file={p.images[0]} alt="" width={160} />
          <div>
            <p>{p.name}</p>
            <p className="price">{formatKES(p.price * qty)}</p>
            <div className="qty">
              <button onClick={() => cart.setQty(p.id, qty - 1)} aria-label={'One fewer ' + p.name}>−</button>
              <span>{qty}</span>
              <button onClick={() => cart.setQty(p.id, qty + 1)} disabled={qty >= MAX_QTY} aria-label={'One more ' + p.name}>+</button>
              <button onClick={() => cart.setQty(p.id, 0)}>Remove</button>
            </div>
          </div>
        </div>
      ))}
      {cart.lines.length > 0 && (
        <>
          <div className="row total"><span>Subtotal</span><span className="price">{formatKES(cart.subtotal)}</span></div>
          <p className="muted">Delivery is calculated separately, based on your location.</p>
          <a className="cta" href="#/checkout" onClick={onClose}>Checkout</a>
        </>
      )}
    </Dialog>
  );
}
