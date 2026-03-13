/**
 * Hybrid E2E Test — Shipment Lifecycle
 *
 * Flow:
 *   1. API  → Create shipment (fixture)
 *   2. UI   → Assign to DA (pickup)
 *   3. API  → Pickup Initiated (PI)
 *   4. API  → Pickup Completed (PU)
 *   5. UI   → Arrival (AR) via Receive Shipments
 */

import { test, expect } from '../../../fixtures';
import { testData } from '../../../config';

test.describe('Hybrid: API + UI Shipment Lifecycle', () => {
  test.setTimeout(600000); // 10 minutes for full lifecycle (3+ shipments)

  test('TC-HYB-001: Full lifecycle — Create → Assign → PI → PU → AR(UI)', async ({
    authenticatedPage,
    shipmentData,
    homePage,
    facilityOperationPage,
    pickupPage,
    receiveShipmentsPage,
    checkpointService,
  }) => {
    // ── Pre-condition: shipments exist ──
    expect(shipmentData.length).toBeGreaterThan(0);
    console.log(`✓ Shipments available: ${shipmentData.join(', ')}`);

    // ── Step 1: UI — Select facility ──
    await homePage.selectFacility(testData.facilityId);
    console.log('✓ Facility selected');

    // ── Step 2: UI — Navigate to Pickup ──
    await facilityOperationPage.navigateToPickup();
    console.log('✓ Navigated to Pickup page');

    // ── Step 3: UI — Assign shipment to DA ──
    await pickupPage.assignPickupToAssociate(
      shipmentData,
      'cp',
      testData.fmAssignedResourceDisplayName,
    );
    console.log('✓ Pickup assigned to associate');

    // Wait for backend to process the assignment before firing checkpoints
    // Scale wait time: 10s base + 5s per shipment
    const propagationWait = 10000 + (shipmentData.length * 5000);
    console.log(`⏳ Waiting ${propagationWait / 1000}s for backend propagation (${shipmentData.length} shipments)...`);
    await authenticatedPage.waitForTimeout(propagationWait);

    // ── Step 4: API — Pickup Initiated ──
    const piResults = await checkpointService.pickupInitiated(shipmentData);
    for (const r of piResults) {
      expect(r.success, `PI failed for ${r.trackingId}: ${r.error}`).toBeTruthy();
      expect(r.message).toContain('checkpoint is allowed');
    }
    console.log('✓ Pickup Initiated (PI) checkpoint completed');

    // ── Step 5: API — Pickup Completed ──
    const puResults = await checkpointService.pickupCompleted(shipmentData);
    for (const r of puResults) {
      expect(r.success, `PU failed for ${r.trackingId}: ${r.error}`).toBeTruthy();
      expect(r.message).toContain('checkpoint is allowed');
    }
    console.log('✓ Pickup Completed (PU) checkpoint completed');

    // ── Step 6: UI — Arrival (AR) via Receive Shipments ──
    // Refresh the current page (stay in same browser context, facility already selected)
    console.log('Step 6: Refreshing page for AR via UI...');
    await authenticatedPage.reload({ waitUntil: 'networkidle' });

    // Navigate: Facility Operations link → Receive Shipments tab → Scan → Finish
    await facilityOperationPage.clickFacilityOperationsLink();
    await facilityOperationPage.clickReceiveShipmentsAndPickupTab();
    await receiveShipmentsPage.receiveShipments(shipmentData);
    console.log('✓ Arrival (AR) checkpoint completed via UI');

    console.log('\n🎉 Full shipment lifecycle completed successfully!\n');
  });
});
