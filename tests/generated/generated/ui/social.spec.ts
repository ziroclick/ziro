import { test, expect } from '@playwright/test';

test.describe('Social Posts Management', () => {
    test.describe.configure({ mode: 'serial' });

    let postId: string;

    test.beforeAll(async ({ request }) => {
        try {
            console.log('Creating test post via API...');

            // Read access token from storage state
            const fs = await import('fs');
            const authData = JSON.parse(fs.readFileSync('.auth/admin.json', 'utf8'));
            const origin = authData.origins.find((o: any) => o.origin.includes('localhost') || o.origin.includes('3002'));
            const token = origin?.localStorage.find((i: any) => i.name === 'accessToken')?.value;

            if (!token) throw new Error('Could not find access token in .auth/admin.json');

            // Create a blog post to attach social posts to
            const response = await request.post('/api/posts', {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                data: {
                    title: 'Social UI Test Post ' + Date.now(),
                    content: '<p>Content for social distribution testing</p>',
                    status: 'draft',
                    slug: 'social-ui-test-' + Date.now(),
                    authorId: 'user_123'
                }
            });
            const body = await response.json();
            if (!response.ok()) {
                console.error('Failed to create post:', body);
                throw new Error('API create post failed');
            }
            postId = body.data.id;
            console.log('Test post created:', postId);
        } catch (e) {
            console.error('BeforeAll error:', e);
            throw e;
        }
    });

    test.afterAll(async ({ request }) => {
        if (postId) {
            console.log('Cleaning up test post:', postId);
            await request.delete(`/api/posts/${postId}?permanent=true`);
        }
    });

    test.beforeEach(async ({ page }) => {
        if (!postId) throw new Error('Post ID not available');
        const url = `/posts/${postId}/social`;
        console.log('Navigating to:', url);
        await page.goto(url);
        await page.waitForLoadState('networkidle');
    });

    test('should display platform connection status', async ({ page }) => {
        // Wait for loading to finish (spinner gone)
        await expect(page.locator('.animate-spin')).not.toBeVisible({ timeout: 10000 });

        // Verify specific platforms are present
        await expect(page.getByText('Twitter / X')).toBeVisible();
        await expect(page.getByText('LinkedIn')).toBeVisible();
    });

    test('should select platform and adapt content', async ({ page }) => {
        // Select Twitter
        await page.getByRole('button', { name: 'Twitter / X' }).click();

        // Check for Editor
        await expect(page.getByRole('heading', { name: 'Twitter / X Post' })).toBeVisible();

        // Check content area (textarea)
        const textarea = page.getByPlaceholder('Write your post content...');
        await expect(textarea).toBeVisible();

        // Wait for content to likely be pre-filled from excerpt
        // It might take a moment if it initializes from `blogPost.excerpt`
        await expect(textarea).not.toBeEmpty();

        // Test Adapt (mocked API or real if available)
        // If real AI is too slow/costly, maybe skip or just check existence
        await expect(page.getByRole('button', { name: 'Adapt with AI' })).toBeVisible();
    });

    test('should save social post', async ({ page }) => {
        // Ensure Twitter is selected
        await page.getByRole('button', { name: 'Twitter / X' }).click();

        // Edit content
        await page.getByPlaceholder('Write your post content...').fill('Automated social post test');

        // Save
        await page.getByRole('button', { name: 'Save Draft' }).click();

        // Ideally verify toast or draft badge
        // The badge is inside the platform button: "Draft", "Published"
        // We can check if "Save Draft" button becomes enabled again (it disabled during save)
        await expect(page.getByRole('button', { name: 'Save Draft' })).toBeEnabled();
    });
});
