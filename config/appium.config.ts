/**
 * Appium Configuration
 * Centralized configuration for Appium mobile automation.
 * All values are overridable via environment variables.
 */

export const appiumConfig = {
  // Appium server connection
  server: {
    hostname: process.env.APPIUM_HOST || 'localhost',
    port: parseInt(process.env.APPIUM_PORT || '4723'),
    path: '/',
  },

  // Android capabilities (UiAutomator2)
  android: {
    platformName: 'Android' as const,
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': process.env.ANDROID_DEVICE || 'emulator-5554',
    'appium:platformVersion': process.env.ANDROID_VERSION || '',
    'appium:app': process.env.ANDROID_APP_PATH || './apps/app-debug.apk',
    'appium:appPackage': process.env.ANDROID_APP_PACKAGE || '',
    'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || '',
    'appium:noReset': false,
    'appium:fullReset': false,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 180,
    'appium:adbExecTimeout': 60000,
  },

  // Timeouts (ms)
  timeouts: {
    implicit: 10000,
    element: 15000,
    session: 60000,
    appLaunch: 30000,
  },

  // Mobile app credentials
  mobileCredentials: {
    username: process.env.MOBILE_USER || 'mobile_user',
    password: process.env.MOBILE_PASS || 'mobile_pass',
  },
};

export type AppiumConfig = typeof appiumConfig;
