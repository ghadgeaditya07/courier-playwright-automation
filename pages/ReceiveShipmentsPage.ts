import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ReceiveShipmentsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Complete AR flow: Scan Shipments → enter each tracking ID → Enter → verify → Finish
   */
  async receiveShipments(trackingIds: string[]): Promise<void> {
    console.log('\n=== Receive Shipments (AR via UI) ===');

    // Click "Scan Shipments" button
    await this.page.getByRole('button', { name: 'Scan Shipments' }).click();
    await this.page.waitForURL('**/scanshipment');
    console.log('✓ Navigated to scan shipment page');

    // Scan each tracking ID and verify after each scan
    for (let i = 0; i < trackingIds.length; i++) {
      const id = trackingIds[i];
      const input = this.page.getByRole('textbox', { name: 'Tracking ID' });
      await input.click();
      await input.fill(id);
      await input.press('Enter');
      await this.page.waitForTimeout(2000);
      console.log(`✓ Scanned: ${id}`);

      // Verify green success background (class="scanshipment_trackingID success")
      const scanArea = this.page.locator('.scanshipment_trackingID.success');
      await expect(scanArea).toBeVisible();
      console.log(`✓ Scan area turned green for: ${id}`);

      // Verify "Successfully Scanned" message
      await expect(this.page.getByRole('heading', { name: 'Successfully Scanned' })).toBeVisible();
      console.log(`✓ "Successfully Scanned" message displayed`);

      // Verify tracking ID in Tracking Summary
      await expect(this.page.getByText(id)).toBeVisible();
      console.log(`✓ Tracking ID "${id}" shown in summary`);

      // Verify Shipment Status shows "Arrival"
      await expect(this.page.getByText('Shipment Status :')).toBeVisible();
      await expect(this.page.getByText('Arrival')).toBeVisible();
      console.log(`✓ Shipment Status: Arrival`);

      // Verify "checkpoint is allowed." message
      await expect(this.page.getByText('checkpoint is allowed.')).toBeVisible();
      console.log(`✓ Checkpoint message: "checkpoint is allowed."`);

      // Verify scanned count
      await expect(this.page.getByText(`Total Scanned ${i + 1}`)).toBeVisible();
      console.log(`✓ Total scanned count: ${i + 1}`);
    }

    // Click Finish
    await this.page.getByRole('button', { name: 'Finish' }).click();
    await this.page.waitForTimeout(2000);
    console.log('✓ Shipments received successfully!\n');
  }
}
