/**
 * Shipment Happy Flow
 * End-to-end test for complete shipment lifecycle
 * 
 * Prerequisites (handled by fixture beforeAll):
 * - Shipments created via API (tracking IDs stored in Excel)
 * - User logged in to UI
 */

import { test, expect } from '../../../fixtures';
import { testData } from '../../../config';

test.describe('Shipment Happy Flow', () => {
  test('TC-001: Assign shipment to pickup associate', async ({
    authenticatedPage,
    shipmentData,
    homePage,
    facilityOperationPage,
    pickupPage,
  }) => {
    expect(shipmentData.length).toBeGreaterThan(0);
    console.log(`✓ Shipments created: ${shipmentData.join(', ')}`);

    // Step 1: Select facility
    await homePage.selectFacility(testData.facilityId);
    console.log('✓ Facility selected');

    // Step 2: Navigate to Pickup page
    await facilityOperationPage.navigateToPickup();
    console.log('✓ Navigated to Pickup page');

    // Step 3: Assign shipment to pickup associate
    await pickupPage.assignPickupToAssociate(
      shipmentData,
      'cp',
      testData.fmAssignedResourceDisplayName
    );
    console.log('✓ Pickup Assignment done successfully!');
  });
});
