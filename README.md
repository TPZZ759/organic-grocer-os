# Real Food Australia (RFA)

**100% Ad-Free Certified Organic Supermarket — 1,509 Live-Synced Products, Monash-Aligned Low-FODMAP Mode, 63-Store Australia Delivery Map & Audited Non-Toxic Home Directory — Built for Every Australian.**

> **Live Web App (GitHub Pages — auto-synced every 6 hours):** [https://tpzz759.github.io/organic-grocer-os/](https://tpzz759.github.io/organic-grocer-os/)

Real Food Australia makes it effortless for any Australian household (ages 18 to 85) to browse **1,509 live-synced, in-stock Certified Organic & Biodynamic whole foods** (grass-fed/finished beef & lamb, pasture-raised poultry & eggs, wild-caught seafood only — zero farmed salmon) alongside **316 purity-vetted Non-Toxic Home & Body essentials**, filter for **Low-FODMAP**, verify live prices & stock directly against opposing stores in real time, and check out straight on each store's official website with items pre-filled in cart.

---

## Always-Alive Store Sync & Low-FODMAP Support

- **24/7 Automated 6-Hour Store Sync:** GitHub Actions ([deploy.yml](.github/workflows/deploy.yml)) automatically runs `node scripts/sync-catalog.mjs` every 6 hours to pull fresh prices, stock availability, and newly stocked seasonal products from all 8 Australian Shopify stores and redeploy GitHub Pages automatically.
- **Real-Time In-Browser Store Verification:** Because all 8 verified Australian Shopify stores support direct browser CORS, Real Food Australia checks live prices & stock straight from the opposing store the moment you open any **Product Safety Report**, click **Check Live Prices & Stock Now** in the shop (verifies 1,000+ SKUs in seconds), or open **Checkout** (auto-verifies every Shopify item before you pay).
- **Monash-Aligned Low-FODMAP Mode:** Every food product is classified (`Low FODMAP`, `Moderate FODMAP — Serve Limit`, or `High FODMAP`) by scanning both title and full ingredients (catching hidden garlic & onion inside bone broths, sauces, and sausages). Includes a 1-click **Low-FODMAP Friendly Only** shop filter, a dedicated **Low-FODMAP Organic** starter basket, and automatic basket trigger warnings.

---

## Live Preview

### 1. Clean Everyday Supermarket Storefront (1,502 Live-Verified Products)
Effortless aisle navigation, real store product photography, big center search, `Ships Australia-Wide` & state filters (VIC, NSW, QLD, WA), and a 1-click **`A+` Large Text** accessibility mode.

![Real Food Australia Storefront](docs/screenshots/01-storefront.png)

### 2. Slide-Over Basket Drawer & Free-Delivery Tracker
Adjust quantities, choose household size (`1–6 People`), track free-delivery thresholds per store, and see your daily vitamin & mineral score at a glance.

![Slide-Over Basket Drawer](docs/screenshots/02-basket-drawer.png)

### 3. Ingredients, Farm Origin & Toxin-Risk Safety Report on Every Product
Click any product to inspect its farm/brand origin, certification details (ACO, NASAA, Demeter, Southern Cross Certified, TGA), full ingredients, confirmed-absent toxins, cooking/storage tips, and per-100g nutrition.

![Product Ingredients, Origin & Safety Report](docs/screenshots/03-product-safety-report.png)

### 4. Interactive Australia-Wide Organic Delivery Map (63 Verified Stores)
Choose any city or state across **VIC, NSW, QLD, WA, SA, TAS, ACT & NT** to see overlapping delivery circles, local farmgates, not-for-profit co-ops, and Australia-wide couriers (powered by zero-API-key Esri Topo / OpenStreetMap tiles).

![Australia-Wide Organic Delivery Map](docs/screenshots/04-australia-delivery-map.png)

### 5. One-Stop Direct Store Checkout (Pre-Filled Carts · Never Auto-Pays)
Real Food Australia never processes payments, adds markups, or shows ads. Clicking checkout sends you straight to each verified Australian store's official cart with your exact items & quantities ready to review and pay.

![One-Stop Direct Store Checkout](docs/screenshots/05-direct-checkout.png)

---

## Complete National Catalog — 1,502 Live-Verified Products

| Supermarket Aisle | Live Products | Highlights |
|---|---|---|
| **Fresh Vegetables** | **126** | Organic potatoes, garlic, ginger, mushrooms, pumpkin, Tuscan kale, cos lettuce, celery, beetroot, broccoli, carrots, spinach, tomatoes, cucumbers, sweet potatoes & fresh herbs |
| **Fruit & Berries** | **77** | Organic Queensland bananas, Pink Lady apples, Valencia oranges, Packham pears, avocados, lemons, Medjool dates, fresh strawberries & frozen wild blueberries |
| **Meat & Poultry** | **195** | Whole free-range organic chicken, breasts, thighs, drumsticks, grass-fed scotch/eye/porterhouse steaks, beef & liver mince, Bultarra saltbush lamb, regenerative NSW & WA meats, nitrate-free bacon & preservative-free sausages |
| **Wild Seafood** | **10** | Wild sardines in organic EVOO (tins & glass jars), wild mackerel & wild Alaskan sockeye salmon (**zero farmed Atlantic salmon**) |
| **Eggs, Milk & Dairy** | **117** | Unhomogenised full-cream organic milk, aged cheddar, pot-set Greek yoghurt, pasture eggs, Demeter feta & haloumi, biodynamic grass-fed ghee & clean plant milks |
| **Bakery & Grains** | **89** | Biodynamic country & seeded sourdough loaves, Australian organic rolled oats, basmati & brown rice, ancient spelt pasta, quinoa, buckwheat & flours |
| **Pantry, Oils & Drinks** | **570** | Glass-jar passata, raw Australian honey, Bragg ACV w/ Mother, tahini, almond/nut butters, maple syrup, cold-pressed coconut oil & EVOO, organic bone broths, Fairtrade organic coffee, ceremonial matcha, raw cacao, Celtic sea salt & wholefood pantry staples |
| **Non-Toxic Home & Body** | **318** | Fluoride-free toothpaste, bamboo toothbrushes, PFAS-free silk floss, soapberries, fragrance-free laundry & dish care, pure oxygen bleach, NZ wool dryer balls, bamboo dish brushes, unbleached compostable cloths, Glasslock glass food containers, Castile soap, grass-fed tallow balm, Hurraw lip balm, magnesium oil, DEET-free insect repellent, Waters Co glass water filters & TGA-listed SunButter SPF 50 |

---

## Direct Store Checkout Across Australia

- **8 Verified Stores with 1-Click Pre-Filled Shopify Checkout (`/cart/<variantId>:<qty>,...`)**:
  - **Australian Organic Products** *(Ships Australia-Wide + Free Keysborough VIC Click & Collect)*
  - **Part & Parcel Australia** *(Ships Australia-Wide Plastic-Free)*
  - **Biome Eco Stores** *(B Corp · Ships Australia-Wide Plastic-Free)*
  - **Hagen's Organics** *(Melbourne Organic Butcher — SX Cert #25247)*
  - **Local Organic Delivery** *(Melbourne ACO/NASAA Organic Grocer)*
  - **Feather and Bone** *(Sydney & Regional NSW Regenerative Butcher)*
  - **Spray-Free Farmacy / Joy Wholefoods** *(Brisbane, Gold Coast & Sunshine Coast QLD)*
  - **Dirty Clean Food** *(Perth & South West WA Regenerative Farms)*
- **1-Click Same-Origin Cart Auto-Fill**:
  - **CERES Fair Food** *(Melbourne Not-for-Profit Social Enterprise)*
- **Guided Local Farmgates**:
  - **Peninsula Organic Farmgate**, **Holy Organic**, and 63 mapped regional distributors across all 8 states & territories.

---

## Universal Australian Starter Baskets

Load a complete weekly shop in 1 click, then customise anything:
1. **Weekly Essentials** — Balanced organic food meeting 27/27 Australian NHMRC daily vitamin & mineral targets
2. **Everyday Family** — Whole chicken, beef mince, full-cream milk, cheddar, sourdough, bananas, apples, potatoes, passata & spelt pasta
3. **Budget Organic** — Lowest-cost 100% certified organic complete nutrition (~$170/wk)
4. **Food + Clean Home** — Weekly organic groceries + audited non-toxic oral, laundry, dish & body care
5. **Ships AU-Wide** — 100% Australia-wide deliverable pantry & clean home staples for any postcode
6. **Low-FODMAP Organic** — 100% Certified Organic & Monash-aligned Low-FODMAP (zero onion, garlic, apples, pears, wheat, or high-lactose dairy)
7. **Clean Home Starter** — Non-toxic bathroom, laundry & kitchen essentials only

---

## Quick Start (Run Locally)

```bash
npm install
npm run dev
```

Or on Windows, double-click **`launch.bat`** to start locally at `http://localhost:5179`.

### Tech Stack & Privacy
- **Vite + React 19 + TypeScript + Tailwind CSS v4** (code-split national catalog for instant page loads)
- **Leaflet** (zero-API-key Esri World Topo / OpenStreetMap tiles)
- **Local-First Privacy**: Zero tracking, zero ads, zero sponsorships, zero accounts required.
