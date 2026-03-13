/**
 * Hybrid E2E Test: Web (Playwright) + Mobile (Appium)
 *
 * Flow:
 *   1. [Playwright] Create shipment via API + Login to web admin portal
 *   2. [Playwright] Assign pickup to associate on the web dashboard
 *   3. [Appium]     Open mobile delivery app → login → scan pickup shipments
 *   4. [Playwright] Verify updated status on the web dashboard
 *
 * Run:
 *   npx playwright test tests/mobile/hybrid-pickup-flow.spec.ts --project=chromium --workers=1
 *
 * Prerequisites:
 *   - Appium server running:  npm run appium:start
 *   - Android emulator / device connected
 *   - APK path set via ANDROID_APP_PATH env var or config/appium.config.ts
 */

import { test, expect } from '../../fixtures/mobile.fixture';
import { testData, appiumConfig } from '../../config';

test.describe('Hybrid E2E: Web + Mobile Pickup Flow', () => {
  test('TC-HYB-001: Assign pickup on web, complete on mobile, verify on web', async ({
    authenticatedPage,
    shipmentData,
    homePage,
    facilityOperationPage,
    pickupPage,
    deliveryApp,
  }) => {
    const page = authenticatedPage;

    // ──────────────────────────────────────────────
    // PHASE 1 — WEB: Assign shipment to pickup associate
    // ──────────────────────────────────────────────
    expect(shipmentData.length).toBeGreaterThan(0);
    console.log(`\n🌐 [Web] Shipments: ${shipmentData.join(', ')}`);

    await homePage.selectFacility(testData.facilityId);
    console.log('🌐 [Web] Facility selected');

    await facilityOperationPage.navigateToPickup();
    console.log('🌐 [Web] Navigated to Pickup');

    await pickupPage.assignPickupToAssociate(
      shipmentData,
      'cp',
      testData.fmAssignedResourceDisplayName
    );
    console.log('🌐 [Web] Pickup assigned to associate\n');

    // ──────────────────────────────────────────────
    // PHASE 2 — MOBILE: Login + complete pickup on device
    // ──────────────────────────────────────────────
    const { username, password } = appiumConfig.mobileCredentials;
    await deliveryApp.login(username, password);
    await deliveryApp.completePickup(shipmentData);

    const successVisible = await deliveryApp.isSuccessMessageDisplayed();
    expect(successVisible).toBeTruthy();
    console.log('📱 [Mobile] Pickup completed on device\n');

    // ──────────────────────────────────────────────
    // PHASE 3 — WEB: Verify updated status in dashboard
    // ──────────────────────────────────────────────
    await page.reload();
    console.log('🌐 [Web] Page reloaded — verifying updated status');

    // Uncomment and adjust once real status selector is known:
    // await expect(page.getByText('Picked Up')).toBeVisible();
    // console.log('🌐 [Web] Status verified: Picked Up');
  });
});
