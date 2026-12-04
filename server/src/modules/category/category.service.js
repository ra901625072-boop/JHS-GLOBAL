import Category from './category.model.js';
import createSlug from '../../utils/slugify.js';

export const categoryService = {
  /**
   * Returns active categories structured as a tree (level 1 with children)
   * Ordered strictly by configured priority order (no alphabetical sorting).
   */
  async getCategoryTree() {
    const categories = await Category.findAll({
      where: { isActive: true },
      attributes: { exclude: ['hsChapter'] },
      order: [
        ['order', 'ASC'],
        ['id', 'ASC'],
      ],
    });

    const plainCategories = categories.map((cat) => cat.toJSON());
    const topLevel = plainCategories.filter((cat) => !cat.parentId || cat.level === 1);
    const subCategories = plainCategories.filter((cat) => cat.parentId);

    return topLevel.map((parent) => ({
      ...parent,
      children: subCategories.filter(
        (sub) => sub.parentId && String(sub.parentId) === String(parent.id)
      ),
    }));
  },

  /**
   * Find single category by slug, including its sub-categories
   */
  async getCategoryBySlug(slug) {
    const aliasMap = {
      'food-ingredients': 'herbal-powder',
      'food-food-ingredients': 'herbal-powder',
      'spices-seasoning': 'spices-and-seasoning',
      'dehydrated-fruits-vegetables': 'dehydrated-vegetables-and-fruit',
      'dehydrated-vegetables-fruit': 'dehydrated-vegetables-and-fruit',
      'pulses-rice-agriculture-commodities': 'pulses-rice-and-agriculture',
      'pulses-grains-agri-commodities': 'pulses-rice-and-agriculture',
      'fresh-fruits-vegetables': 'fresh-fruit-and-vegetables',
      'fresh-fruit-vegetables': 'fresh-fruit-and-vegetables',
    };
    const cleanSlug = aliasMap[slug] || slug;
    const category = await Category.findOne({
      where: {
        [Category.sequelize.Sequelize.Op.or]: [
          { slug: cleanSlug },
          { slug },
        ],
        isActive: true,
      },
      attributes: { exclude: ['hsChapter'] },
    });
    if (!category) return null;

    const children = await Category.findAll({
      where: { parentId: category.id, isActive: true },
      attributes: { exclude: ['hsChapter'] },
      order: [
        ['order', 'ASC'],
        ['id', 'ASC'],
      ],
    });

    let parent = null;
    if (category.parentId) {
      parent = await Category.findByPk(category.parentId, {
        attributes: ['id', 'name', 'slug'],
      });
    }

    return {
      ...category.toJSON(),
      parent: parent ? parent.toJSON() : null,
      children: children.map((c) => c.toJSON()),
    };
  },

  /**
   * Create new category (Admin)
   */
  async createCategory(data) {
    const slug = data.slug || createSlug(data.name);
    return await Category.create({
      ...data,
      slug,
    });
  },

  /**
   * Soft delete category
   */
  async softDeleteCategory(id) {
    await Category.update({ isActive: false }, { where: { id } });
    return await Category.findByPk(id);
  },
};

export default categoryService;
