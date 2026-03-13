/**
 * Mobile Fixture
 * Provides an Appium-managed `mobileDriver` fixture for use in hybrid tests.
 * Extends the existing authenticated-user fixture so tests get both
 * Playwright (web) + Appium (mobile) capabilities.
 *
 * Usage in tests:
 *   import { test, expect } from '../../fixtures/mobile.fixture';
 *
 *   test('hybrid flow', async ({ authenticatedPage, shipmentData, mobileDriver, deliveryApp }) => {
 *     // ... Playwright steps ...
 *     // ... Appium steps via deliveryApp ...
 *   });
 */

import { Page } from '@playwright/test';
import { test as webTest } from './authenticated-user.fixture';
import { AppiumDriver } from '../drivers/appiumDriver';
import { DeliveryAppPage } from '../pages/mobile/DeliveryAppPage';
import type { Browser } from 'webdriverio';

interface MobileFixtures {
  mobileDriver: Browser;
  deliveryApp: DeliveryAppPage;
}

export const test = webTest.extend<MobileFixtures>({
  /**
   * Starts an Appium session before the test and tears it down after.
   * The fixture guarantees cleanup even if the test fails.
   */
  mobileDriver: async ({}, use) => {
    const appium = AppiumDriver.getInstance();
    const client = await appium.start();

    await use(client);

    // Teardown — always stop the session
    await appium.stop();
  },

  /**
   * Provides a DeliveryAppPage instance backed by the active Appium session.
   */
  deliveryApp: async ({ mobileDriver }, use) => {
    const deliveryApp = new DeliveryAppPage(mobileDriver);
    await use(deliveryApp);
  },
});

export { expect } from '@playwright/test';
