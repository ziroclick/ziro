import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Events Module', () => {

  const eventsPageUrl = '/events';

  test.beforeEach(async ({ page }) => {
    // Mock authentication - assume user is logged in
    await page.route('**/api/auth/me', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 'user-123', role: 'admin' })
      });
    });

    // Mock events API to ensure consistent test data
    await page.route('**/api/events', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'evt-1',
            title: 'Event 1',
            slug: 'event-1',
            shortDescription: 'Description for event 1',
            startDate: '2024-06-15T09:00:00Z',
            endDate: '2024-06-15T17:00:00Z',
            allDay: false,
            locationType: 'physical',
            locationName: 'Conference Center',
            featuredImage: '/images/event1.jpg',
            capacity: 100,
            registrationCount: 50,
            status: 'published'
          },
          {
            id: 'evt-2',
            title: 'Event 2',
            slug: 'event-2',
            shortDescription: 'Description for event 2',
            startDate: '2024-06-16T09:00:00Z',
            endDate: '2024-06-16T17:00:00Z',
            allDay: false,
            locationType: 'virtual',
            locationName: 'Online',
            featuredImage: '/images/event2.jpg',
            capacity: 200,
            registrationCount: 100,
            status: 'draft'
          },
          {
            id: 'evt-3',
            title: 'Event 3',
            slug: 'event-3',
            shortDescription: 'Description for event 3',
            startDate: '2024-06-17T09:00:00Z',
            endDate: '2024-06-17T17:00:00Z',
            allDay: false,
            locationType: 'hybrid',
            locationName: 'Hybrid Venue',
            featuredImage: '/images/event3.jpg',
            capacity: 150,
            registrationCount: 75,
            status: 'cancelled'
          }
        ])
      });
    });

    // Navigate to events page
    await page.goto(eventsPageUrl);
    await page.waitForLoadState('networkidle');
  });

  test('UC1: View All Events in Calendar View', async ({ page }) => {
    // Verify we're in calendar view by default
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Check for events in calendar view
    const eventsInCalendar = page.getByTestId('event-calendar-item');
    await expect(eventsInCalendar).toBeVisible();

    // Verify events are displayed by date
    const firstEvent = await eventsInCalendar.first().textContent();
    expect(firstEvent).toContain('Event 1');

    // Simulate API failure - should show skeleton loader and error toast
    await page.route('**/api/events', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    // Reload events to trigger API call
    await page.reload();
    await page.waitForSelector('[data-testid="skeleton-loader"]', { timeout: 5000 });

    // Check for error toast
    const errorToast = page.getByRole('alert', { name: 'Failed to load events. Please try again.' });
    await expect(errorToast).toBeVisible();

    // Verify no events are displayed during API failure
    await expect(eventsInCalendar).not.toBeVisible();
  });

  test('UC2: Switch Between Calendar and List Views', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Click "List" toggle button
    await sentinel.click(page.getByLabel('Switch to List View'));

    // Verify we're now in list view
    const listView = page.getByLabel('List View');
    await expect(listView).toBeVisible();

    // Click "Grid" toggle button (if available)
    const gridView = page.getByLabel('Switch to Grid View');
    if (await gridView.isVisible()) {
      await sentinel.click(gridView);
      await expect(page.getByLabel('Grid View')).toBeVisible();
    }

    // Switch back to calendar view
    await sentinel.click(page.getByLabel('Switch to Calendar View'));
    await expect(page.getByLabel('Calendar View')).toBeVisible();

    // Edge case: Verify filtering respects view mode
    await page.getByLabel('Filter by Status').selectOption('published');
    await expect(page.getByLabel('Filter by Status').selectedOption()).toHaveText('published');

    // Verify events are filtered in current view
    const filteredEvents = page.getByTestId('event-item');
    await expect(filteredEvents).toBeVisible();
  });

  test('UC3: Filter Events by Status', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Filter by "published" status
    await sentinel.click(page.getByLabel('Filter by Status').getByLabel('published'));
    await page.waitForSelector('[data-testid="event-filter-status"]', { timeout: 5000 });

    // Verify only published events are displayed
    const publishedEvents = page.getByTestId('event-item');
    await expect(publishedEvents).toBeVisible();

    // Filter by "draft" status
    await sentinel.click(page.getByLabel('Filter by Status').getByLabel('draft'));
    await page.waitForSelector('[data-testid="event-filter-status"]', { timeout: 5000 });

    // Verify only draft events are displayed
    const draftEvents = page.getByTestId('event-item');
    await expect(draftEvents).toBeVisible();

    // Filter by "cancelled" status
    await sentinel.click(page.getByLabel('Filter by Status').getByLabel('cancelled'));
    await page.waitForSelector('[data-testid="event-filter-status"]', { timeout: 5000 });

    // Verify only cancelled events are displayed
    const cancelledEvents = page.getByTestId('event-item');
    await expect(cancelledEvents).toBeVisible();

    // Filter by "completed" status
    await sentinel.click(page.getByLabel('Filter by Status').getByLabel('completed'));
    await page.waitForSelector('[data-testid="event-filter-status"]', { timeout: 5000 });

    // Verify only completed events are displayed
    const completedEvents = page.getByTestId('event-item');
    await expect(completedEvents).toBeVisible();

    // Edge case: No events match filter
    await sentinel.click(page.getByLabel('Filter by Status').getByLabel('draft'));
    await page.waitForSelector('[data-testid="event-filter-status"]', { timeout: 5000 });

    // Verify "No events found" message
    const noEventsMessage = page.getByText('No events found');
    await expect(noEventsMessage).toBeVisible();
  });

  test('UC4: Search for Events', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Search for "Event 1"
    await sentinel.fill(page.getByLabel('Search Events'), 'Event 1');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify search results match
    const searchResults = page.getByTestId('event-item');
    await expect(searchResults).toBeVisible();
    await expect(searchResults.first()).toContainText('Event 1');

    // Search for "Event 2"
    await sentinel.fill(page.getByLabel('Search Events'), 'Event 2');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify search results match
    const searchResults2 = page.getByTestId('event-item');
    await expect(searchResults2).toBeVisible();
    await expect(searchResults2.first()).toContainText('Event 2');

    // Search for "Event 3"
    await sentinel.fill(page.getByLabel('Search Events'), 'Event 3');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify search results match
    const searchResults3 = page.getByTestId('event-item');
    await expect(searchResults3).toBeVisible();
    await expect(searchResults3.first()).toContainText('Event 3');

    // Edge case: Empty search term
    await sentinel.fill(page.getByLabel('Search Events'), '');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify all events are displayed
    const allEvents = page.getByTestId('event-item');
    await expect(allEvents).toBeVisible();
    await expect(allEvents.count()).toBeGreaterThan(0);

    // Error case: Invalid search term
    await sentinel.fill(page.getByLabel('Search Events'), 'invalid term');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify error toast
    const errorToast = page.getByRole('alert', { name: 'Invalid search term' });
    await expect(errorToast).toBeVisible();
  });

  test('UC5: View Event Details', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Click on an event to view details
    const firstEvent = page.getByTestId('event-calendar-item').first();
    await sentinel.click(firstEvent);

    // Verify we're navigated to event detail page
    await page.waitForSelector('[data-testid="event-detail-page"]', { timeout: 5000 });

    // Verify event details are displayed
    const eventTitle = page.getByLabel('Event Title');
    await expect(eventTitle).toBeVisible();
    await expect(eventTitle).toContainText('Event 1');

    // Verify event status is displayed
    const eventStatus = page.getByLabel('Event Status');
    await expect(eventStatus).toBeVisible();
    await expect(eventStatus).toContainText('published');

    // Error case: Event detail fails to load
    await page.route('**/api/events/:slug', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    // Reload event detail to trigger API call
    await page.reload();
    await page.waitForSelector('[data-testid="event-detail-page"]', { timeout: 5000 });

    // Verify error toast
    const errorToast = page.getByRole('alert', { name: 'Event data is invalid' });
    await expect(errorToast).toBeVisible();

    // Verify we're returned to list view
    await page.goBack();
    await page.waitForLoadState('networkidle');
  });

  test('UC6: Navigate Between Months in Calendar View', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Click "Previous Month" button
    await sentinel.click(page.getByLabel('Previous Month'));
    await page.waitForSelector('[data-testid="calendar-month"]', { timeout: 5000 });

    // Verify we're viewing previous month
    const currentMonth = await page.getByTestId('calendar-month').textContent();
    expect(currentMonth).not.toContain('June');

    // Click "Next Month" button
    await sentinel.click(page.getByLabel('Next Month'));
    await page.waitForSelector('[data-testid="calendar-month"]', { timeout: 5000 });

    // Verify we're viewing next month
    const nextMonth = await page.getByTestId('calendar-month').textContent();
    expect(nextMonth).not.toContain('June');

    // Edge case: No events in current month
    await page.route('**/api/events/calendar', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          events: []
        })
      });
    });

    // Navigate to a month with no events
    await sentinel.click(page.getByLabel('Next Month'));
    await page.waitForSelector('[data-testid="calendar-month"]', { timeout: 5000 });

    // Verify "No events this month" message
    const noEventsMessage = page.getByText('No events this month');
    await expect(noEventsMessage).toBeVisible();
  });

  test('UC7: Go to Today\'s Date in Calendar View', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Click "Go to Today" button
    await sentinel.click(page.getByLabel('Go to Today'));
    await page.waitForSelector('[data-testid="calendar-month"]', { timeout: 5000 });

    // Verify we're viewing today's date
    const todayDate = await page.getByTestId('calendar-month').textContent();
    expect(todayDate).toContain('Today');

    // Edge case: No events today
    await page.route('**/api/events/calendar', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          events: []
        })
      });
    });

    // Navigate to today's date
    await sentinel.click(page.getByLabel('Go to Today'));
    await page.waitForSelector('[data-testid="calendar-month"]', { timeout: 5000 });

    // Verify "No events today" message
    const noEventsTodayMessage = page.getByText('No events today');
    await expect(noEventsTodayMessage).toBeVisible();
  });

  test('Error States: Network Error - Events API Failure', async ({ page }) => {
    // Mock API failure
    await page.route('**/api/events', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    // Navigate to events page
    await page.goto(eventsPageUrl);
    await page.waitForLoadState('networkidle');

    // Verify skeleton loader is shown
    const skeletonLoader = page.getByTestId('skeleton-loader');
    await expect(skeletonLoader).toBeVisible();

    // Verify error toast is shown
    const errorToast = page.getByRole('alert', { name: 'Failed to load events. Please try again.' });
    await expect(errorToast).toBeVisible();
  });

  test('Error States: Validation Error - Invalid Search Term', async ({ page }) => {
    // Verify we're in calendar view
    const viewMode = await page.getByLabel('View Mode').textContent();
    expect(viewMode).toBe('Calendar');

    // Enter invalid search term
    await sentinel.fill(page.getByLabel('Search Events'), 'invalid term');
    await page.waitForSelector('[data-testid="search-results"]', { timeout: 5000 });

    // Verify error toast
    const errorToast = page.getByRole('alert', { name: 'Invalid search term' });
    await expect(errorToast).toBeVisible();

    // Verify search results are empty
    const searchResults = page.getByTestId('event-item');
    await expect(searchResults).not.toBeVisible();
  });

  test('Error States: Authentication Error - Redirect to Login', async ({ page }) => {
    // Mock authentication failure
    await page.route('**/api/auth/me', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' })
      });
    });

    // Navigate to events page
    await page.goto(eventsPageUrl);
    await page.waitForLoadState('networkidle');

    // Verify redirect to login page
    const loginPage = page.getByText('Login');
    await expect(loginPage).toBeVisible();

    // Verify login message
    const loginMessage = page.getByText('You must be logged in to access this content');
    await expect(loginMessage).toBeVisible();
  });

  test('Error States: Data Error - Malformed Event Data', async ({ page }) => {
    // Mock malformed event data
    await page.route('**/api/events', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'evt-1',
            title: 'Event 1',
            slug: 'event-1',
            shortDescription: 'Description for event 1',
            startDate: 'invalid-date',
            endDate: 'invalid-date',
            allDay: false,
            locationType: 'physical',
            locationName: 'Conference Center',
            featuredImage: '/images/event1.jpg',
            capacity: 100,
            registrationCount: 50,
            status: 'published'
          }
        ])
      });
    });

    // Navigate to events page
    await page.goto(eventsPageUrl);
    await page.waitForLoadState('networkidle');

    // Verify error toast
    const errorToast = page.getByRole('alert', { name: 'Event data is invalid' });
    await expect(errorToast).toBeVisible();

    // Verify events are still displayed (maintain current view)
    const events = page.getByTestId('event-item');
    await expect(events).toBeVisible();
  });

  test('Error States: UI Error - View Mode Toggle Failure', async ({ page }) => {
    // Mock view mode toggle failure
    await page.route('**/api/events', route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    // Navigate to events page
    await page.goto(eventsPageUrl);
    await page.waitFor