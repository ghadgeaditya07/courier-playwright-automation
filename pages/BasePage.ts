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
   * Highlight an element in yellow for visibility during test execution
   */
  async highlightElement(selector: string): Promise<void> {
    try {
      await this.page.evaluate((sel) => {
        const elements = document.querySelectorAll(sel);
        if (elements.length > 0) {
          const element = elements[0] as HTMLElement;
          element.style.border = '3px solid yellow';
          element.style.backgroundColor = 'rgba(255, 255, 0, 0.3)';
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, selector);
      // Small delay to show the highlight
      await this.page.waitForTimeout(300);
    } catch (error) {
      // Continue even if highlighting fails
      console.log(`Could not highlight element: ${selector}`);
    }
  }

  /**
   * Remove highlight from an element
   */
  async removeHighlight(selector: string): Promise<void> {
    try {
      await this.page.evaluate((sel) => {
        const elements = document.querySelectorAll(sel);
        if (elements.length > 0) {
          const element = elements[0] as HTMLElement;
          element.style.border = '';
          element.style.backgroundColor = '';
        }
      }, selector);
    } catch (error) {
      // Continue even if removal fails
      console.log(`Could not remove highlight from element: ${selector}`);
    }
  }

  /**
   * Highlight element using Playwright Locator with yellow border
   */
  async highlightLocator(locator: any): Promise<void> {
    try {
      await locator.evaluate((element: HTMLElement) => {
        element.style.border = '3px solid yellow';
        element.style.backgroundColor = 'rgba(255, 255, 0, 0.3)';
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      // Small delay to show the highlight
      await this.page.waitForTimeout(300);
    } catch (error) {
      // Continue even if highlighting fails
      console.log(`Could not highlight locator element`);
    }
  }

  /**
   * Remove highlight from locator-based element
   */
  async removeHighlightLocator(locator: any): Promise<void> {
    try {
      if (await locator.count() > 0) {
        await locator.evaluate((element: HTMLElement) => {
          element.style.border = '';
          element.style.backgroundColor = '';
        }).catch(() => {});
      }
    } catch (error) {
      // Continue even if removal fails (element may be stale after navigation)
    }
  }

  /**
   * Navigate to a URL
   */
  async goto(url: string): Promise<void> {
    // Only clear cache if we're not on about:blank (initial page)
    const currentUrl = this.page.url();
    if (currentUrl && currentUrl !== 'about:blank') {
      await this.clearCache();
    }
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
   * Click on an element with highlighting
   */
  async click(selector: string): Promise<void> {
    console.log(`Clicking element: ${selector}`);
    await this.highlightElement(selector);
    await this.page.click(selector);
    await this.removeHighlight(selector);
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
   * Wait for overlay to disappear and then click element with highlighting
   * Handles CDK and Material Design overlays
   */
  async waitForOverlayAndClick(selector: string, timeout: number = 10000): Promise<void> {
    // First wait for overlays to be gone
    await this.waitForOverlaysToDisappear(timeout);

    // Wait for element to be clickable
    const locator = this.page.locator(selector).first();
    await locator.waitFor({ state: 'visible', timeout });

    // Highlight element before clicking
    console.log(`Waiting for overlay and clicking element: ${selector}`);
    await this.highlightElement(selector);

    // Click with force as fallback
    await locator.click({ force: true });
    await this.removeHighlight(selector);
  }

  /**
   * Fill input field with highlighting
   */
  async fill(selector: string, value: string): Promise<void> {
    console.log(`Filling element: ${selector} with value: ${value}`);
    await this.highlightElement(selector);
    await this.page.fill(selector, value);
    await this.removeHighlight(selector);
  }

  /**
   * Get element text with highlighting
   */
  async getText(selector: string): Promise<string> {
    console.log(`Getting text from element: ${selector}`);
    await this.highlightElement(selector);
    const text = await this.page.textContent(selector) || '';
    await this.removeHighlight(selector);
    return text;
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
