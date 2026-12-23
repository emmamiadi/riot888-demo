import { products } from './products.js';

// Bundles come from the store's "Bundles" category. The product name lists what is inside.
export const bundles = products.filter((p) => p.category === 'Bundles').map((p) => ({
  ...p,
  title: 'Bundle ' + p.code.slice(1),
  items: p.name.split(', '),
}));
