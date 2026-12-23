import { createContext, useContext, useEffect, useState } from 'react';

const KEY = 'riot888-wishlist';
const Ctx = createContext({ has: () => false, toggle: () => {} });
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* storage blocked: list lasts this visit */ } }, [ids]);
  const value = { has: (id) => ids.includes(id), toggle: (id) => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])) };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useWishlist = () => useContext(Ctx);
