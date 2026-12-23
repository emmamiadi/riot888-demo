// Paystack backend for Phase Two. NOT connected to the demo site and not deployed.
// Needs: D1 binding DB (schema.sql), secrets PAYSTACK_SECRET_KEY and PAYSTACK_WEBHOOK_SECRET, var SITE_URL.
import { products } from '../src/data/products.js';

const API = 'https://api.paystack.co/transaction/';
const json = (body, status = 200) => Response.json(body, { status });

export function priceOrder(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50) return null;
  let total = 0;
  const seen = new Set();
  for (const { id, qty } of items) {
    const p = products.find((x) => x.id === id);
    if (!p || !p.inStock || seen.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 10) return null;
    seen.add(id);
    total += p.price * qty;
  }
  return total * 100; // Paystack amounts are in the currency subunit
}

export async function validSignature(raw, header, secret, now = Math.floor(Date.now() / 1000)) {
  if (!header || !secret) return false;
  const parts = header.split(',').map((s) => s.trim());
  const t = parts.find((s) => s.startsWith('t='))?.slice(2);
  if (!/^\d+$/.test(t || '') || Math.abs(now - Number(t)) > 300) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-512' }, false, ['verify']);
  for (const part of parts) {
    const hex = part.match(/^v1=[^:]+:([0-9a-f]{128})$/)?.[1];
    if (!hex) continue;
    const sig = Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', key, sig, enc.encode(t + '.' + raw))) return true;
  }
  return false;
}

// Idempotent: only a pending order with matching amount and currency can become paid.
const markPaid = (env, d) => d.status === 'success' && env.DB
  .prepare("UPDATE orders SET status='paid' WHERE reference=? AND amount=? AND currency=? AND status='pending'")
  .bind(d.reference, d.amount, d.currency).run();

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (request.method === 'POST' && pathname === '/api/initialize') {
      const body = await request.json().catch(() => null);
      const c = body?.customer;
      const amount = priceOrder(body?.items);
      if (!amount || !['name', 'phone', 'email', 'county', 'town', 'address'].every((k) => typeof c?.[k] === 'string' && c[k].trim() && c[k].length <= 200)) {
        return json({ error: 'Check your bag and delivery details.' }, 400);
      }
      const reference = 'R888-' + crypto.randomUUID();
      await env.DB.prepare('INSERT INTO orders (reference,amount,currency,items,customer) VALUES (?,?,?,?,?)')
        .bind(reference, amount, 'KES', JSON.stringify(body.items), JSON.stringify(c)).run();
      const res = await fetch(API + 'initialize', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.PAYSTACK_SECRET_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: c.email, amount, currency: 'KES', reference, callback_url: env.SITE_URL }),
      });
      const out = await res.json();
      if (!res.ok || !out.status) return json({ error: 'Payment could not start. Try again.' }, 502);
      return json({ reference, access_code: out.data.access_code, authorization_url: out.data.authorization_url });
    }

    const ref = pathname.match(/^\/api\/verify\/(R888-[0-9a-f-]{36})$/)?.[1];
    if (request.method === 'GET' && ref) {
      const res = await fetch(API + 'verify/' + ref, { headers: { Authorization: 'Bearer ' + env.PAYSTACK_SECRET_KEY } });
      const out = await res.json();
      if (res.ok && out.data) await markPaid(env, out.data);
      const row = await env.DB.prepare('SELECT status FROM orders WHERE reference=?').bind(ref).first();
      return row ? json({ status: row.status }) : json({ error: 'Order not found' }, 404);
    }

    if (request.method === 'POST' && pathname === '/api/webhook') {
      const raw = await request.text();
      if (!(await validSignature(raw, request.headers.get('paystack-signature'), env.PAYSTACK_WEBHOOK_SECRET))) return new Response('Invalid signature', { status: 401 });
      const event = JSON.parse(raw);
      if (event.event === 'charge.success') await markPaid(env, event.data);
      return new Response('ok');
    }

    return json({ error: 'Not found' }, 404);
  },
};
