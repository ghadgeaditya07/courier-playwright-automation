/**
 * Authenticated User Fixture
 * Combined beforeAll hook that:
 * 1. Creates shipments via API and stores tracking IDs in Excel
 * 2. Logs in to the UI with credentials
 *
 * Both are prerequisites for all tests going forward.
 * Use { authenticatedPage, shipmentData } in your tests.
 */

import { test as base, Page, BrowserContext, Browser } from '@playwright/test';
import { LoginPage, HomePage, FacilityOperationPage, PickupPage, ReceiveShipmentsPage } from '../pages';
import { credentials, testData } from '../config';
import { ShipmentService } from '../services/shipmentService';
import { ExcelUtility } from '../utils/excelUtility';
import { CheckpointService } from '../services/api/checkpoint.service';

// Shared state across all tests in a worker
let sharedTrackingIds: string[] = [];
let isSetupDone = false;

interface AuthFixtures {
  authenticatedPage: Page;
  loginPage: LoginPage;
  homePage: HomePage;
  facilityOperationPage: FacilityOperationPage;
  pickupPage: PickupPage;
  receiveShipmentsPage: ReceiveShipmentsPage;
  shipmentData: string[];
  checkpointService: CheckpointService;
}

export const test = base.extend<AuthFixtures>({
  /**
   * beforeAll hook - runs ONCE per test file:
   * 1. Creates shipments via API
   * 2. Stores tracking IDs in Excel
   * 3. Logs in to the UI
   * Provides authenticated page + tracking IDs to all tests
   */
  shipmentData: async ({}, use) => {
    if (!isSetupDone) {
      console.log('\n' + '='.repeat(60));
      console.log('🚀 BEFORE ALL: Creating Shipments + Login Setup');
      console.log('='.repeat(60) + '\n');

      const excelUtility = new ExcelUtility();
      const shipmentService = new ShipmentService();

      // Step 1: Clear previous Excel file
      excelUtility.clearExcel();

      // Step 2: Generate shipments via API
      sharedTrackingIds = await shipmentService.createMultipleConsignments(
        testData.shipmentCount
      );

      // Step 3: Write tracking IDs to Excel
      await excelUtility.writeTrackingIds(sharedTrackingIds);

      console.log('\n✓ Shipment creation complete!');
      console.log(`📊 Tracking IDs created:`);
      sharedTrackingIds.forEach((id, i) => console.log(`   ${i + 1}. ${id}`));
      console.log(`📁 Excel: ${excelUtility.getFilePath()}`);
      console.log('='.repeat(60) + '\n');

      isSetupDone = true;
    } else {
      console.log(`📦 Using ${sharedTrackingIds.length} existing tracking IDs`);
    }

    await use(sharedTrackingIds);
  },

  authenticatedPage: async ({ page, shipmentData }, use) => {
    // Increase timeout for fixture setup
    page.setDefaultTimeout(120000);
    page.setDefaultNavigationTimeout(120000);

    try {
      const loginPage = new LoginPage(page);

      // Login to UI
      await loginPage.login(
        testData.baseUrl,
        credentials.doha.username,
        credentials.doha.password
      );

      console.log('✓ Login successful');
      await page.waitForTimeout(2000);

      const currentUrl = page.url();
      if (currentUrl.includes('login')) {
        throw new Error('Still on login page after login attempt');
      }

      console.log(`✓ Redirected from login page. Current URL: ${currentUrl}`);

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

  facilityOperationPage: async ({ authenticatedPage }, use) => {
    const facilityOperationPage = new FacilityOperationPage(authenticatedPage);
    await use(facilityOperationPage);
  },

  pickupPage: async ({ authenticatedPage }, use) => {
    const pickupPage = new PickupPage(authenticatedPage);
    await use(pickupPage);
  },

  receiveShipmentsPage: async ({ authenticatedPage }, use) => {
    await use(new ReceiveShipmentsPage(authenticatedPage));
  },

  checkpointService: async ({}, use) => {
    await use(new CheckpointService());
  },
});

export { expect } from '@playwright/test';
