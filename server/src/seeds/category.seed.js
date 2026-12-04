import Category from '../modules/category/category.model.js';
import createSlug from '../utils/slugify.js';
import logger from '../utils/logger.js';

/**
 * 10 Main Export Categories ordered strictly left-to-right by client Excel demand priority.
 * Never sort categories alphabetically.
 */
export const categoriesData = [
  {
    name: 'Herbal Powder',
    slug: 'herbal-powder',
    description:
      'Single-origin botanical and herbal powders available in Whole, Cut/sifted (C/S), Powdered, and Tea-bag Cut (TBC) forms for global wellness, tea, and functional formulations.',
    level: 1,
    order: 1,
    seo: {
      title: 'Herbal Powder Exporter — Moringa, Amla, Tulsi, Neem | JHS GLOBAL',
      description:
        'Bulk export of Moringa, Amla, Aloe Vera, Wheatgrass, Alfalfa, Tulsi, Neem, Rose Petal, Indigo/Henna, Hibiscus, and Chamomile powders.',
    },
    subCategories: [],
  },
  {
    name: 'Spices and Seasoning',
    slug: 'spices-and-seasoning',
    description:
      'Export-grade Indian whole spices, ground spices, seasoning blends, and spice seeds sourced directly from premier growing belts in Whole, Ground, Blends, and Seeds forms.',
    level: 1,
    order: 2,
    seo: {
      title: 'Indian Spices & Seasoning Exporter — Chilli, Turmeric, Cumin | JHS GLOBAL',
      description:
        'Bulk container export of Red Chilli, Turmeric, Clove, Green Cardamom, Oregano, Cumin, Coriander, Fennel, Mustard, Sesame, Cinnamon, and Black Pepper.',
    },
    subCategories: [],
  },
  {
    name: 'Dehydrated Vegetables & Fruit',
    slug: 'dehydrated-vegetables-and-fruit',
    description:
      'Commercial dehydrated vegetables and fruits processed in Minced, Chopped, Flakes, Kibbled, Granules, and Powdered grades for food manufacturers and seasoning blenders.',
    level: 1,
    order: 3,
    seo: {
      title: 'Dehydrated Vegetables & Fruit Exporter — Onion, Garlic, Ginger | JHS GLOBAL',
      description:
        'Bulk export of Dehydrated Onion, Garlic, Ginger, Potato, Carrot, Beetroot, Fried Onion, Tomato, Spinach, Mango, Banana, and Strawberry.',
    },
    subCategories: [],
  },
  {
    name: 'Superfoods',
    slug: 'superfoods',
    description:
      'High-purity functional seeds, husks, and nutritional superfood grains cleaned and graded for international health food, bakery, and nutraceutical brands.',
    level: 1,
    order: 4,
    seo: {
      title: 'Superfoods Exporter — Psyllium Husk, Chia, Flax, Makhana | JHS GLOBAL',
      description:
        'Bulk supply of Psyllium Husk, Flax Seeds, Chia Seeds, Watermelon Seeds, Makhana (Fox Nuts), Dill Seeds, Quinoa, Sunflower Seeds, Nigella, and Basil Seeds.',
    },
    subCategories: [],
  },
  {
    name: 'Personal Care Raw Materials',
    slug: 'personal-care-raw-materials',
    description:
      'Pure vegetable carrier oils, steam-distilled essential oils, herbal extracts, and functional chemical raw materials for skincare, haircare, and cosmetic formulators.',
    level: 1,
    order: 5,
    seo: {
      title: 'Personal Care Raw Materials Exporter — Vegetable & Essential Oils | JHS GLOBAL',
      description:
        'Bulk export of Castor Oil, Neem Oil, Moringa Oil, Peppermint, Lavender, Tea Tree Essential Oils, Herbal Extracts, Isopropyl Alcohol, and Guar Gum.',
    },
    subCategories: [
      { name: 'Vegetable Oils', slug: 'personal-care-raw-materials-vegetable-oils', order: 1 },
      { name: 'Essential Oils', slug: 'personal-care-raw-materials-essential-oils', order: 2 },
      { name: 'Chemical Raw Material', slug: 'personal-care-raw-materials-chemical-raw-material', order: 3 },
    ],
  },
  {
    name: 'Pulses, Rice & Agriculture',
    slug: 'pulses-rice-and-agriculture',
    description:
      'Export-grade Indian pulses, lentils, flours, jaggery, millets, Basmati rice, and non-Basmati rice sourced directly from primary agricultural belts.',
    level: 1,
    order: 6,
    seo: {
      title: 'Pulses, Rice & Agriculture Exporter — Basmati, Lentils, Flours | JHS GLOBAL',
      description:
        'Containerized export of Peanuts, Chickpeas, Coconut, Wheat Flour, Gram Flour, Mung Bean, Jaggery, Lentils, Millets, 1211/1509/Pusa Basmati, and IR64 Rice.',
    },
    subCategories: [
      { name: 'Basmati Rice', slug: 'pulses-rice-and-agriculture-basmati-rice', order: 1 },
      { name: 'Non-Basmati Rice', slug: 'pulses-rice-and-agriculture-non-basmati-rice', order: 2 },
    ],
  },
  {
    name: 'Animal Feed',
    slug: 'animal-feed',
    description:
      'Commercial feed-grade yellow corn, corn grits, millets, soya, and safflower raw materials for poultry, dairy cattle, swine, and livestock feed mills.',
    level: 1,
    order: 7,
    seo: {
      title: 'Animal Feed Raw Materials Exporter — Yellow Corn, Grits, Soya | JHS GLOBAL',
      description:
        'Bulk container export of Yellow Corn, Corn Grits, Green Millet, Animal Millet, Soya, and Safflower for commercial animal nutrition.',
    },
    subCategories: [],
  },
  {
    name: 'Nutraceutical Raw Materials',
    slug: 'nutraceutical-raw-materials',
    description:
      'Custom-sourced standardized botanical extracts, active phyto-ingredients, and dietary supplement raw materials matched to buyer assay specifications.',
    level: 1,
    order: 8,
    seo: {
      title: 'Nutraceutical Raw Materials Exporter | JHS GLOBAL',
      description:
        'Request specification and bulk availability for standardized botanical extracts and nutraceutical raw materials from India.',
    },
    subCategories: [],
  },
  {
    name: 'Fresh Fruit & Vegetables',
    slug: 'fresh-fruit-and-vegetables',
    description:
      'Carefully graded and temperature-managed fresh Indian agricultural produce including onion, ginger, seasonal mango, banana, pomegranate, drumstick, and green chilli.',
    level: 1,
    order: 9,
    seo: {
      title: 'Fresh Fruit & Vegetables Exporter — Onion, Mango, Pomegranate | JHS GLOBAL',
      description:
        'Export-quality Fresh Onion, Ginger, Seasonal Mango, Banana, Pomegranate, Drumstick, and Green Chilli from India.',
    },
    subCategories: [],
  },
  {
    name: 'Others',
    slug: 'others',
    description:
      'Specialty Indian agricultural and food exports including pure natural honey and aseptic commercial fruit pulp in bulk export drums.',
    level: 1,
    order: 10,
    seo: {
      title: 'Honey & Fruit Pulp Exporter | JHS GLOBAL',
      description:
        'Bulk commercial export of Pure Natural Honey and Aseptic Fruit Pulp by JHS GLOBAL.',
    },
    subCategories: [],
  },
];

