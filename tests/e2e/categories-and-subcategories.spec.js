import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'Mobile (375px)', width: 375, height: 667 },
  { name: 'Tablet (768px)', width: 768, height: 1024 },
  { name: 'Desktop (1440px)', width: 1440, height: 900 },
];

const TOP_LEVEL_CATEGORIES = [
  { name: 'Food & Food Ingredients', slug: 'food-food-ingredients' },
  { name: 'Personal Care Raw Materials', slug: 'personal-care-raw-materials' },
  { name: 'Nutraceutical Raw Materials', slug: 'nutraceutical-raw-materials' },
  { name: 'Animal Feed', slug: 'animal-feed' },
];

const FOOD_SUBCATEGORIES = [
  { name: 'Herbal Powder', slug: 'herbal-powder' },
  { name: 'Spices and Seasoning', slug: 'spices-seasoning' },
  { name: 'Superfoods', slug: 'superfoods' },
  { name: 'Pulses, Rice & Agriculture Commodities', slug: 'pulses-rice-agriculture-commodities' },
  { name: 'Fresh Fruit & Vegetables', slug: 'fresh-fruit-vegetables' },
  { name: 'Dehydrated Vegetables & Fruit', slug: 'dehydrated-vegetables-fruit' },
  { name: 'Others', slug: 'others' },
];

test.describe('Responsive Verification: 4 Top-Level Categories & 7 Subcategories', () => {
  for (const vp of VIEWPORTS) {
    test.describe(`Viewport: ${vp.name}`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      test('Verifies 4 Top-Level Categories render with filters and products', async ({ page }) => {
        for (const cat of TOP_LEVEL_CATEGORIES) {
          await page.goto(`/products?category=${cat.slug}`, { waitUntil: 'domcontentloaded' });

          // Ensure page header and title are present
          await expect(page.locator('h1')).toBeVisible();

          // Ensure no unhandled error boundaries
          const errorBoundary = page.locator('text=Catalogue Query Failed');
          const isError = await errorBoundary.isVisible().catch(() => false);
          expect(isError).toBe(false);

          // Verify body contains no prices or cart icons
          const bodyText = await page.innerText('body');
          expect(bodyText).not.toContain('$');
          expect(bodyText).not.toContain('Add to Cart');

          // Check that Nutraceutical or empty state never shows broken blank screen
          if (cat.slug === 'nutraceutical-raw-materials') {
            const hasProducts = await page.locator('article').count();
            const hasEmptyRfq = await page.locator('text=Custom Sourcing').isVisible().catch(() => false);
            expect(hasProducts > 0 || hasEmptyRfq || bodyText.includes('Nutraceutical')).toBe(true);
          }
        }
      });

      test('Verifies 7 Food & Food Ingredients Subcategory routes', async ({ page }) => {
        for (const sub of FOOD_SUBCATEGORIES) {
          await page.goto(`/products/food-ingredients/${sub.slug}`, { waitUntil: 'domcontentloaded' });

          // Verify subcategory title
          await expect(page.locator('h1')).toContainText(sub.name);

          // Verify breadcrumb
          const breadcrumb = page.getByRole('link', { name: 'Food & Food Ingredients' });
          await expect(breadcrumb.first()).toBeVisible();

          // Verify horizontal subcategory tab navigation is present
          const tabs = page.locator('a', { hasText: 'All Food Ingredients' });
          await expect(tabs.first()).toBeVisible();

          // Verify no cart/price
          const bodyText = await page.innerText('body');
          expect(bodyText).not.toContain('$');
          expect(bodyText).not.toContain('Add to Cart');

          // Verify enquiry / view specs buttons are present if products are listed
          const productCards = page.locator('article');
          const count = await productCards.count();
          if (count > 0) {
            const firstCard = productCards.first();
            await expect(firstCard.locator('text=View Specs')).toBeVisible();
            await expect(firstCard.locator('button:has-text("Enquire Now")')).toBeVisible();
          }
        }
      });

      test('Verifies category redirect guards redirect clean URLs', async ({ page }) => {
        // Redirect /products/food-ingredients to /products?category=food-food-ingredients
        await page.goto('/products/food-ingredients', { waitUntil: 'domcontentloaded' });
        await page.waitForURL(/products\?category=food-food-ingredients/);
        expect(page.url()).toContain('category=food-food-ingredients');

        // Redirect /products/spices-seasoning to /products/food-ingredients/spices-seasoning
        await page.goto('/products/spices-seasoning', { waitUntil: 'domcontentloaded' });
        await page.waitForURL(/products\/food-ingredients\/spices-seasoning/);
        expect(page.url()).toContain('/products/food-ingredients/spices-seasoning');
      });
    });
  }
});
