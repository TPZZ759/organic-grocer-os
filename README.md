# Real Food Australia (RFA)

**100% Ad-Free Certified Organic Groceries, 63-Store Australia Delivery Map & Audited Non-Toxic Home Directory — Built for Every Australian.**

Real Food Australia makes it effortless for any Australian household (ages 18 to 85) to shop strictly **Certified Organic & Biodynamic whole food** (grass-fed/finished red meat, pasture-raised poultry & eggs, wild-caught seafood only — zero farmed salmon) alongside **Full-INCI-audited Non-Toxic Home & Body essentials**, then check out directly on each Australian store's official website with items pre-filled in cart.

---

## Live Preview

### 1. Clean Everyday Supermarket Storefront (139 Live-Verified Products)
Effortless aisle navigation, real store product photography, big center search, `Ships Australia-Wide` filter, and a 1-click **`A+` Large Text** accessibility mode.

![Real Food Australia Storefront](docs/screenshots/01-storefront.png)

### 2. Slide-Over Basket Drawer & Free-Delivery Tracker
Adjust quantities, choose household size (`1–6 People`), track free-delivery thresholds per store, and see your daily vitamin & mineral score at a glance.

![Slide-Over Basket Drawer](docs/screenshots/02-basket-drawer.png)

### 3. Ingredients, Farm Origin & Toxin-Risk Safety Report on Every Product
Click any product to inspect its farm origin, certification body & number (ACO, NASAA, Demeter, Southern Cross Certified, TGA), full ingredients, confirmed-absent toxins, cooking/storage tips, and per-100g nutrition.

![Product Ingredients, Origin & Safety Report](docs/screenshots/03-product-safety-report.png)

### 4. Interactive Australia-Wide Organic Delivery Map (63 Verified Stores)
Choose any city or state across **VIC, NSW, QLD, WA, SA, TAS, ACT & NT** to see overlapping delivery circles, local farmgates, not-for-profit co-ops, and Australia-wide couriers (powered by zero-API-key Esri Topo / OpenStreetMap tiles).

![Australia-Wide Organic Delivery Map](docs/screenshots/04-australia-delivery-map.png)

### 5. One-Stop Direct Store Checkout (Pre-Filled Carts · Never Auto-Pays)
Real Food Australia never processes payments, adds markups, or shows ads. Clicking checkout sends you straight to each verified Australian store's official cart with your exact items & quantities ready to review and pay.

![One-Stop Direct Store Checkout](docs/screenshots/05-direct-checkout.png)

---

## What Is Inside (139 Verified Products Across Every Aisle)

| Supermarket Aisle | Items | Highlights |
|---|---|---|
| **Fresh Vegetables** | 33 | Organic potatoes, garlic, fresh ginger, Swiss Brown mushrooms, Kent pumpkin, Tuscan kale, baby cos lettuce, celery, beetroot, broccoli, carrots, spinach, tomatoes, cucumbers, sweet potatoes & herbs |
| **Fruit & Berries** | 8 | Organic Queensland bananas, Pink Lady apples, Valencia oranges, Packham pears, Medjool dates, fresh strawberries & Elgin frozen wild blueberries |
| **Meat & Poultry** | 16 | Whole free-range organic chicken, chicken breast/thighs/drumsticks, grass-fed scotch fillet, eye fillet, porterhouse, beef & liver mince, Bultarra saltbush lamb chops, nitrate-free bacon & preservative-free pork sausages |
| **Wild Seafood** | 7 | Wild sardines in organic EVOO (tins & glass jars), wild mackerel & wild Alaskan sockeye salmon (**zero farmed Atlantic salmon**) |
| **Eggs, Milk & Dairy** | 19 | Schulz unhomogenised full-cream organic milk, Symon's aged cheddar, pot-set Greek yoghurt, pasture eggs, Demeter feta & haloumi, Sol biodynamic grass-fed ghee & zero-gum oat milk |
| **Bakery & Grains** | 7 | CERES biodynamic country & seeded sourdough loaves, Australian organic rolled oats, Lotus basmati rice, Italian organic spelt spaghetti & organic quinoa puffs |
| **Pantry, Oils & Drinks** | 25 | Glass-jar organic passata, Australian raw organic honey, Bragg ACV w/ Mother, organic tahini, raw almond butter, maple syrup, cold-pressed coconut oil & cream, slow-simmered beef & chicken bone broths, Fairtrade organic coffee beans, ceremonial matcha, raw Criollo cacao, unrefined Celtic sea salt, EVOO & seeds |
| **Non-Toxic Home & Body** | 24 | Fluoride-free toothpaste, castor-bean bamboo toothbrush, PFAS-free silk floss, soapberries, Abode fragrance-free laundry & dish liquid, oxygen bleach, NZ wool dryer balls, bamboo dish brush, zero-plastic dish soap block, unbleached compostable cloths, Glasslock glass food containers, Castile soap, grass-fed tallow balm, Hurraw lip balm, magnesium oil, DEET-free insect repellent, Waters Co glass water filter & TGA-listed SunButter SPF 50 |

---

## Direct Store Checkout Integration

- **1-Click Pre-Filled Shopify Checkout (`/cart/<variantId>:<qty>,...`)**:
  - **Australian Organic Products** *(Ships Australia-Wide + Free Keysborough VIC Click & Collect)*
  - **Biome Eco Stores** *(Ships Australia-Wide Plastic-Free)*
  - **Hagen's Organics** *(Melbourne Organic Butcher — SX Cert #25247)*
  - **Local Organic Delivery** *(Melbourne ACO/NASAA Organic Grocer)*
- **1-Click Same-Origin Cart Auto-Fill (Bookmarklet & Script)**:
  - **CERES Fair Food** *(Not-for-Profit Social Enterprise — 100% mapped product slugs)*
- **Guided Direct Links & Multi-Tab Launch**:
  - **Peninsula Organic Farmgate**, **Holy Organic**, and verified direct Australian brands.

---

## Universal Australian Starter Baskets

Load a complete weekly shop in 1 click, then customise anything:
1. **Weekly Essentials** — Balanced organic food meeting 27/27 Australian NHMRC daily vitamin & mineral targets
2. **Everyday Family** — Whole chicken, beef mince, full-cream milk, cheddar, sourdough, bananas, apples, potatoes, passata & spelt pasta
3. **Budget Organic** — Lowest-cost 100% certified organic complete nutrition (~$170/wk)
4. **Food + Clean Home** — Weekly organic groceries + audited non-toxic oral, laundry, dish & body care
5. **Ships AU-Wide** — 100% Australia-wide deliverable pantry & clean home staples for any postcode
6. **Clean Home Starter** — Non-toxic bathroom, laundry & kitchen essentials only

---

## Quick Start (Run Locally)

```bash
npm install
npm run dev
```

Or on Windows, double-click **`launch.bat`** to start locally at `http://localhost:5179`.

### Tech Stack
- **Vite + React 19 + TypeScript + Tailwind CSS v4**
- **Leaflet** (Esri World Topo / OpenStreetMap zero-API-key tiles)
- **Local-First Privacy**: Zero tracking, zero ads, zero external accounts required (basket & preferences saved locally in your browser).