export const seedCategories = async () => {
  logger.info('Seeding 10 demand-prioritized categories and nested sub-categories for JHS GLOBAL...');

  const categoryMap = new Map();
  const activeSlugs = new Set();

  for (const catData of categoriesData) {
    const parentSlug = catData.slug || createSlug(catData.name);
    activeSlugs.add(parentSlug);

    let parent = await Category.findOne({ where: { slug: parentSlug } });
    if (!parent) {
      parent = await Category.create({
        name: catData.name,
        slug: parentSlug,
        description: catData.description,
        hsChapter: '',
        level: 1,
        order: catData.order,
        path: parentSlug,
        isActive: true,
        seo: catData.seo,
      });
      logger.info(`Created category: ${parent.name} (order ${catData.order})`);
    } else {
      await parent.update({
        name: catData.name,
        description: catData.description,
        hsChapter: '',
        parentId: null,
        level: 1,
        order: catData.order,
        path: parentSlug,
        isActive: true,
        seo: catData.seo,
      });
      logger.info(`Updated category: ${parent.name} (order ${catData.order})`);
    }

    categoryMap.set(parent.name, parent);
    categoryMap.set(parent.slug, parent);

    if (catData.subCategories && catData.subCategories.length > 0) {
      for (const sub of catData.subCategories) {
        const subSlug = sub.slug || `${parentSlug}-${createSlug(sub.name)}`;
        activeSlugs.add(subSlug);

        let subCategory = await Category.findOne({ where: { slug: subSlug } });
        if (!subCategory) {
          subCategory = await Category.create({
            name: sub.name,
            slug: subSlug,
            parentId: parent.id,
            level: 2,
            order: sub.order,
            hsChapter: '',
            path: `${parentSlug}/${createSlug(sub.name)}`,
            isActive: true,
          });
          logger.info(`  Created sub-category: ${sub.name} under ${parent.name}`);
        } else {
          await subCategory.update({
            name: sub.name,
            slug: subSlug,
            parentId: parent.id,
            level: 2,
            order: sub.order,
            hsChapter: '',
            path: `${parentSlug}/${createSlug(sub.name)}`,
            isActive: true,
          });
          logger.info(`  Updated sub-category: ${sub.name} under ${parent.name}`);
        }
        categoryMap.set(`${parent.name}::${sub.name}`, subCategory);
        categoryMap.set(sub.name, subCategory);
        categoryMap.set(subSlug, subCategory);
      }
    }
  }

  // Soft-deactivate legacy categories not part of the 10 main categories & their sub-categories
  const allCats = await Category.findAll();
  for (const cat of allCats) {
    if (!activeSlugs.has(cat.slug) && cat.isActive) {
      await cat.update({ isActive: false, hsChapter: '' });
      logger.info(`Deactivated legacy category: ${cat.name} (${cat.slug})`);
    }
  }

  logger.info('Categories seeded successfully (10 main categories + 5 nested sub-categories)');
  return categoryMap;
};

export default seedCategories;
