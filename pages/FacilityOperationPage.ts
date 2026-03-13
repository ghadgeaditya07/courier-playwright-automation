import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class FacilityOperationPage extends BasePage {
  // Locators
  private readonly facilityOperationsLink = () =>
    this.page.getByRole('link', { name: 'Facility Operations' });
  private readonly receiveShipmentsTab = () =>
    this.page.getByRole('tab', { name: 'Receive Shipments & Pickup' });
  private readonly pickupLink = () =>
    this.page.locator('a').filter({ hasText: 'Pickup' });

  constructor(page: Page) {
    super(page);
  }

  async clickFacilityOperationsLink(): Promise<void> {
    console.log('Step: Clicking Facility Operations link...');
    const link = this.facilityOperationsLink();
    await link.waitFor({ state: 'visible' });
    await this.highlightLocator(link);
    await link.click();
    await this.removeHighlightLocator(link);
    await this.page.waitForLoadState('networkidle');
    console.log('✓ Navigated to Facility Operations');
  }

  async clickReceiveShipmentsAndPickupTab(): Promise<void> {
    await this.receiveShipmentsTab().click();
  }

  async clickPickupLink(): Promise<void> {
    await this.pickupLink().click();
  }

  async navigateToPickup(): Promise<void> {
    await this.clickReceiveShipmentsAndPickupTab();
    await this.clickPickupLink();
  }
}
