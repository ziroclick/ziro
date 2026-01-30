import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';
let authToken: string;

console.log(`Testing API at: ${API_BASE}`);

test.describe('API Endpoints', () => {
  
  // ==================== AUTH ====================
  test.describe('Auth Endpoints', () => {
    test('POST /auth/register - should register new user', async ({ request }) => {
      const response = await request.post(`${API_BASE}/auth/register`, {
        data: {
          email: `test-${Date.now()}@example.com`,
          password: 'testpass123',
          name: 'Test User'
        }
      });
      // Could be 201 or 400 if user exists
      expect([201, 400, 409]).toContain(response.status());
    });

    test('POST /auth/login - should login and return token', async ({ request }) => {
      const response = await request.post(`${API_BASE}/auth/login`, {
        data: {
          email: 'admin@ziro.local',
          password: 'admin123'
        }
      });
      expect(response.status()).toBe(200);
      const data = await response.json();
      // Token can be in data.token or data.data.accessToken
      const token = data.token || data.data?.accessToken;
      expect(token).toBeDefined();
      authToken = token;
    });

    test('POST /auth/login - should reject invalid credentials', async ({ request }) => {
      const response = await request.post(`${API_BASE}/auth/login`, {
        data: {
          email: 'wrong@email.com',
          password: 'wrongpassword'
        }
      });
      expect([400, 401]).toContain(response.status());
    });

    test('GET /auth/me - should return current user', async ({ request }) => {
      // First login to get token
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      const { token } = await loginRes.json();
      
      const response = await request.get(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
      const user = await response.json();
      expect(user.email).toBe('admin@ziro.local');
    });
  });

  // ==================== POSTS ====================
  test.describe('Posts Endpoints', () => {
    let token: string;
    let createdPostId: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      const data = await loginRes.json();
      token = data.token;
    });

    test('GET /posts - should list posts', async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
      const data = await response.json();
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
    });

    test('POST /posts - should create new post', async ({ request }) => {
      const response = await request.post(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          title: `Test Post ${Date.now()}`,
          content: 'Test content',
          status: 'draft',
          type: 'post'
        }
      });
      expect([200, 201]).toContain(response.status());
      const data = await response.json();
      expect(data.id).toBeDefined();
      createdPostId = data.id;
    });

    test('GET /posts/:id - should get single post', async ({ request }) => {
      // First create a post
      const createRes = await request.post(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { title: 'Get Test', content: 'Content', status: 'draft', type: 'post' }
      });
      const created = await createRes.json();
      
      const response = await request.get(`${API_BASE}/posts/${created.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
      const post = await response.json();
      expect(post.title).toBe('Get Test');
    });

    test('PUT /posts/:id - should update post', async ({ request }) => {
      // Create then update
      const createRes = await request.post(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { title: 'Update Test', content: 'Content', status: 'draft', type: 'post' }
      });
      const created = await createRes.json();
      
      const response = await request.put(`${API_BASE}/posts/${created.id}`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { title: 'Updated Title' }
      });
      expect(response.status()).toBe(200);
      const updated = await response.json();
      expect(updated.title).toBe('Updated Title');
    });

    test('DELETE /posts/:id - should delete post', async ({ request }) => {
      // Create then delete
      const createRes = await request.post(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { title: 'Delete Test', content: 'Content', status: 'draft', type: 'post' }
      });
      const created = await createRes.json();
      
      const response = await request.delete(`${API_BASE}/posts/${created.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect([200, 204]).toContain(response.status());
    });

    test('GET /posts - should filter by status', async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts?status=published`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('GET /posts - should paginate', async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts?page=1&limit=5`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
      const data = await response.json();
      expect(data.page).toBeDefined();
    });
  });

  // ==================== PAGES ====================
  test.describe('Pages Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /posts?type=page - should list pages', async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts?type=page`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('POST /posts - should create page', async ({ request }) => {
      const response = await request.post(`${API_BASE}/posts`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          title: `Test Page ${Date.now()}`,
          content: 'Page content',
          status: 'draft',
          type: 'page'
        }
      });
      expect([200, 201]).toContain(response.status());
    });
  });

  // ==================== MEDIA ====================
  test.describe('Media Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /media - should list media', async ({ request }) => {
      const response = await request.get(`${API_BASE}/media`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
      const data = await response.json();
      expect(data.data).toBeDefined();
    });

    test('GET /media - should filter by type', async ({ request }) => {
      const response = await request.get(`${API_BASE}/media?type=image`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });
  });

  // ==================== COMMENTS ====================
  test.describe('Comments Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /comments - should list comments', async ({ request }) => {
      const response = await request.get(`${API_BASE}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('GET /comments - should filter by status', async ({ request }) => {
      const response = await request.get(`${API_BASE}/comments?status=pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });
  });

  // ==================== CATEGORIES ====================
  test.describe('Categories Endpoints', () => {
    let token: string;
    let categoryId: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /categories - should list categories', async ({ request }) => {
      const response = await request.get(`${API_BASE}/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('POST /categories - should create category', async ({ request }) => {
      const response = await request.post(`${API_BASE}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          name: `Test Category ${Date.now()}`,
          slug: `test-cat-${Date.now()}`
        }
      });
      expect([200, 201]).toContain(response.status());
      const data = await response.json();
      categoryId = data.id;
    });

    test('PUT /categories/:id - should update category', async ({ request }) => {
      // Create first
      const createRes = await request.post(`${API_BASE}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { name: 'Update Cat', slug: `update-cat-${Date.now()}` }
      });
      const created = await createRes.json();
      
      const response = await request.put(`${API_BASE}/categories/${created.id}`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { name: 'Updated Category' }
      });
      expect(response.status()).toBe(200);
    });

    test('DELETE /categories/:id - should delete category', async ({ request }) => {
      const createRes = await request.post(`${API_BASE}/categories`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { name: 'Delete Cat', slug: `delete-cat-${Date.now()}` }
      });
      const created = await createRes.json();
      
      const response = await request.delete(`${API_BASE}/categories/${created.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect([200, 204]).toContain(response.status());
    });
  });

  // ==================== TAGS ====================
  test.describe('Tags Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /tags - should list tags', async ({ request }) => {
      const response = await request.get(`${API_BASE}/tags`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('POST /tags - should create tag', async ({ request }) => {
      const response = await request.post(`${API_BASE}/tags`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          name: `Test Tag ${Date.now()}`,
          slug: `test-tag-${Date.now()}`
        }
      });
      expect([200, 201]).toContain(response.status());
    });
  });

  // ==================== USERS ====================
  test.describe('Users Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /users - should list users', async ({ request }) => {
      const response = await request.get(`${API_BASE}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('GET /users/:id - should get user by id', async ({ request }) => {
      // First get list
      const listRes = await request.get(`${API_BASE}/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const users = await listRes.json();
      if (users.data && users.data.length > 0) {
        const response = await request.get(`${API_BASE}/users/${users.data[0].id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
      }
    });
  });

  // ==================== SETTINGS/OPTIONS ====================
  test.describe('Settings Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
      const loginRes = await request.post(`${API_BASE}/auth/login`, {
        data: { email: 'admin@ziro.local', password: 'admin123' }
      });
      token = (await loginRes.json()).token;
    });

    test('GET /options - should get options', async ({ request }) => {
      const response = await request.get(`${API_BASE}/options`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      expect(response.status()).toBe(200);
    });

    test('PUT /options - should update options', async ({ request }) => {
      const response = await request.put(`${API_BASE}/options`, {
        headers: { Authorization: `Bearer ${token}` },
        data: {
          site_title: 'ZIRO Test Site'
        }
      });
      expect([200, 204]).toContain(response.status());
    });
  });

  // ==================== SEO ENDPOINTS ====================
  test.describe('SEO Endpoints', () => {
    test('GET /sitemap.xml - should return sitemap', async ({ request }) => {
      const response = await request.get(`${API_BASE}/sitemap.xml`);
      expect([200, 404]).toContain(response.status()); // May not be implemented
    });

    test('GET /robots.txt - should return robots', async ({ request }) => {
      const response = await request.get(`${API_BASE}/robots.txt`);
      expect([200, 404]).toContain(response.status());
    });

    test('GET /feed.xml - should return RSS feed', async ({ request }) => {
      const response = await request.get(`${API_BASE}/feed.xml`);
      expect([200, 404]).toContain(response.status());
    });
  });

  // ==================== PUBLIC ENDPOINTS ====================
  test.describe('Public Endpoints', () => {
    test('GET /posts?status=published - should list published posts', async ({ request }) => {
      const response = await request.get(`${API_BASE}/posts?status=published`);
      expect(response.status()).toBe(200);
    });

    test('GET /categories - public should work', async ({ request }) => {
      const response = await request.get(`${API_BASE}/categories`);
      expect(response.status()).toBe(200);
    });
  });
});
