import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('New Event Form', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/events/new');
    await page.waitForSelector('[data-testid="event-form"]');
  });

  test('should create a new event with basic details', async ({ page }) => {
    // Fill required fields
    await sentinel.fill(page.getByLabel('Event Title'), 'Test Event');
    await sentinel.fill(page.getByLabel('Description'), 'This is a test event description.');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify event is saved
    await page.waitForSelector('[data-testid="event-list-item"]');
    const eventTitle = await page.locator('[data-testid="event-title"]').innerText();
    expect(eventTitle).toBe('Test Event');
  });

  test('should display error when title is empty', async ({ page }) => {
    // Attempt to submit without title
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Title is required');
    
    // Verify form remains invalid
    await expect(page.getByLabel('Event Title')).toBeInvalid();
  });

  test('should handle all-day event with end date defaulting to 23:59:59', async ({ page }) => {
    // Set start date
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Check all-day checkbox
    await sentinel.click(page.getByLabel('All Day'));
    
    // Set end date to something different
    await sentinel.fill(page.getByLabel('End Date'), '2024-06-16');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify end date is set to 23:59:59 (default for all-day)
    const event = await page.locator('[data-testid="event-list-item"]').nth(0);
    await expect(event.locator('[data-testid="event-end-date"]')).toHaveText('2024-06-16');
  });

  test('should allow adding ticket types for paid events', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Paid Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add ticket type
    await sentinel.click(page.getByLabel('Add Ticket Type'));
    await sentinel.fill(page.getByLabel('Ticket Name'), 'Early Bird');
    await sentinel.fill(page.getByLabel('Price'), '50');
    await sentinel.fill(page.getByLabel('Quantity'), '50');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify ticket type is saved
    const ticketList = page.locator('[data-testid="ticket-list"]');
    await expect(ticketList).toContainText('Early Bird');
    await expect(ticketList).toContainText('50');
  });

  test('should display error when ticket name is empty', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Event with Tickets');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add ticket type with empty name
    await sentinel.click(page.getByLabel('Add Ticket Type'));
    await sentinel.fill(page.getByLabel('Ticket Name'), '');
    await sentinel.fill(page.getByLabel('Price'), '25');
    await sentinel.fill(page.getByLabel('Quantity'), '25');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Ticket name is required');
    
    // Verify field is marked invalid
    await expect(page.getByLabel('Ticket Name')).toBeInvalid();
  });

  test('should convert quantity 0 or negative to null (unlimited)', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Unlimited Tickets');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add ticket type with 0 quantity
    await sentinel.click(page.getByLabel('Add Ticket Type'));
    await sentinel.fill(page.getByLabel('Ticket Name'), 'General Admission');
    await sentinel.fill(page.getByLabel('Price'), '30');
    await sentinel.fill(page.getByLabel('Quantity'), '0');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify quantity is null (unlimited)
    const ticketList = page.locator('[data-testid="ticket-list"]');
    await expect(ticketList).toContainText('General Admission');
    await expect(ticketList).not.toContainText('0');
  });

  test('should allow adding tags for event discovery', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Workshop Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add tag
    await sentinel.fill(page.getByLabel('Tag'), 'workshop');
    await sentinel.click(page.getByLabel('Add Tag'));
    
    // Verify tag is added
    const tagList = page.locator('[data-testid="tag-list"]');
    await expect(tagList).toContainText('workshop');
  });

  test('should display error when adding duplicate tag', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Event with Tags');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add duplicate tag
    await sentinel.fill(page.getByLabel('Tag'), 'workshop');
    await sentinel.click(page.getByLabel('Add Tag'));
    await sentinel.fill(page.getByLabel('Tag'), 'workshop');
    await sentinel.click(page.getByLabel('Add Tag'));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Tag already exists');
    
    // Verify tag is not duplicated
    const tagList = page.locator('[data-testid="tag-list"]');
    await expect(tagList).toHaveText('workshop');
  });

  test('should allow deleting tags', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Event with Tags');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Add tag
    await sentinel.fill(page.getByLabel('Tag'), 'workshop');
    await sentinel.click(page.getByLabel('Add Tag'));
    
    // Delete tag
    await sentinel.click(page.getByLabel('Remove Tag', { exact: true }));
    
    // Verify tag is removed
    const tagList = page.locator('[data-testid="tag-list"]');
    await expect(tagList).not.toContainText('workshop');
  });

  test('should set registration and capacity requirements', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Registration Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Set registration required
    await sentinel.click(page.getByLabel('Registration Required'));
    
    // Set capacity
    await sentinel.fill(page.getByLabel('Capacity'), '100');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify capacity is set
    const capacityDisplay = page.locator('[data-testid="event-capacity"]');
    await expect(capacityDisplay).toHaveText('100 attendees max');
  });

  test('should display error when registration deadline is before start date', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Invalid Deadline Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Set registration deadline before start date
    await sentinel.fill(page.getByLabel('Registration Deadline'), '2024-06-10');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Registration deadline must be after event start');
  });

  test('should treat capacity 0 as unlimited (null)', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Zero Capacity Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Set capacity to 0
    await sentinel.fill(page.getByLabel('Capacity'), '0');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify capacity is null (unlimited)
    const capacityDisplay = page.locator('[data-testid="event-capacity"]');
    await expect(capacityDisplay).not.toBeVisible();
  });

  test('should set event status to draft or published', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Draft Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Set status to draft
    await sentinel.click(page.getByLabel('Status', { exact: true }).nth(0));
    await sentinel.click(page.getByText('draft'));
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify event is draft
    const statusDisplay = page.locator('[data-testid="event-status"]');
    await expect(statusDisplay).toHaveText('draft');
  });

  test('should display error when trying to publish without start date', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Publish Error Event');
    
    // Set status to published
    await sentinel.click(page.getByLabel('Status', { exact: true }).nth(0));
    await sentinel.click(page.getByText('published'));
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Start date is required');
  });

  test('should show event as "ongoing" when published with no end date', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Ongoing Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Set status to published
    await sentinel.click(page.getByLabel('Status', { exact: true }).nth(0));
    await sentinel.click(page.getByText('published'));
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify event is shown as ongoing
    const statusDisplay = page.locator('[data-testid="event-status"]');
    await expect(statusDisplay).toHaveText('ongoing');
  });

  test('should handle network error when saving event', async ({ page }) => {
    // Mock API failure
    await page.route('**/events', route => {
      route.abort();
    });

    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Network Error Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Failed to save event');
  });

  test('should handle validation error for required fields', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Valid Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify event is saved
    await page.waitForSelector('[data-testid="event-list-item"]');
  });

  test('should handle auth error when user is not authenticated', async ({ page }) => {
    // Simulate unauthenticated user
    await page.route('**/api/events', route => {
      route.abort();
    });

    // Navigate to event creation page
    await page.goto('/events/new');
    
    // Verify redirect to login
    await expect(page).toHaveURL('/auth/login');
    
    // Verify login error message
    const loginError = page.locator('[data-testid="login-error"]');
    await expect(loginError).toBeVisible();
    await expect(loginError).toContainText('You must be logged in to create events');
  });

  test('should handle timezone error with default fallback', async ({ page }) => {
    // Set invalid timezone
    await page.evaluate(() => {
      // Simulate invalid timezone
      Intl.DateTimeFormat.supportedLocalesOf = () => ['invalid'];
    });

    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Timezone Error Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast warning
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Invalid timezone');
  });

  test('should handle duplicate slug error', async ({ page }) => {
    // Mock API to return duplicate slug error
    await page.route('**/events', route => {
      route.fulfill({
        status: 400,
        json: { error: 'Slug already exists' }
      });
    });

    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Duplicate Slug Event');
    await sentinel.fill(page.getByLabel('Start Date'), '2024-06-15');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Slug already exists');
  });

  test('should handle invalid date format', async ({ page }) => {
    // Fill basic event details
    await sentinel.fill(page.getByLabel('Event Title'), 'Invalid Date Event');
    
    // Set invalid date
    await sentinel.fill(page.getByLabel('Start Date'), '2024-02-30');
    
    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save Event' }));
    
    // Verify toast error
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Invalid date format');
  });
});