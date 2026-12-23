# RIOT888 demo concept (unofficial)

React + Vite storefront. No real orders or payments.

## Run and deploy
- Local: `npm install`, `npm run dev`
- Cloudflare Pages: connect the GitHub repo, preset Vite, build `npm run build`, output `dist`
- Tests (Node 22+): `npm test` (server pricing and webhook checks)

## Design
Built to match the supplied mockups (home and accessories pages): black and oxblood red with chrome-silver italic headings, star dividers, thorn ornaments, burgundy buttons.
- Hero slider, category tiles and the accessories banner use crops of the mockup photos (`src/assets/hero.jpg`, `banner.jpg`, `tile-*.jpg`). They are small (about 800px wide); replace them with the original high-resolution photos for production.
- Thorn clusters (`src/components/Thorns.jsx`) are smooth, fluted chrome horns drawn as SVG. `SideThorns.jsx` shows them in the page margins on desktop (1300px and wider), switching cluster as you scroll and never covering the content column.
- Headings have a chrome finish (reflection band, scratches, moving glint) with an occasional brief glitch on desktop. Stars are faceted chrome (`Star.jsx`).
- The logo hangs off the header (about 70% on it). The shop shows every product on one page.
- Headings use Syncopate (loaded from Google Fonts), body text Barlow.
- Products, names, prices and photos stay the real storefront catalogue. The mockup products are not in the store, so they are not used as items.
- Shop page filters: availability and category only (no price range). all products on one page, sort, grid and list views, wishlist hearts (saved in the browser).

## Latest additions
- Hero uses a thorn-crown transition (spikes sweep in from the left); weak phones get a fade, reduced motion gets none.
- "Built as a set" is a carousel over the four store bundles (arrows, swipe, dots, no autoplay). Clicking it opens the Bundles page (`#/bundles`, also in the menu).
- Phones have a thorn-claw menu button that opens a full-screen menu. Header icons and the cart badge are chrome and faceted-star styled (`Icons.jsx`, `Star.jsx`).

- Hero text is fixed ("Wear your Rebellion.", with Rebellion larger); only the photos change behind it, with the crown transition.
- "Built as a set" has its own section title and star divider above the bundle carousel.
- The footer logo leans side to side in 3D with a shine across the chrome (mid and full tiers, only while on screen).

## Where things are
- `src/data/products.js`: all product data (snapshot of 17 Dec 2026); `src/data/groups.js`: Jewellery, Accessories and Belts groupings
- `src/pages`, `src/components`, `src/cart.js`, `src/wishlist.jsx`: the site
- `worker/`: Paystack backend for later, not connected. See `docs/paystack.md`

## Tested
Bundled with esbuild and run in Chromium at 320, 390, 768 and 1366px: every page type, search, bag, reload persistence, demo checkout, broken images.
Not tested: the Vite build, other browsers, a real phone, live Paystack.

## Not built
3D product models (the 3D hero is brand ornament only, in plain WebGL), wishlist, account, TikTok link (none verified), model photography.

## Check with RIOT888
- Bundle 003 lists a black fur belt and Swirl Necklace; the necklace (019) shows sold out and one black fur belt (004) does too.
- Bundle 002 includes a ring buckle bracelet with no listing of its own.
- Photo-to-product matching, policies, brand copy, photo permission.

## Visual effects and device tiers
`src/fx.js` picks a tier once per visit: `off` (reduced motion or data saver), `lite` (weak or slow phones), `mid` (normal phones) or `full` (desktop with a mouse). Add `?fx=off|lite|mid|full` to the page address to preview any tier.
- lite: scroll reveals, image masks, split headlines, bag and drawer animation, oxblood hover states, still 3D logo
- mid: adds animated 3D logo, wipe and glitch hero cuts, drawing thorn dividers
- full: adds parallax, chrome cursor, magnetic buttons, mouse-wheel smoothing, floating 3D sculpture, liquid hero cuts, metallic sheen, hover zoom
- off: everything static, no animation runs
Effects code: `src/effects.js`, `src/components/` (Cursor, Sculpture, Linework, Headline, HeroStills, HeroVideo).
Not built: 3D product rotation (needs multi-angle photos); the gallery swipes instead.

## Hero video
Put clips in public/hero/ and list them in clips.json (see public/hero/README.md). An empty list shows the 3D hero.
