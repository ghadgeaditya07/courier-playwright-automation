/**
 * Delivery App Page (Mobile)
 * Page object for the courier delivery Android application.
 * Replace selectors with your actual app's resource IDs or accessibility IDs.
 */

import type { Browser } from 'webdriverio';
import { MobileBasePage } from './MobileBasePage';

export class DeliveryAppPage extends MobileBasePage {
  // ── Selectors (Android resource-id format) ──

  // Login
  private readonly usernameField =
    'android=new UiSelector().resourceId("com.courier.app:id/username")';
  private readonly passwordField =
    'android=new UiSelector().resourceId("com.courier.app:id/password")';
  private readonly loginButton =
    'android=new UiSelector().resourceId("com.courier.app:id/btn_login")';

  // Pickup
  private readonly pickupTab =
    'android=new UiSelector().text("Pickup")';
  private readonly pickupListItem = (trackingId: string) =>
    `android=new UiSelector().text("${trackingId}")`;
  private readonly scanButton =
    'android=new UiSelector().resourceId("com.courier.app:id/btn_scan")';
  private readonly trackingIdField =
    'android=new UiSelector().resourceId("com.courier.app:id/tracking_input")';
  private readonly confirmButton =
    'android=new UiSelector().resourceId("com.courier.app:id/btn_confirm")';
  private readonly successMessage =
    'android=new UiSelector().resourceId("com.courier.app:id/success_msg")';

  // Status
  private readonly statusText =
    'android=new UiSelector().resourceId("com.courier.app:id/status_text")';
  private readonly loadingSpinner =
    'android=new UiSelector().resourceId("com.courier.app:id/loading")';

  constructor(driver: Browser) {
    super(driver);
  }

  // ── Login ──

  async login(username: string, password: string): Promise<void> {
    await this.type(this.usernameField, username);
    await this.type(this.passwordField, password);
    await this.hideKeyboard();
    await this.tap(this.loginButton);
    console.log('📱 ✓ Mobile app login completed');
  }

  // ── Pickup ──

  async navigateToPickup(): Promise<void> {
    await this.tap(this.pickupTab);
    console.log('📱 ✓ Navigated to Pickup tab');
  }

  async scanTrackingId(trackingId: string): Promise<void> {
    await this.tap(this.scanButton);
    await this.type(this.trackingIdField, trackingId);
    await this.hideKeyboard();
    await this.tap(this.confirmButton);
    console.log(`📱 ✓ Scanned tracking ID: ${trackingId}`);
  }

  async selectTrackingIdFromList(trackingId: string): Promise<void> {
    await this.scrollToText(trackingId);
    await this.tap(this.pickupListItem(trackingId));
    console.log(`📱 ✓ Selected tracking ID from list: ${trackingId}`);
  }

  // ── Pickup Completion Flow ──

  async completePickup(trackingIds: string[]): Promise<void> {
    await this.navigateToPickup();
    for (const id of trackingIds) {
      await this.scanTrackingId(id);
    }
  }

  // ── Verification ──

  async getSuccessMessage(): Promise<string> {
    return this.getText(this.successMessage);
  }

  async isSuccessMessageDisplayed(): Promise<boolean> {
    return this.isDisplayed(this.successMessage);
  }

  async getStatusText(): Promise<string> {
    return this.getText(this.statusText);
  }

  async waitForLoading(): Promise<void> {
    try {
      await this.waitForElementGone(this.loadingSpinner, 20000);
    } catch {
      // spinner may not appear at all
    }
  }
}
