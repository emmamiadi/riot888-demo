# Phase 1: research and foundation

## Findings (storefront, 17 Dec 2026)
- 32 numbered items (001-033, no 027) and 4 bundles, priced KES 200 to 5,000.
- No categories or product descriptions on the listing page.
- Delivery is calculated separately by location; the brand contacts the buyer.
- Social link on the store: instagram.com/riot.888_ . No TikTok found there.
- Photos are matched to products by page order. Check them by eye.

## Design system
- Colour: #050505, #101010, #1A1A1A, silver #B9BDC3, white #EEF1F4, red #A32626 (sold-out only).
- Type: Pirata One (brand and display), Barlow Condensed (prices, buttons), Barlow (reading).
- Signature: one mirrored thorn sigil, later the basis for the 3D hero piece.
- Layout: product grid, two columns on phones; editorial treatment kept to the hero.

## Deploy on Cloudflare Pages
1. Push this folder to a GitHub repository.
2. Cloudflare dashboard: create a Pages project from that repository.
3. Framework preset Vite, build command `npm run build`, output `dist`.

## Before pitching or going live
- Product photos are hotlinked from the brand's Paystack listing. Get permission and host copies.
- Ask the brand: delivery and returns policy, materials, sizes, TikTok, and how they track stock and orders.
- Payment work: confirm in Paystack's docs whether custom-site payments would update Storefront stock or orders. Not yet checked.
