import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { priceOrder } from '../worker/index.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'));
const DB = { prepare: (sql) => ({ bind: (...a) => ({ run: async () => db.prepare(sql).run(...a), first: async () => db.prepare(sql).get(...a) }) }) };
const env = { DB, PAYSTACK_SECRET_KEY: 'sk_test_fake', PAYSTACK_WEBHOOK_SECRET: 'whsec_fake' };

test('server prices the bag and rejects bad input', () => {
  assert.equal(priceOrder([{ id: '001', qty: 2 }]), 500000);
  for (const bad of [[{ id: '032', qty: 1 }], [{ id: '001', qty: -1 }], [{ id: 'zzz', qty: 1 }], []]) assert.equal(priceOrder(bad), null);
});

const hook = (data, secret = 'whsec_fake') => {
  const body = JSON.stringify({ event: 'charge.success', data });
  const t = Math.floor(Date.now() / 1000);
  const sig = createHmac('sha512', secret).update(t + '.' + body).digest('hex');
  return worker.fetch(new Request('https://x/api/webhook', { method: 'POST', body, headers: { 'paystack-signature': `t=${t},v1=k1:${sig}` } }), env);
};
const status = () => db.prepare('SELECT status FROM orders').get().status;

test('webhook needs a valid signature and matching amount', async () => {
  db.prepare('INSERT INTO orders (reference,amount,currency,items,customer) VALUES (?,?,?,?,?)').run('r1', 500000, 'KES', '[]', '{}');
  const paid = { reference: 'r1', amount: 500000, currency: 'KES', status: 'success' };
  assert.equal((await hook(paid, 'wrong')).status, 401);
  await hook({ ...paid, amount: 100 });
  assert.equal(status(), 'pending');
  assert.equal((await hook(paid)).status, 200);
  assert.equal(status(), 'paid');
});
