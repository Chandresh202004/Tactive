const { test, expect } = require('@playwright/test');

test.describe('Authentication Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Go to login page
    await page.goto('/login');
  });

  test('Successful login as Employee', async ({ page }) => {
    // Fill credentials
    await page.fill('#email', 'employee@example.com');
    await page.fill('#password', 'Password123');
    await page.click('#login-btn');

    // Should redirect to employee dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('#balance-display')).toBeVisible();
    await expect(page.locator('text=John Employee').first()).toBeVisible();
  });

  test('Successful login as Manager', async ({ page }) => {
    // Fill credentials
    await page.fill('#email', 'manager@example.com');
    await page.fill('#password', 'Password123');
    await page.click('#login-btn');

    // Should redirect to manager dashboard
    await expect(page).toHaveURL(/\/manager-dashboard/);
    await expect(page.locator('#pending-requests-display')).toBeVisible();
    await expect(page.locator('text=Sarah Manager').first()).toBeVisible();
  });

  test('Negative Case: Invalid credentials', async ({ page }) => {
    // Fill incorrect details
    await page.fill('#email', 'wrong@example.com');
    await page.fill('#password', 'WrongPassword');
    await page.click('#login-btn');

    // Should display error message
    const errorAlert = page.locator('div.bg-red-50');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText('Invalid email or password.');
  });

  test('Edge Case: Auto-fill helper buttons', async ({ page }) => {
    // Click fill employee
    await page.click('#fill-employee-btn');
    await expect(page.locator('#email')).toHaveValue('employee@example.com');
    await expect(page.locator('#password')).toHaveValue('Password123');

    // Click fill manager
    await page.click('#fill-manager-btn');
    await expect(page.locator('#email')).toHaveValue('manager@example.com');
    await expect(page.locator('#password')).toHaveValue('Password123');
  });

  test('Unauthorized Access redirection', async ({ page }) => {
    // Login as employee
    await page.fill('#email', 'employee@example.com');
    await page.fill('#password', 'Password123');
    await page.click('#login-btn');
    await page.waitForURL(/\/dashboard/);

    // Try to visit manager page
    await page.goto('/manager-dashboard');
    // Should be redirected back to employee dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
