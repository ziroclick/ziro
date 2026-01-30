import { test, expect } from '@playwright/test';


test.describe('Users Management UI', () => {
  test.describe.configure({ mode: 'serial' });

  const uniqueName = `User ${Date.now()}`;
  const uniqueEmail = `user.${Date.now()}@ziro.local`;

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/users');
    // Wait for grid or empty state
    await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  });

  test('should create a new user via modal', async ({ page }) => {
    console.log('Navigating to users...');
    await page.goto('http://localhost:3000/users');
    await page.waitForLoadState('networkidle');

    console.log('Clicking Add User...');
    await page.getByRole('button', { name: 'Add User' }).click();

    console.log('Waiting for modal...');
    const modal = page.locator('.fixed').filter({ hasText: 'Add New User' }).first(); // Specific modal
    await expect(modal).toBeVisible();

    console.log('Filling form...');
    // Debug: wait for animation
    await page.waitForTimeout(1000);

    const nameInput = modal.getByPlaceholder('Full name');
    await expect(nameInput).toBeVisible();
    await nameInput.fill(uniqueName);
    await modal.getByPlaceholder('email@example.com').fill(uniqueEmail);
    await modal.getByRole('combobox').selectOption('viewer');

    // Submit
    await modal.getByRole('button', { name: 'Create User' }).click();

    // Verify Toast and Modal Close
    await expect(page.getByText('User created!')).toBeVisible();
    await expect(modal).not.toBeVisible();

    // Verify in Grid
    await page.getByPlaceholder('Search users...').fill(uniqueName);
    await expect(page.getByText(uniqueName, { exact: true })).toBeVisible();
  });

  test('should edit an existing user', async ({ page }) => {
    // Search first
    await page.getByPlaceholder('Search users...').fill(uniqueName);
    await expect(page.getByText(uniqueName, { exact: true })).toBeVisible();

    // Find the card containing the name, then find the edit button
    // The edit button has title="Edit user" but it is an SVG button.
    // We can target the card.
    const userCard = page.locator('.glass-card').filter({ hasText: uniqueName });
    await userCard.getByTitle('Edit user').click();

    const editModal = page.locator('.fixed').first();
    await expect(editModal).toBeVisible();
    await expect(editModal.getByRole('heading', { name: 'Edit User' })).toBeVisible();

    // Change Name
    const newName = `${uniqueName} Edited`;
    await editModal.getByPlaceholder('Full name').fill(newName);
    // Change Role
    await editModal.getByRole('combobox').selectOption('editor');

    await editModal.getByRole('button', { name: 'Save Changes' }).click();

    await expect(page.getByText('User updated successfully')).toBeVisible();
    await expect(editModal).not.toBeVisible();

    // Verify Update
    await expect(page.getByText(newName)).toBeVisible();
    // Verify Role Badge - assume label is visible
    await expect(page.getByText('editor')).toBeVisible();
  });

  test('should delete a user', async ({ page }) => {
    // Use the edited name
    const targetName = `${uniqueName} Edited`;

    await page.getByPlaceholder('Search users...').fill(targetName);
    await expect(page.getByText(targetName)).toBeVisible();

    const userCard = page.locator('.glass-card').filter({ hasText: targetName });

    // Setup dialog listener
    page.once('dialog', dialog => dialog.accept());

    // Click Delete
    await userCard.getByTitle('Delete user').click();

    // Verify Toast
    await expect(page.getByText('User deleted')).toBeVisible();

    // Verify Gone
    await expect(userCard).not.toBeVisible();
  });
});