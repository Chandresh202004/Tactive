const { test, expect } = require('@playwright/test');

// Helper to generate YYYY-MM-DD dates in the future
const getFutureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper to generate YYYY-MM-DD dates in the past
const getPastDate = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const loginAsEmployee = async (page) => {
  await page.goto('/login');
  await page.fill('#email', 'employee@example.com');
  await page.fill('#password', 'Password123');
  await page.click('#login-btn');
  await page.waitForURL(/\/dashboard/);
};

const loginAsManager = async (page) => {
  await page.goto('/login');
  await page.fill('#email', 'manager@example.com');
  await page.fill('#password', 'Password123');
  await page.click('#login-btn');
  await page.waitForURL(/\/manager-dashboard/);
};

test.describe('Leave Applications E2E Tests', () => {

  test('Positive Case: Apply for a valid leave request and see it in history', async ({ page }) => {
    await loginAsEmployee(page);

    // Go to apply leave page
    await page.click('#quick-apply-btn');
    await page.waitForURL(/\/apply-leave/);

    const startDate = getFutureDate(5);
    const endDate = getFutureDate(7); // 3 days leave

    // Fill form
    await page.selectOption('#leaveType', 'Sick');
    await page.fill('#startDate', startDate);
    await page.fill('#endDate', endDate);
    await page.fill('#reason', 'Recovering from tooth extraction surgery.');
    await page.click('#submit-leave-btn');

    // Should show success message and redirect to leave history
    await expect(page.locator('#success-message')).toBeVisible();
    await page.waitForURL(/\/leave-history/);

    // Should see the new request in history
    await expect(page.locator('text=Sick').first()).toBeVisible();
    await expect(page.locator(`text=${startDate} to ${endDate}`).first()).toBeVisible();
    await expect(page.locator('tbody td').locator('text=Pending').first()).toBeVisible();
  });

  test('Positive Case: Approve a pending leave request', async ({ page }) => {
    // 1. Submit request as Employee first
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');
    await page.selectOption('#leaveType', 'Annual');
    await page.fill('#startDate', getFutureDate(10));
    await page.fill('#endDate', getFutureDate(11)); // 2 days
    await page.fill('#reason', 'Family trip.');
    await page.click('#submit-leave-btn');
    await page.waitForURL(/\/leave-history/);
    await page.click('text=Sign Out');

    // 2. Login as Manager to approve
    await loginAsManager(page);
    await page.click('#manage-requests-quick-btn');
    await page.waitForURL(/\/manage-requests/);

    // Click Approve button (first check icon in list)
    await page.locator('.approve-btn').first().click();

    // Fill optional comment in modal and submit
    await page.fill('#manager-feedback-input', 'Approved. Enjoy your trip!');
    await page.click('#modal-confirm-btn');

    // Check status changes to Approved
    await page.click('text=Approved'); // Click the filter to see approved ones
    await expect(page.locator('text=Approved. Enjoy your trip!').first()).toBeVisible();
  });

  test('Positive Case: Reject a pending leave request with mandatory comment', async ({ page }) => {
    // 1. Submit request as Employee first
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');
    await page.selectOption('#leaveType', 'Annual');
    await page.fill('#startDate', getFutureDate(15));
    await page.fill('#endDate', getFutureDate(16)); // 2 days
    await page.fill('#reason', 'Personal chore day.');
    await page.click('#submit-leave-btn');
    await page.waitForURL(/\/leave-history/);
    await page.click('text=Sign Out');

    // 2. Login as Manager
    await loginAsManager(page);
    await page.click('#manage-requests-quick-btn');
    await page.waitForURL(/\/manage-requests/);

    // Click Reject button (first X icon in list)
    await page.locator('.reject-btn').first().click();

    // Verify rejection fails if feedback is empty
    await page.click('#modal-confirm-btn');
    await expect(page.locator('#modal-error-message')).toBeVisible();
    await expect(page.locator('#modal-error-message')).toContainText('Manager feedback is required');

    // Fill feedback and submit
    await page.fill('#manager-feedback-input', 'Sorry, we have a major release deadline.');
    await page.click('#modal-confirm-btn');

    // Verify rejection status
    await page.click('text=Rejected'); // Click the filter to see rejected ones
    await expect(page.locator('text=Sorry, we have a major release deadline.').first()).toBeVisible();
  });

  test('Negative Case: Invalid date range (End before Start)', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    const startDate = getFutureDate(5);
    const endDate = getFutureDate(3); // Before start date

    await page.fill('#startDate', startDate);
    await page.fill('#endDate', endDate);
    await page.fill('#reason', 'Test invalid dates.');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#error-message')).toBeVisible();
    await expect(page.locator('#error-message')).toContainText('End date cannot be before start date.');
  });

  test('Negative Case: Past date selection', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    const startDate = getPastDate(5); // Past date
    const endDate = getPastDate(3);

    await page.fill('#startDate', startDate);
    await page.fill('#endDate', endDate);
    await page.fill('#reason', 'Test past date.');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#error-message')).toBeVisible();
    await expect(page.locator('#error-message')).toContainText('Leave request cannot be for a past date.');
  });

  test('Negative Case: Empty reason', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    await page.fill('#startDate', getFutureDate(2));
    await page.fill('#endDate', getFutureDate(4));
    // Keep reason empty or space-filled
    await page.fill('#reason', '   ');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#error-message')).toBeVisible();
    await expect(page.locator('#error-message')).toContainText('Reason is required.');
  });

  test('Negative Case: Exceed leave balance', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    // Attempt to request 25 days (current max seed balance is 15)
    await page.selectOption('#leaveType', 'Annual');
    await page.fill('#startDate', getFutureDate(1));
    await page.fill('#endDate', getFutureDate(26)); // 26 days inclusive
    await page.fill('#reason', 'Long vacation exceeding balance.');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#error-message')).toBeVisible();
    await expect(page.locator('#error-message')).toContainText('Leave duration exceeds available balance.');
  });

  test('Edge Case: Same start and end date (1-day leave)', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    const singleDate = getFutureDate(4);

    await page.fill('#startDate', singleDate);
    await page.fill('#endDate', singleDate);
    await page.fill('#reason', 'One-day doctor appointment.');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#success-message')).toBeVisible();
    await page.waitForURL(/\/leave-history/);
    await expect(page.locator('text=1 day').first()).toBeVisible();
  });

  test('Edge Case: Apply for a Half-Day leave request (0.5 days)', async ({ page }) => {
    await loginAsEmployee(page);
    await page.click('#quick-apply-btn');

    const singleDate = getFutureDate(8);

    await page.fill('#startDate', singleDate);
    await page.fill('#endDate', singleDate);
    
    // Select Half-Day radio option
    await page.click('#half-day-radio'); 
    await page.fill('#reason', 'Doctor visit morning.');
    await page.click('#submit-leave-btn');

    await expect(page.locator('#success-message')).toBeVisible();
    await page.waitForURL(/\/leave-history/);
    
    // Verify 0.5 days is shown in history
    await expect(page.locator('text=0.5 days').first()).toBeVisible();
  });
});
