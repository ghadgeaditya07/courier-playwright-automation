/**
 * Diagnostic Test
 * Helps identify correct selectors by taking screenshots and logging page elements
 */

import { test, expect } from '@playwright/test';
import { testData } from '../../config';

test('Diagnostic: Inspect Login Page Elements', async ({ page }) => {
  // Navigate to login page
  await page.goto(testData.baseUrl, { waitUntil: 'networkidle' });

  // Wait a bit for page to fully load
  await page.waitForTimeout(2000);

  // Take screenshot
  await page.screenshot({ path: 'reports/screenshots/login-page-screenshot.png', fullPage: true });

  // Log all input fields on the page
  const inputs = await page.locator('input').all();
  console.log(`\n=== Found ${inputs.length} input fields ===`);

  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    const type = await input.getAttribute('type');
    const name = await input.getAttribute('name');
    const id = await input.getAttribute('id');
    const placeholder = await input.getAttribute('placeholder');
    const testid = await input.getAttribute('data-testid');

    console.log(`
Input ${i + 1}:
  type: ${type}
  name: ${name}
  id: ${id}
  placeholder: ${placeholder}
  data-testid: ${testid}
    `);
  }

  // Log all buttons on the page
  const buttons = await page.locator('button').all();
  console.log(`\n=== Found ${buttons.length} buttons ===`);

  for (let i = 0; i < buttons.length; i++) {
    const button = buttons[i];
    const text = await button.textContent();
    const type = await button.getAttribute('type');
    const id = await button.getAttribute('id');
    const testid = await button.getAttribute('data-testid');

    console.log(`
Button ${i + 1}:
  text: ${text}
  type: ${type}
  id: ${id}
  data-testid: ${testid}
    `);
  }

  // Log page title and URL
  console.log(`\n=== Page Info ===`);
  console.log(`URL: ${page.url()}`);
  console.log(`Title: ${await page.title()}`);
});
