# NOMUD Cleaning Solutions — Website

Bilingual (GR/EN) storefront for NOMUD, built as a static site (HTML/CSS/JS).
Conceptually structured for WordPress + WooCommerce; ships here as a fast static prototype.

## Deploy to Cloudflare Pages (Git connection)

This repo is **already the deployable root** — no build step, no framework.

1. Create an empty repo on GitHub (e.g. `nomud-website`). **Do not** add a README/license (this repo already has files).
2. Push this folder (commands below).
3. In Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo.
4. Use these settings:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
   - **Root directory:** `/`
5. **Save and Deploy.** Live at `https://<project>.pages.dev`. Every `git push` redeploys automatically.

### Push commands

```bash
git remote add origin https://github.com/<your-user>/nomud-website.git
git branch -M main
git push -u origin main
```

## Structure

- `index.html` … Greek homepage (default language at root)
- `en/` … English mirror (WPML/Polylang-style separate pages)
- Pages: `shop`, `coffee-broker`, `unibroker`, `how-it-works`, `b2b`, `contact`, `about`, `cart`, `checkout`, `design-system`
- `assets/css/style.css` · `assets/js/main.js` (persistent cart via localStorage)
- `assets/img/`, `assets/video/` (product cutouts + Instagram reel loops)
- `_headers` … Cloudflare cache rules
- `woocommerce-products.csv` … WooCommerce import for both SKUs

## Notes

- Coffee Broker claim is strictly **pH-neutral**.
- UniBroker price (€14.95) is a placeholder — update in product/shop/JS if different.
- Cart, contact/B2B forms and checkout are front-end demos (no payment/email backend).
