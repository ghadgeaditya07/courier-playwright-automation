/**
 * Mobile Base Page
 * Base class for all mobile (Appium) page objects.
 * Provides common mobile utilities — analogous to BasePage for Playwright.
 */

import type { Browser } from 'webdriverio';
import { appiumConfig } from '../../config/appium.config';

export class MobileBasePage {
  protected driver: Browser;
  protected defaultTimeout: number;

  constructor(driver: Browser) {
    this.driver = driver;
    this.defaultTimeout = appiumConfig.timeouts.element;
  }

  // ── Element Interactions ──

  /** Tap an element by accessibility id */
  async tapByAccessibilityId(id: string): Promise<void> {
    const el = await this.driver.$(`~${id}`);
    await el.waitForDisplayed({ timeout: this.defaultTimeout });
    await el.click();
  }

  /** Tap an element by selector */
  async tap(selector: string): Promise<void> {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: this.defaultTimeout });
    await el.click();
  }

  /** Type text into a field */
  async type(selector: string, value: string): Promise<void> {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: this.defaultTimeout });
    await el.setValue(value);
  }

  /** Clear a field and type new text */
  async clearAndType(selector: string, value: string): Promise<void> {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: this.defaultTimeout });
    await el.clearValue();
    await el.setValue(value);
  }

  /** Get text from an element */
  async getText(selector: string): Promise<string> {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: this.defaultTimeout });
    return el.getText();
  }

  /** Wait for an element to be displayed */
  async waitForElement(selector: string, timeout?: number) {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({ timeout: timeout ?? this.defaultTimeout });
    return el;
  }

  /** Wait for an element to disappear */
  async waitForElementGone(
    selector: string,
    timeout?: number
  ): Promise<void> {
    const el = await this.driver.$(selector);
    await el.waitForDisplayed({
      timeout: timeout ?? this.defaultTimeout,
      reverse: true,
    });
  }

  /** Check if an element is displayed */
  async isDisplayed(selector: string): Promise<boolean> {
    try {
      const el = await this.driver.$(selector);
      return await el.isDisplayed();
    } catch {
      return false;
    }
  }

  // ── Navigation ──

  /** Press the device back button */
  async pressBack(): Promise<void> {
    await this.driver.back();
  }

  /** Hide the keyboard if visible */
  async hideKeyboard(): Promise<void> {
    try {
      await this.driver.hideKeyboard();
    } catch {
      // keyboard may not be visible — safe to ignore
    }
  }

  // ── Scroll / Swipe ──

  /** Scroll down until text is visible (Android UiScrollable) */
  async scrollToText(text: string): Promise<void> {
    await this.driver.$(
      `android=new UiScrollable(new UiSelector().scrollable(true))` +
        `.scrollIntoView(new UiSelector().text("${text}"))`
    );
  }

  /** Scroll down until a resource-id is visible (Android UiScrollable) */
  async scrollToResourceId(resourceId: string): Promise<void> {
    await this.driver.$(
      `android=new UiScrollable(new UiSelector().scrollable(true))` +
        `.scrollIntoView(new UiSelector().resourceId("${resourceId}"))`
    );
  }

  // ── Utilities ──

  /** Pause for a given number of milliseconds */
  async pause(ms: number): Promise<void> {
    await this.driver.pause(ms);
  }

  /** Get the current activity name (Android) */
  async getCurrentActivity(): Promise<string> {
    return this.driver.getCurrentActivity();
  }

  /** Take a screenshot and return as base64 */
  async takeScreenshot(): Promise<string> {
    return this.driver.takeScreenshot();
  }
}
