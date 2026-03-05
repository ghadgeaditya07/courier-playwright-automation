/**
 * Home Page Diagnostic Test
 * Inspect home page elements after login
 */

import { test } from '@playwright/test';
import { LoginPage } from '../../pages';
import { credentials, testData } from '../../config';

test('Diagnostic: Inspect Home Page After Login', async ({ page }) => {
  page.setDefaultTimeout(120000);
  page.setDefaultNavigationTimeout(120000);

  // Navigate and login
  const loginPage = new LoginPage(page);
  await loginPage.login(
    testData.baseUrl,
    credentials.doha.username,
    credentials.doha.password
  );

  // Wait for page to settle
  await page.waitForTimeout(3000);

  // Take screenshot
  await page.screenshot({ path: 'reports/screenshots/home-page-screenshot.png', fullPage: true });

  console.log(`\n=== Home Page Info ===`);
  console.log(`URL: ${page.url()}`);
  console.log(`Title: ${await page.title()}`);

  // Find all dropdowns/selects
  const selects = await page.locator('select').all();
  console.log(`\n=== Found ${selects.length} select elements ===`);

  for (let i = 0; i < selects.length; i++) {
    const select = selects[i];
    const id = await select.getAttribute('id');
    const name = await select.getAttribute('name');
    const testid = await select.getAttribute('data-testid');
    console.log(`
Select ${i + 1}:
  id: ${id}
  name: ${name}
  data-testid: ${testid}
    `);
  }

  // Find elements with "facility" in them
  const allElements = await page.locator('*').all();
  const facilityElements = [];

  for (const el of allElements.slice(0, 100)) {
    const testid = await el.getAttribute('data-testid');
    const id = await el.getAttribute('id');
    const className = await el.getAttribute('class');

    if (
      (testid && testid.includes('facility')) ||
      (id && id.includes('facility')) ||
      (className && className.includes('facility'))
    ) {
      facilityElements.push({
        tag: await el.evaluate((el) => el.tagName),
        testid,
        id,
        className,
      });
    }
  }

  console.log(`\n=== Found ${facilityElements.length} elements with 'facility' ===`);
  facilityElements.forEach((el, i) => {
    console.log(`
Element ${i + 1}:
  tag: ${el.tag}
  id: ${el.id}
  testid: ${el.testid}
  className: ${el.className}
    `);
  });
});
