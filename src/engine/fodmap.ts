import type { CatalogItem, FodmapProfile } from '../types';

/**
 * Monash-aligned FODMAP classifier for Real Food Australia.
 * Evaluates product name, category, and full ingredient list so hidden triggers
 * (e.g. garlic or onion inside bone broths, sausages, sauces, or crackers) are caught reliably.
 */
export function getItemFodmap(item: CatalogItem): FodmapProfile {
  if (item.fodmap) return item.fodmap;
  if (item.isNonFood || item.category === 'non_toxic_home') {
    return {
      level: 'na',
      triggers: [],
      safeServeNote: 'Non-food household or personal care item.',
    };
  }

  const title = item.name.toLowerCase();
  const ing = (item.research?.fullIngredients ?? '').toLowerCase();
  const combined = `${title} ${ing}`;

  // ── 1. HIGH-FODMAP CHECKS (including hidden ingredients in savoury foods) ──
  const highTriggers = new Set<string>();
  const highNotes: string[] = [];

  // Garlic & Onion (catch both fresh and hidden inside broths/sauces/sausages!)
  if (
    /\b(garlic|onion|shallot|leek|spring onion bulb|chive.*bulb)\b/i.test(combined) &&
    !/garlic[\s-]*infused|onion[\s-]*free|fodmap[\s-]*friendly|no\s+garlic|no\s+onion/i.test(combined)
  ) {
    highTriggers.add('Fructans (Garlic/Onion)');
    highNotes.push('Contains garlic or onion — swap to garlic-infused olive oil or green spring onion tops.');
  }

  // High-FODMAP Fruits & Sweeteners
  if (/\b(apple|pear\b|pears\b|mango|watermelon|cherr(?:y|ies)|peach|nectarine|plum\b|apricot|fig\b|figs|date\b|dates|medjool|sultana|raisin|prune|pomegranate|lychee|persimmon|feijoa|blackberry|blackberries)\b/i.test(title) && !/\bapple cider vinegar\b/i.test(title)) {
    highTriggers.add('Excess Fructose / Sorbitol');
    highNotes.push('High in excess fructose or polyols — swap to wild blueberries, strawberries, oranges, or firm bananas.');
  }

  if (/\b(honey|agave|high[\s-]*fructose|fructose|inulin|chicory\s+root|sorbitol|mannitol|xylitol|maltitol|erythritol)\b/i.test(combined)) {
    highTriggers.add('Excess Fructose / Polyols');
    highNotes.push('Sweetened with honey, agave, inulin or polyols — swap to pure organic maple syrup or rice malt syrup.');
  }

  // High-FODMAP Veg
  if (/\b(mushroom|portobello|shiitake|button mushroom|swiss brown|cauliflower|celery|snow pea|sugar snap|asparagus|artichoke|savoy cabbage|split pea)\b/i.test(title) && !/\boyster mushroom\b/i.test(title)) {
    highTriggers.add('Mannitol / Fructans');
    highNotes.push('High in mannitol or fructans — swap to oyster mushrooms, carrots, cucumbers, baby spinach, or Kent pumpkin.');
  }

  // High-FODMAP Legumes & Nuts
  if (/\b(cashew|pistachio|chickpea|lentil|black bean|kidney bean|baked bean|cannellini|borlotti|hummus|hommus|falafel|soy\s+bean|soy\s+milk|pea\s+protein|broad\s+bean|fava)\b/i.test(combined) && !/\b(canned|tinned)\s+(lentil|chickpea)/i.test(title)) {
    highTriggers.add('GOS & Fructans');
    highNotes.push('Legumes, cashews & pistachios are high in GOS — swap to pepitas, sunflower seeds, walnuts, hemp seeds, or macadamias.');
  }

  // High-FODMAP Lactose Dairy (regular milk, yoghurt, cream, ricotta, ice cream)
  if (
    item.category === 'eggs_dairy' &&
    /\b(milk\b|yoghurt|yogurt|kefir|ice cream|custard|ricotta|cottage cheese|cream cheese|milk powder)\b/i.test(title) &&
    !/\b(lactose[\s-]*free|coconut|almond|oat|macadamia|butter|ghee|cheddar|parmesan|feta|fetta|haloumi|halloumi|brie|camembert)\b/i.test(title)
  ) {
    highTriggers.add('Lactose');
    highNotes.push('Contains dairy lactose — swap to lactose-free yoghurt, aged cheddar, feta, haloumi, butter, or ghee.');
  }

  // High-FODMAP Wheat / Rye / Barley (excluding long-fermented pure sourdough handled in Moderate)
  if (
    /\b(wheat|rye\b|barley|couscous|semolina|bulgur|durum|spelt\s+(?:flour|pasta|spaghetti|penne|noodle))\b/i.test(combined) &&
    !/\b(sourdough|gluten[\s-]*free|buckwheat|tamari)\b/i.test(combined)
  ) {
    highTriggers.add('Fructans (Wheat/Rye)');
    highNotes.push('Wheat, rye & standard spelt pasta are high in fructans — swap to basmati rice, quinoa, buckwheat, or certified gluten-free pasta.');
  }

  if (highTriggers.size > 0) {
    return {
      level: 'high',
      triggers: [...highTriggers],
      safeServeNote: highNotes[0],
    };
  }

  // ── 2. MODERATE / SERVE-DEPENDENT FODMAP CHECKS ──
  if (/\bavocado\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['Sorbitol (Perseitol)'],
      safeServeNote: 'Low-FODMAP at 1/8–1/4 avocado (30–60g) per meal; becomes High-FODMAP at 1/2 whole avocado or more.',
    };
  }
  if (/\bsweet potato\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['Mannitol'],
      safeServeNote: 'Low-FODMAP up to 75g (1/2 cup) per meal; moderate at 100g+.',
    };
  }
  if (/\bbeetroot\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['Fructans & GOS'],
      safeServeNote: 'Fresh beetroot is Low-FODMAP in small 20g serves; high in larger portions.',
    };
  }
  if (/\bbroccoli\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['Fructans (Stalks)'],
      safeServeNote: 'Broccoli heads/florets are Low-FODMAP up to 75g per meal; limit stalks.',
    };
  }
  if (/\bsourdough\b/i.test(title)) {
    const isWholeRye = /\b(rye|wholewheat|wholemeal)\b/i.test(combined);
    return {
      level: 'moderate',
      triggers: ['Fructans (Reduced by Fermentation)'],
      safeServeNote: isWholeRye
        ? 'Slow fermentation lowers fructans, though wholewheat/rye loaves still require testing small 1-slice serves.'
        : 'Traditional slow-fermented white or spelt sourdough is Low-FODMAP at 2 slices (50–70g).',
    };
  }
  if (/\b(oats|oatmeal|porridge|oat milk)\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['GOS & Fructans (Large Serves)'],
      safeServeNote: /\boat milk\b/i.test(title)
        ? 'Low-FODMAP up to 125mL (1/2 cup) per serve.'
        : 'Rolled oats are Low-FODMAP up to 52g (1/2 cup uncooked) per meal.',
    };
  }
  if (/\b(almond|hazelnut)\b/i.test(title) && !/\balmond milk\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['GOS (Large Serves)'],
      safeServeNote: 'Low-FODMAP up to 1 tbsp almond butter or 10 whole almonds per serve.',
    };
  }
  if (/\b(coconut cream|coconut milk)\b/i.test(title)) {
    return {
      level: 'moderate',
      triggers: ['Sorbitol (Large Serves)'],
      safeServeNote: 'Low-FODMAP up to 60mL (1/4 cup) per serve; moderate above 120mL.',
    };
  }
  if (/\b(cabbage|zucchini|courgette|capsicum|fennel|flax|linseed|tahini|sesame|cacao|cocoa|chocolate|matcha|passata|tomato paste)\b/i.test(title)) {
    return {
      level: 'low',
      triggers: [],
      safeServeNote: 'Low-FODMAP in standard everyday serves (keep green cabbage ≤75g, zucchini ≤65g, flaxseed ≤1 tbsp, tahini ≤1 tbsp).',
    };
  }

  // ── 3. VERIFIED LOW-FODMAP WHOLE FOODS ──
  if (item.category === 'meat_organs' || item.category === 'wild_seafood') {
    return {
      level: 'low',
      triggers: [],
      safeServeNote: 'Naturally FODMAP-free pure animal protein & healthy fats (verify no garlic/onion rubs added when cooking).',
    };
  }

  if (item.category === 'eggs_dairy') {
    if (/\b(egg|eggs)\b/i.test(title)) {
      return {
        level: 'low',
        triggers: [],
        safeServeNote: 'Naturally zero-FODMAP whole protein — completely safe for strict Low-FODMAP diets.',
      };
    }
    if (/\b(butter|ghee|cheddar|parmesan|feta|fetta|haloumi|halloumi|brie|camembert)\b/i.test(title)) {
      return {
        level: 'low',
        triggers: [],
        safeServeNote: 'Virtually lactose-free (Low-FODMAP in standard 40g cheese or 1–2 tbsp butter/ghee serves).',
      };
    }
  }

  return {
    level: 'low',
    triggers: [],
    safeServeNote: 'Low-FODMAP friendly whole-food choice in standard everyday servings.',
  };
}

export function fodmapBadgeText(level: FodmapProfile['level']): string {
  switch (level) {
    case 'low':
      return 'Low FODMAP';
    case 'moderate':
      return 'Moderate FODMAP';
    case 'high':
      return 'High FODMAP';
    default:
      return '';
  }
}
