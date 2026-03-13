/**
 * Home Page Object
 * Handles home page interactions including facility selection
 */

import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // Selectors - From code generation inspection
  private readonly facilityDropdownTrigger = '#mat-select-0 > .mat-select-trigger > .mat-select-value';
  private readonly selectFacilityButton = 'button:has-text("Select Facility")';
  private readonly matOptionPanel = '.mat-select-panel';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Check if home page is loaded
   */
  async isHomePageVisible(): Promise<boolean> {
    try {
      await this.page.waitForSelector(this.facilityDropdownTrigger, { state: 'visible', timeout: 15000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Select facility by ID from dropdown
   * Click dropdown -> select facility -> click confirm button
   */
  async selectFacility(facilityName: string): Promise<void> {
    console.log(`\n=== Selecting Facility: ${facilityName} ===`);

    try {
      // Step 1: Click the facility dropdown to open options
      console.log(`Step 1: Clicking facility dropdown...`);
      const dropdown = this.page.locator(this.facilityDropdownTrigger).first();
      await this.highlightLocator(dropdown);
      await dropdown.click({ force: true });
      await this.removeHighlightLocator(dropdown);
      console.log('✓ Facility dropdown opened');

      // Step 2 : Wait for options to render
      console.log('Step 2: Waiting for facility options to render...');
      await this.page.waitForTimeout(2000);

      // Step 3: Find facility option by text
      console.log(`Step 3: Looking for facility "${facilityName}"...`);
      const facilityOption = this.page.getByText(facilityName);
      const optionCount = await facilityOption.count();

      if (optionCount === 0) {
        throw new Error(`Facility "${facilityName}" not found in dropdown`);
      }

      console.log(`✓ Found facility option "${facilityName}"`);

      // Step 4: Click the facility option
      console.log(`Step 4: Clicking facility option...`);
      await this.highlightLocator(facilityOption);
      await facilityOption.click({ force: true });
      await this.removeHighlightLocator(facilityOption);
      console.log(`✓ Facility option clicked`);

      // Step 5: Wait for dropdown to close
      console.log('Step 5: Waiting for dropdown to close...');
      await this.page.waitForTimeout(1500);

      // Step 6: Click "Select Facility" button to confirm
      console.log('Step 6: Clicking "Select Facility" button...');
      const confirmButton = this.page.locator(this.selectFacilityButton);
      await this.highlightLocator(confirmButton);
      await confirmButton.click({ force: true });
      await this.removeHighlightLocator(confirmButton);
      console.log('✓ Select Facility button clicked');

      // Step 7: Wait for selection to complete
      console.log('Step 7: Waiting for facility selection to complete...');
      await this.page.waitForTimeout(2000);
      await this.page.waitForLoadState('networkidle');

      console.log(`✓✓✓ Facility "${facilityName}" selected and confirmed successfully!\n`);
    } catch (error) {
      console.error(`✗ Error selecting facility: ${error}`);
      throw error;
    }
    
  }

  /**
   * Get currently selected facility
   */
  async getSelectedFacility(): Promise<string> {
    return await this.getText(this.facilityDropdownTrigger);
  }

  /**
   * Wait for facility to be selected
   */
  async waitForFacilitySelection(facilityName: string): Promise<void> {
    await this.page.waitForFunction(
      (name) => {
        const display = document.querySelector('.mat-select-trigger')?.textContent || '';
        return display.includes(name);
      },
      facilityName,
      { timeout: 5000 }
    );
  }
}
