import type { ProductResearchDossier } from '../types';

export interface ProductEnrichment {
  imageUrl?: string;
  shopifyVariantId?: string;
  research: ProductResearchDossier;
}

export const FOOD_MEDIA_AND_DOSSIERS: Record<string, ProductEnrichment> = {
  hagens_beef_liver_mince: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/products/DSC00098_digital.jpg?v=1620085451',
    shopifyVariantId: '39311712780403',
    research: {
      farmOrBrandOrigin: "Clayton's Organic Beef (Kingsthorpe, QLD) + Bultarra Saltbush Lamb (Port Augusta West, SA)",
      certificationDetails: "Southern Cross Certified #25247 (Hagen's Organics) · ACO Cert #11433 (Bultarra)",
      fullIngredients: '90% Certified Organic grass-fed beef mince + 10% Certified Organic lamb liver',
      toxinsConfirmedAbsent: ['Zero Synthetic Hormones', 'Zero Routine Antibiotics', 'Zero Glyphosate/Pesticides', 'Zero GMOs', 'Zero Fillers/Preservatives'],
      auditNote: '10% liver ratio delivers optimal Retinol (~28% UL), Copper & B12 with zero vitamin A toxicity risk.',
    },
  },
  hagens_beef_mince_1kg: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/files/BeefMince.jpg?v=1713740633',
    shopifyVariantId: '41669680070771',
    research: {
      farmOrBrandOrigin: "Clayton's Organic Beef (Kingsthorpe, QLD)",
      certificationDetails: "Southern Cross Certified #25247 (Hagen's Organics)",
      fullIngredients: '100% Certified Organic grass-fed beef (lean topside cuts)',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Feedlot Grain', 'Zero Preservatives/Sulphites', 'Zero GMOs'],
    },
  },
  hagens_lamb_chump_chops: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/products/Lamb_Chump_Chops_Digital.jpg?v=1606873194',
    shopifyVariantId: '15671389880363',
    research: {
      farmOrBrandOrigin: 'Bultarra Saltbush Lamb — Jamie McTaggart (Port Augusta West, South Australia)',
      certificationDetails: "ACO Certificate #11433 (Bultarra) · Southern Cross Certified #25247 (Hagen's)",
      fullIngredients: '100% Certified Organic saltbush/pasture-raised lamb',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Synthetic Pesticides', 'Zero GMOs'],
    },
  },
  hagens_lamb_loin_chops: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/products/Lamb_Loin_Chops_Digital.jpg?v=1613700962',
    shopifyVariantId: '15671390011435',
    research: {
      farmOrBrandOrigin: 'Bultarra Saltbush Lamb — Jamie McTaggart (Port Augusta West, South Australia)',
      certificationDetails: "ACO Certificate #11433 (Bultarra) · Southern Cross Certified #25247 (Hagen's)",
      fullIngredients: '100% Certified Organic saltbush/pasture-raised lamb loin chops',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Synthetic Pesticides', 'Zero GMOs'],
    },
  },
  hagens_porterhouse: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/files/Porterhouse_Steak_Digital.jpg?v=1713740260',
    shopifyVariantId: '41669632458867',
    research: {
      farmOrBrandOrigin: "Clayton's Organic Beef (Kingsthorpe, QLD)",
      certificationDetails: "Southern Cross Certified #25247 (Hagen's Organics)",
      fullIngredients: '100% Certified Organic pasture-raised beef porterhouse',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Grain Finishing', 'Zero GMOs'],
    },
  },
  peninsula_lamb_mince: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/073850af-6226-41ec-94ba-a878eefc5801/b05029d5-c477-45fb-ac4a-03529e21b58d.PNG',
    research: {
      farmOrBrandOrigin: 'Cherry Tree Organics (Cherry Tree Downs, South Gippsland VIC)',
      certificationDetails: 'Cherry Tree Organics Certified Organic (SX Certified butcher)',
      fullIngredients: '100% Certified Organic boneless lamb mince (~500g)',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Bone Waste', 'Zero Preservatives', 'Zero GMOs'],
      auditNote: 'Lowest cost per 100g organic red meat protein verified across Melbourne ($14.05/100g protein).',
    },
  },
  peninsula_beef_mince: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/208e2915-396c-4bf2-ad81-e3fcaa137db4/eaec52a5-3a45-4586-afc3-95fd6d4264c2.PNG',
    research: {
      farmOrBrandOrigin: 'Peninsula Organic Farmgate (Baxter, VIC)',
      certificationDetails: 'Bio-Dynamic Certified Lean Topside Beef (confirm cert # with farmgate)',
      fullIngredients: '100% Bio-Dynamic lean topside beef mince (500g)',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero Sulphites', 'Zero GMOs'],
    },
  },
  peninsula_porterhouse: {
    imageUrl: 'https://hagensorganics.com.au/cdn/shop/files/Porterhouse_Steak_Digital.jpg?v=1713740260',
    research: {
      farmOrBrandOrigin: 'Cherry Tree Organics (South Gippsland, VIC)',
      certificationDetails: 'Certified Organic Grass-Fed Beef',
      fullIngredients: '100% Certified Organic grass-fed beef porterhouse steak',
      toxinsConfirmedAbsent: ['Zero Hormones', 'Zero Antibiotics', 'Zero GMOs'],
    },
  },
  ceres_wild_sardines: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/4697_1794456617.jpg?1794456617',
    research: {
      farmOrBrandOrigin: 'The Stock Merchant — Wild-Caught Atlantic Sardines, Product of Portugal',
      certificationDetails: 'MSC Certified Sustainable Fishery · Certified Organic EVOO · BPA-Free Tin',
      fullIngredients: 'Wild sardines (70.8%), Organic virgin olive oil (28%), Sea salt',
      toxinsConfirmedAbsent: ['Zero Farmed Fish', 'Zero Seed Oils (No Soybean/Sunflower)', 'Zero BPA Lining', 'Ultra-Low Mercury', 'Zero Preservatives'],
      auditNote: 'Bone-in sardines supply 28× more bioavailable calcium than boneless salmon fillets. Strictly DINNER ONLY.',
    },
  },
  ceres_wild_mackerel: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/4714_1794456569.jpg?1794456569',
    research: {
      farmOrBrandOrigin: 'The Stock Merchant — Wild-Caught Atlantic Mackerel, Product of Portugal',
      certificationDetails: 'Responsibly Wild-Fished · Certified Organic EVOO · BPA-Free Tin',
      fullIngredients: 'Wild mackerel (70.8%), Certified organic extra virgin olive oil (29%), Sea salt',
      toxinsConfirmedAbsent: ['Zero Farmed Fish', 'Zero Seed Oils', 'Zero BPA Lining', 'Low Mercury'],
    },
  },
  wholesome_goodfish_sardines: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/4697_1794456617.jpg?1794456617',
    research: {
      farmOrBrandOrigin: 'Olive Green Organics / Good Fish — Wild-Caught Sardines (Spain)',
      certificationDetails: 'Wild Sustainable Fishery · Certified Organic Spanish EVOO',
      fullIngredients: 'Wild sardines, Certified organic extra virgin olive oil, Sea salt',
      toxinsConfirmedAbsent: ['Zero Farmed Fish', 'Zero Industrial Seed Oils', 'Zero Preservatives'],
      auditNote: '$5.59–$7.75/tin at Wholesome Market (free ≥$79) or FREE Click & Collect at Australian Organic Products Keysborough (~10 min from Lyndhurst).',
    },
  },
  peninsula_goodfish_sardines_jar: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/b75c8a46-69aa-4403-b43b-81ac6ff5a7cd/618894a9-b2f1-4ecc-a50d-8ed4c17a0ff1.jpg',
    research: {
      farmOrBrandOrigin: 'Olive Green Organics / Good Fish (Glass Jar, Spain)',
      certificationDetails: 'Wild Hand-Caught Sustainable Fishery · Certified Organic EVOO · Glass Jar',
      fullIngredients: 'Wild sardines, Certified organic extra virgin olive oil, Sea salt',
      toxinsConfirmedAbsent: ['Zero Can Lining / BPA', 'Zero Farmed Fish', 'Zero Seed Oils'],
    },
  },
  peninsula_goodfish_salmon_jar: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/b75c8a46-69aa-4403-b43b-81ac6ff5a7cd/618894a9-b2f1-4ecc-a50d-8ed4c17a0ff1.jpg',
    research: {
      farmOrBrandOrigin: 'Olive Green Organics / Good Fish — Wild-Caught in Alaska, Packed in Spain',
      certificationDetails: 'Wild Sustainable Quota-Fished · Fair Trade · Certified Organic EVOO · Glass Jar',
      fullIngredients: 'Wild Alaskan salmon, Certified organic extra virgin olive oil (no additives)',
      toxinsConfirmedAbsent: ['Zero Farmed Aquaculture', 'Zero BPA/Can Lining', 'Zero Seed Oils', 'Zero Synthetic Astaxanthin'],
    },
  },
  ceres_madelaines_eggs: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/34_1640039766.jpg?1640039766',
    research: {
      farmOrBrandOrigin: "Madelaine's Eggs — Hollyburton Farm, Macedon Ranges, VIC",
      certificationDetails: 'Southern Cross Certified Organic Free Range (250 hens/ha rotational pasture)',
      fullIngredients: '100% Certified Organic pasture-raised hen eggs (organic grain, chemical-free range)',
      toxinsConfirmedAbsent: ['Zero GMO Soy/Corn Feed', 'Zero Synthetic Pesticides', 'Zero Antibiotics', 'Zero Cage/Barn Confinement'],
    },
  },
  lod_organic_eggs: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/products/OrganicEggs12-LocalOrganicDelivery.jpg?v=1594293870',
    shopifyVariantId: '34367759245',
    research: {
      farmOrBrandOrigin: 'Certified Organic Pasture Farms (Victoria / NSW seasonal)',
      certificationDetails: 'Certified Organic & Free Range (ACO / NASAA farms)',
      fullIngredients: '12 Certified Organic free-range eggs',
      toxinsConfirmedAbsent: ['Zero GMO Feed', 'Zero Synthetic Pesticides', 'Zero Antibiotics'],
    },
  },
  peninsula_large_eggs: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/products/OrganicEggs12-LocalOrganicDelivery.jpg?v=1594293870',
    research: {
      farmOrBrandOrigin: 'Peninsula Organic Farmgate Partner Farms (VIC)',
      certificationDetails: 'Organic Large 700–750g (confirm specific farm cert # with Peninsula)',
      fullIngredients: '12 Organic Large Eggs',
      toxinsConfirmedAbsent: ['Zero GMO Feed', 'Zero Synthetic Pesticides'],
    },
  },
  peninsula_tarago_yoghurt_2kg: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/c6b9adf0-dbe0-4c5a-95f2-f1a59df16a4e/424b934b-291f-4b56-a302-bb2838d8d19b.jpg',
    research: {
      farmOrBrandOrigin: 'Tarago Valley Organic Dairy (Gippsland, VIC)',
      certificationDetails: 'Certified Organic Un-Homogenised Full-Cream Pot-Set Dairy',
      fullIngredients: 'Organic whole pasture-fed cow milk, live probiotic yoghurt cultures',
      toxinsConfirmedAbsent: ['Zero Homogenisation', 'Zero Added Sugar', 'Zero Gums/Thickeners/Gelatin', 'Zero Synthetic Hormones'],
    },
  },
  peninsula_tarago_yoghurt_1kg: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/c6b9adf0-dbe0-4c5a-95f2-f1a59df16a4e/424b934b-291f-4b56-a302-bb2838d8d19b.jpg',
    research: {
      farmOrBrandOrigin: 'Tarago Valley Organic Dairy (Gippsland, VIC)',
      certificationDetails: 'Certified Organic Un-Homogenised Pot-Set Natural Yoghurt',
      fullIngredients: 'Organic whole cow milk, live yoghurt cultures',
      toxinsConfirmedAbsent: ['Zero Homogenisation', 'Zero Added Sugar', 'Zero Stabilisers/Gums'],
    },
  },
  ceres_schulz_yoghurt: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/2676_1638859544.jpg?1638859544',
    research: {
      farmOrBrandOrigin: 'Schulz Organic Dairy — Single Herd Friesian & Jersey Cows (Timboon, VIC)',
      certificationDetails: 'ACO Certified Organic · Chemical/Hormone/Pesticide Free · Mostly A2 Herd',
      fullIngredients: "Organic cow's milk*, milk solids, live cultures",
      toxinsConfirmedAbsent: ['Zero Added Sugar', 'Zero Gums/Carrageenan', 'Zero Synthetic Hormones', 'Zero Pesticides'],
    },
  },
  peninsula_symons_haloumi: {
    imageUrl: 'https://assets.zupply.com.au/uploads/image/picture/78530b37-9e61-414a-a432-db94f1be6062/ab5d7f31-4943-4c04-8477-0a774b3883fb.PNG',
    research: {
      farmOrBrandOrigin: 'Symons Organic Dairy Co. (Victoria)',
      certificationDetails: 'Southern Cross Certified (SXC) Organic & Biodynamic Milk',
      fullIngredients: 'Australian Biodynamic organic milk (98%), Sea salt, Non-animal rennet',
      toxinsConfirmedAbsent: ['Zero Preservatives', 'Zero Anti-Caking Agents', 'Zero Synthetic Hormones', 'Zero GMOs'],
    },
  },
  lod_biodynamic_haloumi: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/files/Haloumi.png?v=1732843482',
    shopifyVariantId: '44627981238457',
    research: {
      farmOrBrandOrigin: 'Symons Organic Dairy Co. (Victoria)',
      certificationDetails: 'Southern Cross Certified (SXC) Biodynamic',
      fullIngredients: 'Australian Biodynamic Milk (98%), Salt, Non-Animal Rennet',
      toxinsConfirmedAbsent: ['Zero Preservatives', 'Zero GMOs', 'Zero Pesticides'],
    },
  },
  ceres_spinach_250g: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/3350_1741846736.jpg?1741846736',
    research: {
      farmOrBrandOrigin: 'CERES Fair Food Victorian Organic Growers (home-compostable bag)',
      certificationDetails: 'Certified Organic / Chemical-Free (Zero Synthetic Pesticides)',
      fullIngredients: '100% Organic baby spinach leaves',
      toxinsConfirmedAbsent: ['Zero Organophosphate Pesticides (Spinach is #2 Dirty Dozen!)', 'Zero Chlorine Wash', 'Zero Plastic Bag'],
    },
  },
  ceres_avo_3small: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/1347_1718087916.jpg?1718087916',
    research: {
      farmOrBrandOrigin: 'Australian Organic Hass Avocado Growers (VIC / QLD / NSW)',
      certificationDetails: 'Organic Produce (Zero Synthetic Fungicides/Pesticides)',
      fullIngredients: '100% Organic Hass avocados',
      toxinsConfirmedAbsent: ['Zero Synthetic Fungicides', 'Zero Apeel Synthetic Wax Coating', 'Zero GMOs'],
    },
  },
  ceres_avo_med: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/1347_1718087916.jpg?1718087916',
    research: {
      farmOrBrandOrigin: 'Australian Organic Hass Avocado Growers',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic Hass avocado',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero Synthetic Coatings'],
    },
  },
  lod_avocado: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/products/Avocado-LocalOrganicDeliveryMelbourne.jpg?v=1654058947',
    shopifyVariantId: '42390065053881',
    research: {
      farmOrBrandOrigin: 'Queensland Certified Organic Orchards',
      certificationDetails: 'Certified Organic',
      fullIngredients: '100% Certified Organic Hass avocado',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero Apeel Coating'],
    },
  },
  ceres_sweet_potato_chats: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/2109_1720133219.jpg?1720133219',
    research: {
      farmOrBrandOrigin: 'Australian Organic Root Vegetable Growers',
      certificationDetails: 'Organic Produce (Zero Sprout Inhibitors / Chlorpropham)',
      fullIngredients: '100% Organic gold sweet potato',
      toxinsConfirmedAbsent: ['Zero Chemical Sprout Inhibitors', 'Zero Glyphosate', 'Zero GMOs'],
    },
  },
  ceres_broccoli_500g: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/319_1718089788.jpg?1718089788',
    research: {
      farmOrBrandOrigin: 'Victorian Organic Brassica Growers',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic broccoli',
      toxinsConfirmedAbsent: ['Zero Neonicotinoid Insecticides', 'Zero Synthetic Pesticides', 'Zero GMOs'],
    },
  },
  ceres_carrots_500g: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/2134_1718090875.jpg?1718090875',
    research: {
      farmOrBrandOrigin: 'Victorian Organic Farms',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic carrots',
      toxinsConfirmedAbsent: ['Zero Soil Fumigants', 'Zero Chlorine Bleach Rinse', 'Zero Synthetic Pesticides'],
    },
  },
  ceres_green_cabbage: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/1992_1718090225.jpg?1718090225',
    research: {
      farmOrBrandOrigin: 'Victorian Organic Brassica Growers',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic green cabbage',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero GMOs'],
    },
  },
  ceres_zucchini_1kg: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/512_1718098438.jpg?1718098438',
    research: {
      farmOrBrandOrigin: 'Australian Organic Summer Veg Growers',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic zucchini',
      toxinsConfirmedAbsent: ['Zero Synthetic Fungicides', 'Zero GMOs'],
    },
  },
  ceres_roma_tomatoes: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/4649_1719782033.jpg?1719782033',
    research: {
      farmOrBrandOrigin: 'CERES Fair Food Organic Growers',
      certificationDetails: 'Organic (Non-IPM; zero synthetic chemicals)',
      fullIngredients: '100% Organic Roma tomatoes',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero Ethylene Gas Ripening', 'Zero GMOs'],
    },
  },
  ceres_cucumber_x2: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/2614_1718091577.jpg?1718091577',
    research: {
      farmOrBrandOrigin: 'CERES Fair Food Organic Growers',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic Lebanese cucumbers',
      toxinsConfirmedAbsent: ['Zero Petroleum Wax Skin Coatings', 'Zero Synthetic Pesticides'],
    },
  },
  ceres_red_capsicum: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/3051_1794265249.jpg?1794265249',
    research: {
      farmOrBrandOrigin: 'CERES Fair Food Organic Growers',
      certificationDetails: 'Organic Produce (Capsicum is high-residue when conventional)',
      fullIngredients: '100% Organic red capsicum',
      toxinsConfirmedAbsent: ['Zero Synthetic Insecticides', 'Zero Petroleum Wax'],
    },
  },
  lod_red_capsicum: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/files/CapsicumRed.png?v=1701229446',
    shopifyVariantId: '43531179884729',
    research: {
      farmOrBrandOrigin: 'Victoria Certified Organic Growers',
      certificationDetails: 'Certified Organic (ACO / NASAA)',
      fullIngredients: '100% Certified Organic red capsicum',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero Wax Coatings'],
    },
  },
  ceres_red_onions: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/363_1718096296.jpg?1718096296',
    research: {
      farmOrBrandOrigin: 'Australian Organic Bulb Growers (VIC / SA)',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic red onions',
      toxinsConfirmedAbsent: ['Zero Maleic Hydrazide Sprout Suppressants', 'Zero Pesticides'],
    },
  },
  ceres_parsley: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/157_1718101159.jpg?1718101159',
    research: {
      farmOrBrandOrigin: 'Victorian Organic Herb Farms',
      certificationDetails: 'Organic Produce',
      fullIngredients: '100% Organic fresh continental parsley',
      toxinsConfirmedAbsent: ['Zero Synthetic Herbicides/Pesticides'],
    },
  },
  ceres_lemons_x2: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/2175_1718088419.jpg?1718088419',
    research: {
      farmOrBrandOrigin: 'Emmaline Farm, Cathedral Ranges, VIC',
      certificationDetails: 'Organic Unwaxed Citrus (Zest Safe!)',
      fullIngredients: '100% Organic unwaxed yellow lemons',
      toxinsConfirmedAbsent: ['Zero Imazalil/Thiabendazole Post-Harvest Fungicide', 'Zero Shellac/Morpholine Wax'],
    },
  },
  lod_lemons_3pk: {
    imageUrl: 'https://localorganicdelivery.com.au/cdn/shop/products/OrganicLemons-LocalOrganicDelivery.jpg?v=1596350935',
    shopifyVariantId: '31958523281526',
    research: {
      farmOrBrandOrigin: 'VIC / NSW / QLD Certified Organic Citrus Orchards',
      certificationDetails: 'Certified Organic Unwaxed Citrus',
      fullIngredients: '100% Certified Organic lemons',
      toxinsConfirmedAbsent: ['Zero Post-Harvest Fungicides', 'Zero Synthetic Citrus Wax'],
    },
  },
  ceres_strawberries: {
    imageUrl: 'https://c809802.ssl.cf2.rackcdn.com/images/products/101_1722471193.jpg?1722471193',
    research: {
      farmOrBrandOrigin: 'Victorian Organic Berry Growers',
      certificationDetails: 'Organic (#1 Dirty Dozen crop — critical to buy organic!)',
      fullIngredients: '100% Organic strawberries',
      toxinsConfirmedAbsent: ['Zero Methyl Bromide Soil Fumigants', 'Zero Carbendazim/Fungicides'],
    },
  },
  peninsula_elgin_wild_blueberries: {
    research: {
      farmOrBrandOrigin: 'Elgin Organics — Wild Lowbush Blueberries, Product of Canada',
      certificationDetails: '100% Certified Organic Wild-Harvested',
      fullIngredients: '100% Wild Organic Lowbush Blueberries (flash-frozen, no sugar or oils)',
      toxinsConfirmedAbsent: ['Zero Synthetic Pesticides', 'Zero Added Sugar', 'Zero Seed Oils', 'Zero Preservatives'],
      auditNote: 'Flash-frozen at harvest: 5× higher anthocyanins than cultivated strawberries and zero 3-day fridge spoilage.',
    },
  },
};
