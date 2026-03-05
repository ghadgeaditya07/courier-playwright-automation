/**
 * Login Page Object
 * Handles login page interactions and navigation
 */

import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Selectors - specific to login form (not signup/forgot password)
  private readonly usernameField = '#login_email';
  private readonly passwordField = '#login_password';
  private readonly loginButton = 'button:has-text("Sign in")';
  private readonly pageTitle = 'h1, h2'; // Adjust based on actual login page

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page with cache cleared
   */
  async navigateToLogin(baseUrl: string): Promise<void> {
    await this.goto(baseUrl);
    await this.waitForElement(this.usernameField);
    // Clear cache AFTER page loads, not before
    
  }

  /**
   * Fill username field
   */
  async enterUsername(username: string): Promise<void> {
    await this.fill(this.usernameField, username);
  }

  /**
   * Fill password field
   */
  async enterPassword(password: string): Promise<void> {
    await this.fill(this.passwordField, password);
  }

  /**
   * Click login button
   */
  async clickLoginButton(): Promise<void> {
    await this.click(this.loginButton);
  }

  /**
   * Complete login flow
   */
  async login(baseUrl: string, username: string, password: string): Promise<void> {
    await this.navigateToLogin(baseUrl);
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLoginButton();
    await this.waitForNavigation();
  }

  /**
   * Check if login page is visible
   */
  async isLoginPageVisible(): Promise<boolean> {
    try {
      await this.waitForElement(this.usernameField);
      return true;
    } catch {
      return false;
    }
  }
}
