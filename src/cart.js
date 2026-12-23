import { useEffect, useState } from 'react';
import { products } from './data/products.js';

const KEY = 'riot888-bag';
export const MAX_QTY = 10;
const byId = Object.fromEntries(products.map((p) => [p.id, p]));

// Drops unknown or sold-out ids and bad quantities from saved data.
export const clean = (bag) => Object.fromEntries(
  Object.entries(bag || {}).filter(([id, q]) => byId[id]?.inStock && Number.isInteger(q) && q > 0)
    .map(([id, q]) => [id, Math.min(q, MAX_QTY)]),
);

const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; } };

export function useCart() {
  const [bag, setBag] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* storage blocked: bag lasts for this visit */ } }, [bag]);
  const setQty = (id, q) => setBag((b) => clean({ ...b, [id]: q }));
  const add = (id, q = 1) => setBag((b) => clean({ ...b, [id]: (b[id] || 0) + q }));
  const clear = () => setBag({});
  const lines = Object.entries(bag).map(([id, qty]) => ({ product: byId[id], qty }));
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0);
  return { lines, count, subtotal, add, setQty, clear };
}
