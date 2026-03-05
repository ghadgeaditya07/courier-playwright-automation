/**
 * Login and Home Page Tests
 * Test cases for login functionality and home page element verification
 */

import { test, expect } from '../../fixtures';
import { credentials, testData } from '../../config';

test.describe('Login and Home Page Tests', () => {
  /**
   * Test Case 1: Login Scenario
   * Verifies that user can successfully login with valid credentials
   * and is redirected to home page
   */
  test('TC-001: User should successfully login with valid credentials', async ({
    page,
    loginPage,
  }) => {
    // Navigate to login page with cache cleared
    await loginPage.navigateToLogin(testData.baseUrl);

    // Verify login page is visible
    const isLoginVisible = await loginPage.isLoginPageVisible();
    expect(isLoginVisible).toBe(true);

    // Enter credentials
    await loginPage.enterUsername(credentials.doha.username);
    await loginPage.enterPassword(credentials.doha.password);

    // Click login button
    await loginPage.clickLoginButton();

    // Wait for navigation and verify we're on home page
    await loginPage.waitForNavigation();

    // Verify page URL changed (away from login)
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('login');
  });

  /**
   * Test Case 2: Home Page Element Verification
   * Verifies all key elements are present on home page
   * and facility selection functionality works
   */
  test('TC-002: Home page should display all required elements and facility selection should work', async ({
    homePage,
  }) => {
    // Fixture already logged in user

    // Verify home page is visible
    const isHomePageVisible = await homePage.isHomePageVisible();
    expect(isHomePageVisible).toBe(true);

    // Select facility using config variable
    await homePage.selectFacility(testData.facilityId);

    console.log('✓ Test completed: Facility selected successfully');
  });
});
