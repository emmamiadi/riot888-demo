const PAGES = {
  account: ['Account', 'Customer accounts are not part of this demo.'],
  about: ['About', 'RIOT888 is a Kenyan jewellery and accessories brand. The full story will be written with the brand.'],
  contact: ['Contact', 'Reach the brand on Instagram at @riot.888_.'],
  shipping: ['Shipping and delivery', 'Delivery fees are calculated separately based on your location. The store contacts you after your order.'],
  returns: ['Returns and exchanges', 'RIOT888 has not confirmed a returns policy for this demo.'],
  faqs: ['FAQs', 'Questions and answers will be added once RIOT888 confirms them.'],
  payment: ['Payment', 'The current store takes payment through Paystack. This demo takes no payments.'],
  privacy: ['Privacy policy', 'To be supplied by RIOT888. This demo sends your details nowhere.'],
  terms: ['Terms and conditions', 'To be supplied by RIOT888.'],
};

export default function Info({ slug }) {
  const [title, body] = PAGES[slug] || ['Page not found', 'That link does not lead anywhere.'];
  return <section className="center"><h1>{title}</h1><p>{body}</p><a className="cta" href="#/shop">Shop all pieces</a></section>;
}
