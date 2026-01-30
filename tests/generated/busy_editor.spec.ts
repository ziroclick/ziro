import { test, expect } from '@playwright/test';
import { sentinel } from '../lib/sentinel-utils';

test.describe('Random Flow: The Busy Editor', () => {
  test('Cross-Module Workflow', async ({ page }) => {
    // Given I am on the Dashboard, when I navigate to "Pages", then I see the Pages list
    await page.locator('a[href="/pages"]').click({ force: true });
    await expect(page.getByRole('heading', { name: 'Pages' })).toBeVisible();

    // When I create a new page with title "Random Flow Test", then it appears in the list
    await sentinel.click(page.getByRole('button', { name: 'Create Page' }));
    await sentinel.fill(page.getByLabel('Page Title'), 'Random Flow Test');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await expect(page.getByText('Random Flow Test')).toBeVisible();

    // When I navigate to "Media", then I see the Media Library
    await page.locator('a[href="/media"]').click({ force: true });
    await expect(page.getByRole('heading', { name: 'Media Library' })).toBeVisible();

    // When I filter by "Images", then the list updates
    await sentinel.fill(page.getByLabel('Filter by type'), 'Images');
    await expect(page.getByText('Image')).toBeVisible();

    // When I navigate to "Settings" -> "Team", then I see the Team list
    await page.locator('a[href="/settings"]').click({ force: true });
    await page.locator('a[href="/settings/team"]').click({ force: true });
    await expect(page.getByRole('heading', { name: 'Team' })).toBeVisible();

    // When I invite "random@user.com", then they appear in the pending list
    await sentinel.click(page.getByRole('button', { name: 'Invite Member' }));
    await sentinel.fill(page.getByLabel('Email'), 'random@user.com');
    await sentinel.click(page.getByRole('button', { name: 'Send Invite' }));
    await expect(page.getByText('random@user.com')).toBeVisible();

    // When I navigate back to "Pages", then I see "Random Flow Test"
    await page.locator('a[href="/pages"]').click({ force: true });
    await expect(page.getByText('Random Flow Test')).toBeVisible();

    // When I delete "Random Flow Test", then it is removed from the list
    await sentinel.click(page.getByText('Random Flow Test').getByRole('button', { name: 'More Options' }));
    await sentinel.click(page.getByRole('menuitem', { name: 'Delete' }));
    await expect(page.getByText('Random Flow Test')).not.toBeVisible();
  });
});