import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Posts Management', () => {

  // Mock API responses for testing
  const mockPosts = [
    { id: '1', title: 'Climate Change 2024', excerpt: 'Overview of global warming trends', content: '...', status: 'published', created_at: '2024-01-01', updated_at: '2024-01-01', author_id: 'a1', category_id: 'c1', featured_image: '/media/climate.jpg', slug: 'climate-change-2024' },
    { id: '2', title: 'Draft Post', excerpt: 'This is a draft', content: '...', status: 'draft', created_at: '2024-01-02', updated_at: '2024-01-02', author_id: 'a1', category_id: 'c2', featured_image: '/media/draft.jpg', slug: 'draft-post' },
    { id: '3', title: 'Scheduled Post', excerpt: 'Coming soon', content: '...', status: 'scheduled', created_at: '2024-01-03', updated_at: '2024-01-03', author_id: 'a2', category_id: 'c3', featured_image: '/media/scheduled.jpg', slug: 'scheduled-post' },
    { id: '4', title: 'Archived Post', excerpt: 'Old content', content: '...', status: 'archived', created_at: '2024-01-04', updated_at: '2024-01-04', author_id: 'a3', category_id: 'c4', featured_image: '/media/archived.jpg', slug: 'archived-post' },
  ];

  // Mock API responses for search and filter
  const mockSearchResults = [mockPosts[0]];
  const mockDraftResults = [mockPosts[1]];
  const mockPublishedResults = [mockPosts[0], mockPosts[2]];

  test.use({ storageState: 'auth.json' });

  test.beforeEach(async ({ page }) => {
    // Mock API responses
    await page.route('**/api/posts', async route => {
      const response = await route.fetch();
      const json = await response.json();
      return route.fulfill({
        status: 200,
        json: json,
      });
    });

    await page.route('**/api/posts/search', async route => {
      const url = route.request().url();
      const searchQuery = new URL(url).searchParams.get('q');
      if (searchQuery === 'climate') {
        const mockResponse = { data: mockSearchResults };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts },
      });
    });

    await page.route('**/api/posts?status=', async route => {
      const url = route.request().url();
      const status = new URL(url).searchParams.get('status');
      if (status === 'draft') {
        const mockResponse = { data: mockDraftResults };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (status === 'published') {
        const mockResponse = { data: mockPublishedResults };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      if (id === '2') {
        const mockResponse = { data: mockPosts[1] };
        return route.fulfill({
          status: 200,
          json: mockResponse,
        });
      }
      return route.fulfill({
        status: 200,
        json: { data: mockPosts[0] },
      });
    });

    await page.route('**/api/posts/:id', async route => {
      const url = route.request().url();
      const id = new URL(url).pathname.split('/').pop();
      if (id === '1') {
        const mockResponse = { data: mockPosts[0] };
        return route.fulfill({
          status: 200,
          json: mockResponse,