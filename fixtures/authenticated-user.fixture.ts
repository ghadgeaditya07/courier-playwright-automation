/**
 * Authenticated User Fixture
 * Provides a pre-authenticated page context for tests
 * Handles login flow and returns ready-to-use page and page objects
 */

import { test as base, Page } from '@playwright/test';
import { LoginPage, HomePage } from '../pages';
import { credentials, testData } from '../config';

interface AuthFixtures {
  authenticatedPage: Page;
  loginPage: LoginPage;
  homePage: HomePage;
}

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Increase timeout for fixture setup
    page.setDefaultTimeout(120000);
    page.setDefaultNavigationTimeout(120000);

    try {
      // Create page objects
      const loginPage = new LoginPage(page);

      // Perform login
      await loginPage.login(
        testData.baseUrl,
        credentials.doha.username,
        credentials.doha.password
      );

      console.log('✓ Login successful');

      // Wait a bit for page to settle
      await page.waitForTimeout(2000);

      // Verify we're no longer on login page
      const currentUrl = page.url();
      if (currentUrl.includes('login')) {
        throw new Error('Still on login page after login attempt');
      }

      console.log(`✓ Redirected from login page. Current URL: ${currentUrl}`);

      // Use page in test
      await use(page);
    } catch (error) {
      console.error('Fixture setup failed:', error);
      throw error;
    }
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  homePage: async ({ authenticatedPage }, use) => {
    const homePage = new HomePage(authenticatedPage);
    await use(homePage);
  },
});

export { expect } from '@playwright/test';
