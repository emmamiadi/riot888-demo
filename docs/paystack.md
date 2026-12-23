# Paystack preparation (not activated)

Source: https://paystack.com/docs/v2/ke/payments/online/quickstart (read 17 Dec 2026).

## Needed from RIOT888
- Written authorisation, and their developer doing or approving the setup.
- Test secret key and webhook signing secret (`whsec_`), later the live ones, stored as Worker secrets.
- Webhook URL `https://<worker>/api/webhook` added in their Paystack dashboard.
- Confirmation of which channels (M-PESA, cards) are enabled.

## Flow (worker/index.js)
1. `POST /api/initialize`: the server prices the bag, stores a pending order, calls transaction/initialize.
2. The site opens checkout with `access_code` (Popup) or redirects to `authorization_url`.
3. `GET /api/verify/:reference` checks with Paystack.
4. `POST /api/webhook` verifies `paystack-signature`, then handles `charge.success`.
5. An order becomes paid only once, and only if amount and currency match. Otherwise it stays pending.
Older examples use an `x-paystack-signature` header; confirm in the dashboard which the account sends.

## Still to do before live payments
- Connect the checkout screen to these endpoints and show pending, success and failed states from the server.
- Stock: the server only checks the snapshot. It does not reserve stock or sync with the Storefront.
- Delivery fee is not charged here, matching the current arrangement.
- Customer notifications, an order view for the brand, rate limiting, data retention policy.
