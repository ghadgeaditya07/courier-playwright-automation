/**
 * Base Page Object
 * Core functionality for all page objects
 */

import { Page } from '@playwright/test';

export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a URL
   */
  async goto(url: string): Promise<void> {
    await this.clearCache();
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }

  /**
   * Wait for navigation
   */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForNavigation({ waitUntil: 'networkidle' });
  }

  /**
   * Wait for element to be visible
   */
  async waitForElement(selector: string): Promise<void> {
    await this.page.waitForSelector(selector, { state: 'visible' });
  }

  /**
   * Click on an element
   */
  async click(selector: string): Promise<void> {
    await this.page.click(selector);
  }

  /**
   * Wait for all overlays and loading states to disappear
   * Handles Material Design and CDK overlays, spinners, progress bars
   */
  async waitForOverlaysToDisappear(timeout: number = 15000): Promise<void> {
    console.log('Waiting for overlays and loading states to disappear...');
    
    await this.page.waitForFunction(
      () => {
        // Check for CDK/Material overlays
        const overlays = document.querySelectorAll(
          '.cdk-overlay-backdrop, ' +
          '.cdk-overlay-pane, ' +
          '.mat-menu-panel, ' +
          '.mat-select-panel, ' +
          '.mat-dialog-container'
        );

        // Check for loading spinners
        const spinners = document.querySelectorAll(
          '.mat-progress-spinner, ' +
          '.spinner, ' +
          '.loading, ' +
          '[role="progressbar"], ' +
          '.mat-progress-bar'
        );

        // Check for visible loading indicators
        const loadingIndicators = Array.from(spinners).filter((el) => {
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });

        console.log(`Overlays: ${overlays.length}, Loading indicators: ${loadingIndicators.length}`);

        // Return true when all are gone
        return overlays.length === 0 && loadingIndicators.length === 0;
      },
      { timeout }
    );

    console.log('✓ All overlays and loading states have disappeared');
  }

  /**
   * Wait for overlay to disappear and then click element
   * Handles CDK and Material Design overlays
   */
  async waitForOverlayAndClick(selector: string, timeout: number = 10000): Promise<void> {
    // First wait for overlays to be gone
    await this.waitForOverlaysToDisappear(timeout);

    // Wait for element to be clickable
    const locator = this.page.locator(selector).first();
    await locator.waitFor({ state: 'visible', timeout });

    // Click with force as fallback
    await locator.click({ force: true });
  }

  /**
   * Fill input field
   */
  async fill(selector: string, value: string): Promise<void> {
    await this.page.fill(selector, value);
  }

  /**
   * Get element text
   */
  async getText(selector: string): Promise<string> {
    return await this.page.textContent(selector) || '';
  }

  /**
   * Clear browser cache and cookies
   */
  async clearCache(): Promise<void> {
    const context = this.page.context();
    await context.clearCookies();
    
    // Try to clear storage, but catch security errors for restricted origins
    try {
      await this.page.evaluate(() => {
        try {
          localStorage.clear();
        } catch (e) {
          // Silently fail if localStorage is not accessible
        }
        try {
          sessionStorage.clear();
        } catch (e) {
          // Silently fail if sessionStorage is not accessible
        }
      });
    } catch (e) {
      // Storage clearing failed, continue anyway
      console.log('Storage clearing skipped due to security restrictions');
    }
  }
}
