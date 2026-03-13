import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PickupPage extends BasePage {
  // Locators
  private readonly assignToAssociateButton = () =>
    this.page.getByRole('button', { name: 'Assign to associate' });
  private readonly trackingIdInput = () =>
    this.page.getByRole('textbox', { name: 'Enter Tracking Ids' });
  private readonly selectAssociateButton = () =>
    this.page.getByRole('button', { name: 'Select Associate' });
  private readonly assigneeCombobox = () =>
    this.page.getByRole('combobox', { name: 'Assignee' });
  private readonly selectButton = () =>
    this.page.getByRole('button', { name: 'Select' });
  private readonly pickupAssignmentAlert = () =>
    this.page.getByRole('alertdialog', { name: 'Pickup Assignment done.' });

  constructor(page: Page) {
    super(page);
  }

  async clickAssignToAssociate(): Promise<void> {
    await this.assignToAssociateButton().click();
  }

  async enterTrackingIds(trackingIds: string[]): Promise<void> {
    const input = this.trackingIdInput();
    await input.click();
    for (const trackingId of trackingIds) {
      // Use pressSequentially instead of fill() to avoid clearing existing chips/tags
      await input.pressSequentially(trackingId, { delay: 50 });
      await input.press('Enter');
      // Wait for the chip to register and input to clear
      await this.page.waitForTimeout(2000);
      console.log(`  ✓ Tracking ID entered: ${trackingId}`);
    }
  }

  async clickSelectAssociate(): Promise<void> {
    await this.selectAssociateButton().click();
  }

  async searchAndSelectAssociate(
    searchText: string,
    displayName: string
  ): Promise<void> {
    await this.assigneeCombobox().fill(searchText);
    await this.page.getByText(displayName).click();
  }

  async clickSelect(): Promise<void> {
    await this.selectButton().click();
  }

  async verifyPickupAssignmentSuccess(): Promise<void> {
    await expect(this.pickupAssignmentAlert()).toBeVisible();
  }

  async assignPickupToAssociate(
    trackingIds: string[],
    associateSearchText: string,
    associateDisplayName: string
  ): Promise<void> {
    await this.clickAssignToAssociate();
    await this.enterTrackingIds(trackingIds);
    await this.clickSelectAssociate();
    await this.searchAndSelectAssociate(associateSearchText, associateDisplayName);
    await this.clickSelect();
    await this.clickAssignToAssociate();
    await this.verifyPickupAssignmentSuccess();
  }
}
