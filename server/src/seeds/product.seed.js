import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Product from '../modules/product/product.model.js';
import createSlug from '../utils/slugify.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_IMAGE_DIR = path.resolve(__dirname, '../../../client/public/images/products');

/**
 * Priority-ordered export catalog matching the client's Excel sheet
 * strictly left-to-right (categories 1..10) and top-to-bottom (products).
 */
export const EXCEL_CATALOG_ITEMS = [
  // 1. HERBAL POWDER (1–11)
  { name: 'Moringa', slug: 'moringa-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 101 },
  { name: 'Amla', slug: 'amla-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 102 },
  { name: 'Aloe Vera', slug: 'aloe-vera-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 103 },
  { name: 'Wheatgrass', slug: 'wheatgrass-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 104 },
  { name: 'Alfalfa', slug: 'alfalfa-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 105 },
  { name: 'Tulsi (Holy Basil)', slug: 'tulsi-holy-basil-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 106 },
  { name: 'Neem', slug: 'neem-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 107 },
  { name: 'Rose Petal', slug: 'rose-petal-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 108 },
  { name: 'Indigo / Henna Powder', slug: 'indigo-henna-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 109 },
  { name: 'Hibiscus', slug: 'hibiscus-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 110 },
  { name: 'Chamomile', slug: 'chamomile-powder', categorySlug: 'herbal-powder', forms: ['Whole', 'Cut/sifted (C/S)', 'Powdered', 'Tea-bag Cut (TBC)'], priorityOrder: 111 },

  // 2. SPICES AND SEASONING (1–20)
  { name: 'Chilli', slug: 'red-chilli', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 201 },
  { name: 'Turmeric', slug: 'turmeric-whole-ground', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 202 },
  { name: 'Clove', slug: 'clove', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 203 },
  { name: 'Green Cardamom', slug: 'green-cardamom', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 204 },
  { name: 'Oregano', slug: 'oregano', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 205 },
  { name: 'Chilli Flakes', slug: 'chilli-flakes', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 206 },
  { name: 'Cumin', slug: 'cumin-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 207 },
  { name: 'Coriander', slug: 'coriander-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 208 },
  { name: 'Fennel', slug: 'fennel-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 209 },
  { name: 'Mustard', slug: 'mustard-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 210 },
  { name: 'Ajwain', slug: 'ajwain-carom-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 211 },
  { name: 'Sesame Seeds', slug: 'sesame-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 212 },
  { name: 'Cinnamon / Cassia', slug: 'cinnamon-cassia', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 213 },
  { name: 'Black Pepper', slug: 'black-pepper', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 214 },
  { name: 'Curry Powder', slug: 'curry-powder', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 215 },
  { name: 'Fenugreek', slug: 'fenugreek-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 216 },
  { name: 'Himalayan Pink Salt', slug: 'himalayan-pink-salt', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 217 },
  { name: 'Star Anise', slug: 'star-anise', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 218 },
  { name: 'Bay Leaf', slug: 'bay-leaf', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 219 },
  { name: 'Celery Seed', slug: 'celery-seeds', categorySlug: 'spices-and-seasoning', forms: ['Whole', 'Ground', 'Blends', 'Seeds'], priorityOrder: 220 },

  // 3. DEHYDRATED VEGETABLES & FRUIT (1–12)
  { name: 'Onion', slug: 'dehydrated-onion', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 301 },
  { name: 'Garlic', slug: 'dehydrated-garlic', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 302 },
  { name: 'Ginger', slug: 'dehydrated-ginger', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 303 },
  { name: 'Potato', slug: 'dehydrated-potato', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 304 },
  { name: 'Carrot', slug: 'dehydrated-carrot', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 305 },
  { name: 'Beetroot', slug: 'dehydrated-beetroot', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 306 },
  { name: 'Fried Onion', slug: 'fried-crispy-onion', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 307 },
  { name: 'Tomato', slug: 'dehydrated-tomato', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 308 },
  { name: 'Spinach', slug: 'dehydrated-spinach', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 309 },
  { name: 'Mango', slug: 'dehydrated-mango', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 310 },
  { name: 'Banana', slug: 'dehydrated-banana', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 311 },
  { name: 'Strawberry', slug: 'dehydrated-strawberry', categorySlug: 'dehydrated-vegetables-and-fruit', forms: ['Minced', 'Chopped', 'Flakes', 'Kibbled', 'Granules', 'Powdered'], priorityOrder: 312 },

  // 4. SUPERFOODS (1–10)
  { name: 'Psyllium Husk', slug: 'psyllium-husk-powder', categorySlug: 'superfoods', forms: ['Whole Husk', 'Powdered'], priorityOrder: 401 },
  { name: 'Flax Seeds', slug: 'flax-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds', 'Ground'], priorityOrder: 402 },
  { name: 'Chia Seeds', slug: 'chia-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds'], priorityOrder: 403 },
  { name: 'Watermelon Seeds', slug: 'watermelon-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds', 'Kernels'], priorityOrder: 404 },
  { name: 'Makhana (Fox Nuts)', slug: 'makhana-fox-nuts', categorySlug: 'superfoods', forms: ['Whole Puffed', 'Graded'], priorityOrder: 405 },
  { name: 'Dill Seeds', slug: 'dill-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds'], priorityOrder: 406 },
  { name: 'Quinoa', slug: 'quinoa', categorySlug: 'superfoods', forms: ['Whole Grain'], priorityOrder: 407 },
  { name: 'Sunflower Seeds', slug: 'sunflower-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds', 'Kernels'], priorityOrder: 408 },
  { name: 'Black Seed (Nigella Seeds)', slug: 'black-seed-nigella', categorySlug: 'superfoods', forms: ['Whole Seeds'], priorityOrder: 409 },
  { name: 'Basil Seeds', slug: 'basil-seeds', categorySlug: 'superfoods', forms: ['Whole Seeds'], priorityOrder: 410 },

  // 5. PERSONAL CARE RAW MATERIALS (Sub-boxes: Vegetable Oils, Essential Oils, Chemical Raw Material + Herbal Extracts)
  { name: 'Castor Oil', slug: 'castor-oil-and-derivatives', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', hsCode: '1515.30', botanicalName: 'Ricinus communis', forms: ['Cold Pressed', 'Refined FSG', 'Hydrogenated'], priorityOrder: 501 },
  { name: 'Neem Oil', slug: 'neem-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Cold Pressed', 'Expeller Pressed'], priorityOrder: 502 },
  { name: 'Moringa Oil', slug: 'moringa-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Cold Pressed', 'Carrier Grade'], priorityOrder: 503 },
  { name: 'Sunflower Oil', slug: 'sunflower-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Refined', 'Cold Pressed'], priorityOrder: 504 },
  { name: 'Coconut Oil', slug: 'coconut-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Virgin', 'Refined', 'Fractionated'], priorityOrder: 505 },
  { name: 'Jojoba Oil', slug: 'jojoba-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Golden Cold Pressed', 'Colorless'], priorityOrder: 506 },
  { name: 'Black Seed Oil', slug: 'black-seed-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-vegetable-oils', forms: ['Cold Pressed'], priorityOrder: 507 },

  { name: 'Peppermint', slug: 'peppermint-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Steam Distilled Essential Oil'], priorityOrder: 508 },
  { name: 'Lavender', slug: 'lavender-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Steam Distilled Essential Oil'], priorityOrder: 509 },
  { name: 'Tea Tree', slug: 'tea-tree-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Steam Distilled Essential Oil'], priorityOrder: 510 },
  { name: 'Lemon / Sweet Orange', slug: 'lemon-sweet-orange-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Cold Pressed Essential Oil'], priorityOrder: 511 },
  { name: 'Ginger', slug: 'ginger-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Steam Distilled Essential Oil'], priorityOrder: 512 },
  { name: 'Garlic', slug: 'garlic-essential-oil', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-essential-oils', forms: ['Steam Distilled Essential Oil'], priorityOrder: 513 },

  { name: 'Herbal Extracts', slug: 'herbal-botanical-extracts', categorySlug: 'personal-care-raw-materials', subCategorySlug: null, hsCode: '1302.19', forms: ['Dry Powder Extract', 'Liquid Extract'], priorityOrder: 514 },
  { name: 'Isopropyl Alcohol', slug: 'isopropyl-alcohol', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-chemical-raw-material', forms: ['99.9% Technical / Cosmetic Grade'], priorityOrder: 515 },
  { name: 'Guar Gum', slug: 'guar-gum', categorySlug: 'personal-care-raw-materials', subCategorySlug: 'personal-care-raw-materials-chemical-raw-material', forms: ['Cosmetic / Technical Powder'], priorityOrder: 516 },

  // 6. PULSES, RICE & AGRICULTURE (13 direct + Basmati Rice + Non-Basmati Rice + Maida)
  { name: 'Peanut', slug: 'peanuts-groundnuts', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole In-Shell', 'Bold / Java Kernels', 'Blanched'], priorityOrder: 601 },
  { name: 'Chickpeas / Split Chickpeas', slug: 'chickpeas-split-chickpeas', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Kabuli / Desi', 'Split (Chana Dal)'], priorityOrder: 602 },
  { name: 'Husked Coconut / Desiccated Coconut', slug: 'coconut-husked-desiccated', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Husked Whole', 'Desiccated Fine / Medium'], priorityOrder: 603 },
  { name: 'Wheat Flour', slug: 'wheat-flour-atta', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Wheat Chakki Atta'], priorityOrder: 604 },
  { name: 'Gram Flour', slug: 'gram-flour-besan', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Fine Besan Flour'], priorityOrder: 605 },
  { name: 'Rice Flour', slug: 'rice-flour', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Fine Milled Powder'], priorityOrder: 606 },
  { name: 'Mung Bean', slug: 'mung-bean', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Green', 'Split'], priorityOrder: 607 },
  { name: 'Jaggery', slug: 'jaggery', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Blocks / Cubes', 'Powdered'], priorityOrder: 608 },
  { name: 'Kidney Beans', slug: 'kidney-beans', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Dried Beans'], priorityOrder: 609 },
  { name: 'Red Lentil', slug: 'red-lentils', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole', 'Split (Masoor Dal)'], priorityOrder: 610 },
  { name: 'Millets (Sorghum, Ragi, Pearl Millet)', slug: 'millets-sorghum-ragi-pearl', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Cleaned Grains'], priorityOrder: 611 },
  { name: 'Pigeon Pea', slug: 'pigeon-pea-toor-dal', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole', 'Split (Toor Dal)'], priorityOrder: 612 },
  { name: 'Black Lentil', slug: 'black-lentils-urad', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Whole Black', 'Split / Washed (Urad Dal)'], priorityOrder: 613 },

  { name: '1211 Sella / Golden Sella Rice', slug: '1121-golden-sella-raw-basmati-rice', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: 'pulses-rice-and-agriculture-basmati-rice', forms: ['Golden Sella', 'Creamy Sella', 'Raw / Steam'], priorityOrder: 614 },
  { name: '1509 Basmati Rice', slug: '1509-basmati-rice', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: 'pulses-rice-and-agriculture-basmati-rice', forms: ['Steam', 'Sella', 'Raw'], priorityOrder: 615 },
  { name: 'Pusa Basmati Rice', slug: 'pusa-basmati-rice', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: 'pulses-rice-and-agriculture-basmati-rice', forms: ['Steam', 'Sella', 'Raw'], priorityOrder: 616 },

  { name: 'IR64 Non-Basmati Rice', slug: 'ir64-non-basmati-rice', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: 'pulses-rice-and-agriculture-non-basmati-rice', forms: ['Parboiled 5% Broken', 'Raw White'], priorityOrder: 617 },

  { name: 'Refined Wheat Flour (Maida)', slug: 'refined-wheat-flour-maida', categorySlug: 'pulses-rice-and-agriculture', subCategorySlug: null, forms: ['Fine Bakery Grade'], priorityOrder: 618 },

  // 7. ANIMAL FEED (1–6)
  { name: 'Yellow Corn', slug: 'yellow-corn-feed', categorySlug: 'animal-feed', forms: ['Whole Feed Maize'], priorityOrder: 701 },
  { name: 'Corn Grits', slug: 'corn-grits-feed', categorySlug: 'animal-feed', forms: ['Coarse / Medium Grits'], priorityOrder: 702 },
  { name: 'Green Millet', slug: 'green-millet-feed', categorySlug: 'animal-feed', forms: ['Whole Cleaned Feed Grain'], priorityOrder: 703 },
  { name: 'Animal Millet', slug: 'animal-feed-millet', categorySlug: 'animal-feed', forms: ['Feed Grade Whole Grain'], priorityOrder: 704 },
  { name: 'Soya', slug: 'soya-feed-grain', categorySlug: 'animal-feed', forms: ['Soybean Meal (DOC)', 'Whole Feed Soya'], priorityOrder: 705 },
  { name: 'Safflower', slug: 'safflower-feed', categorySlug: 'animal-feed', forms: ['Safflower Seeds', 'De-Oiled Meal'], priorityOrder: 706 },

  // 9. FRESH FRUIT & VEGETABLES (1–7)
  { name: 'Onion', slug: 'onion-fresh', categorySlug: 'fresh-fruit-and-vegetables', forms: ['Fresh Whole, Graded'], priorityOrder: 901 },
  { name: 'Ginger', slug: 'ginger-fresh', categorySlug: 'fresh-fruit-and-vegetables', forms: ['Fresh Whole, Washed'], priorityOrder: 902 },
  { name: 'Mango (Seasonal)', slug: 'mango-fresh', categorySlug: 'fresh-fruit-and-vegetables', availability: 'Seasonal', forms: ['Fresh Whole, Export Graded'], priorityOrder: 903 },
  { name: 'Banana', slug: 'banana-fresh', categorySlug: 'fresh-fruit-and-vegetables', forms: ['Fresh Green Cavendish'], priorityOrder: 904 },
  { name: 'Pomegranate', slug: 'pomegranate-fresh', categorySlug: 'fresh-fruit-and-vegetables', availability: 'Seasonal', forms: ['Fresh Whole, Graded'], priorityOrder: 905 },
  { name: 'Drumstick', slug: 'drumstick-fresh', categorySlug: 'fresh-fruit-and-vegetables', forms: ['Fresh Moringa Pods'], priorityOrder: 906 },
  { name: 'Green Chilli', slug: 'green-chilli-fresh', categorySlug: 'fresh-fruit-and-vegetables', forms: ['Fresh Whole, Graded'], priorityOrder: 907 },

  // 10. OTHERS (1–2)
  { name: 'Honey', slug: 'pure-natural-honey', categorySlug: 'others', forms: ['Raw Filtered', 'Bulk Drums'], priorityOrder: 1001 },
  { name: 'Fruit Pulp', slug: 'aseptic-fruit-pulp', categorySlug: 'others', forms: ['Aseptic Bag in Drum (215 kg)'], priorityOrder: 1002 },
];

// Legacy detailed entries preserved for direct PDP routes and API/evaluation tests
export const LEGACY_PRODUCTS = [
  {
    name: 'Ashwagandha Extract',
    slug: 'ashwagandha-extract',
    categorySlug: 'nutraceutical-raw-materials',
    hsCode: '1302.19',
    botanicalName: 'Withania somnifera',
    origin: ['India'],
    forms: ['Standardized Dry Powder Extract (1.5%–5% Withanolides)', '10:1 Root Extract'],
    shortDescription:
      'HPLC-standardized botanical root extract with certified Withanolide active markers for dietary supplements and wellness formulations.',
    description:
      'Extracted from select dried roots of Indian Withania somnifera and standardized to defined concentrations of total withanolides verified by HPLC. Raw botanical ingredient supplied to dietary supplement manufacturers.',
    specs: [
      { key: 'Total Withanolides (HPLC)', value: '1.5% – 5.0%', unit: '%' },
      { key: 'Particle Size', value: '100% passing 80 mesh', unit: 'Mesh' },
      { key: 'Loss on Drying', value: '≤ 5.0%', unit: 'wt %' },
    ],
    packing: [{ type: 'Fiber Drum with Double PE Liners', size: '25 kg net' }],
    moq: { value: 100, unit: 'kg' },
    priorityOrder: 950,
    attributes: { legacyCatalog: true },
  },
  {
    name: 'Soybean Meal (DOC)',
    slug: 'soybean-meal',
    categorySlug: 'animal-feed',
    hsCode: '2304.00',
    origin: ['India'],
    forms: ['Solvent-Extracted Meal (DOC 46–48%)', 'Feed Pellets'],
    shortDescription:
      'High-protein solvent-extracted soybean meal for poultry, cattle, swine, and aquaculture feed formulations.',
    description:
      'High-protein solvent-extracted soybean meal supplied in bulk container volumes for commercial animal feed mills.',
    specs: [{ key: 'Crude Protein', value: '46% – 48%', unit: 'wt %' }],
    packing: [{ type: 'PP Woven Bags', size: '50 kg net' }],
    moq: { value: 1, unit: '20ft FCL' },
    priorityOrder: 951,
    attributes: { legacyCatalog: true },
  },
];

const buildProductDescriptions = (item) => {
  const formsStr = Array.isArray(item.forms) && item.forms.length > 0 ? item.forms.join(', ') : 'custom export grades';
  const shortDescription =
    item.shortDescription ||
    `Export-grade ${item.name} supplied in commercial container volumes (${formsStr}) with verified quality specifications.`;
  const description =
    item.description ||
    `${item.name} is sourced directly from verified Indian growing belts and processing partners by JHS GLOBAL. Available in ${formsStr} with moisture-barrier bulk export packaging (25kg PP/paper bags, 200kg drums, 1000kg IBC totes, or private-label retail packs) and complete export documentation on request.`;
  return { shortDescription, description };
};

export const seedProducts = async (categoryMap) => {
  logger.info('Seeding demand-prioritized export catalog products...');

  const allItems = [...EXCEL_CATALOG_ITEMS, ...LEGACY_PRODUCTS];
  const activeSlugs = new Set(allItems.map((i) => i.slug));

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of allItems) {
    const parentCat =
      categoryMap?.get(item.categorySlug) ||
      (await Product.sequelize.models.Category.findOne({ where: { slug: item.categorySlug } }));

    if (!parentCat) {
      logger.warn(`Skipping ${item.name}: category ${item.categorySlug} not found`);
      continue;
    }

    let subCat = null;
    if (item.subCategorySlug) {
      subCat =
        categoryMap?.get(item.subCategorySlug) ||
        (await Product.sequelize.models.Category.findOne({ where: { slug: item.subCategorySlug } }));
    }

    const slug = item.slug || createSlug(item.name);
    let imageSlug = slug;
    let imageFilePath = path.join(PRODUCTS_IMAGE_DIR, `${imageSlug}.webp`);
    if (!fs.existsSync(imageFilePath)) {
      if (item.subCategorySlug === 'personal-care-raw-materials-vegetable-oils') {
        imageSlug = 'vegetable-oils-cosmetic';
      } else if (item.subCategorySlug === 'personal-care-raw-materials-essential-oils') {
        imageSlug = 'essential-oils-cosmetic';
      }
      imageFilePath = path.join(PRODUCTS_IMAGE_DIR, `${imageSlug}.webp`);
    }
    const hasImageOnDisk = fs.existsSync(imageFilePath);

    const imagePayload = hasImageOnDisk
      ? [
          {
            url: `/images/products/${imageSlug}.webp`,
            alt: `${item.name} — JHS GLOBAL Export Supply`,
            isHero: true,
            width: 800,
            height: 600,
            aiGenerated: true,
          },
        ]
      : [];

    const { shortDescription, description } = buildProductDescriptions(item);

    const productPayload = {
      name: item.name,
      slug,
      categoryId: parentCat.id,
      subCategoryId: subCat?.id || null,
      hsCode: item.hsCode || null,
      availability: item.availability || 'Year-round',
      botanicalName: item.botanicalName || '',
      origin: item.origin || ['India'],
      forms: item.forms || [],
      grades: item.grades || ['Export Grade'],
      shortDescription,
      description,
      images: imagePayload,
      specs: item.specs || [],
      attributes: item.attributes || { verified: false, excelPriority: true },
      packing: item.packing || [
        { type: 'PP Moisture-Barrier Bags / Paper Sacks', size: '25 kg / 50 kg net', notes: 'Custom bulk or retail OEM packing available' },
      ],
      moq: item.moq || { value: 1, unit: '20ft FCL' },
      shelfLife: item.shelfLife || '',
      storage: item.storage || 'Store in a cool, dry place away from direct sunlight.',
      incoterms: ['FOB', 'CIF', 'CFR'],
      ports: ['Port of loading agreed per order'],
      leadTime: 'Agreed upon order confirmation',
      containerLoad: { fcl20: '', fcl40: '', lcl: '' },
      documents: [],
      certificateIds: [],
      tags: [
        item.name.toLowerCase(),
        ...(item.forms || []).map((f) => f.toLowerCase()),
        parentCat.name.toLowerCase(),
        (subCat?.name || '').toLowerCase(),
      ].filter(Boolean),
      isFeatured: item.priorityOrder <= 205 || item.priorityOrder === 501 || item.priorityOrder === 614,
      isActive: true,
      isPrivateLabelAvailable: true,
      priorityOrder: item.priorityOrder,
      seo: {
        title: `${item.name} Bulk Exporter | JHS GLOBAL`,
        description: `Bulk export of ${item.name} by JHS GLOBAL. Direct Indian sourcing, custom export packaging, and proforma quotation within 48 hours.`,
        keywords: [item.name.toLowerCase(), `${item.name.toLowerCase()} exporter`, 'b2b export india'],
      },
    };

    const existing = await Product.findOne({ where: { slug } });
    if (!existing) {
      await Product.create(productPayload);
      createdCount++;
    } else {
      await existing.update(productPayload);
      updatedCount++;
    }
  }

  // Soft-deactivate products not in the current active catalog + legacy test set
  const allProducts = await Product.findAll({ attributes: ['id', 'slug', 'isActive'] });
  for (const prod of allProducts) {
    if (!activeSlugs.has(prod.slug) && prod.isActive) {
      await prod.update({ isActive: false });
    }
  }

  logger.info(
    `Products seeded successfully: ${createdCount} created, ${updatedCount} updated (Excel items: ${EXCEL_CATALOG_ITEMS.length})`
  );
};

export default seedProducts;
