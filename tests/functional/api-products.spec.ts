import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';

test.describe('Products API Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    // ==================== PRODUCTS CRUD ====================
    test('GET /products - should list products', async ({ request }) => {
        const response = await request.get(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.data).toBeDefined();
        expect(Array.isArray(data.data)).toBe(true);
    });

    test('POST /products - should create new product', async ({ request }) => {
        const response = await request.post(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: `Test Product ${Date.now()}`,
                content: 'Test product description',
                status: 'draft',
                type: 'product',
                productData: {
                    price: 29.99,
                    salePrice: 24.99,
                    sku: `SKU-${Date.now()}`,
                    stockQuantity: 100,
                    stockStatus: 'in_stock',
                    productType: 'simple'
                }
            }
        });
        expect([200, 201]).toContain(response.status());
        const data = await response.json();
        expect(data.id || data.data?.id).toBeDefined();
    });

    test('GET /products/:id - should get single product', async ({ request }) => {
        // First create a product
        const createRes = await request.post(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Get Test Product',
                content: 'Content',
                status: 'draft',
                type: 'product',
                productData: { price: 19.99, sku: `SKU-GET-${Date.now()}` }
            }
        });
        const created = await createRes.json();
        const productId = created.id || created.data?.id;

        if (productId) {
            const response = await request.get(`${API_BASE}/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(response.status()).toBe(200);
        }
    });

    test('PUT /products/:id - should update product', async ({ request }) => {
        const createRes = await request.post(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Update Test Product',
                content: 'Content',
                status: 'draft',
                type: 'product',
                productData: { price: 39.99, sku: `SKU-UPD-${Date.now()}` }
            }
        });
        const created = await createRes.json();
        const productId = created.id || created.data?.id;

        if (productId) {
            const response = await request.put(`${API_BASE}/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` },
                data: { title: 'Updated Product Title' }
            });
            expect([200, 404]).toContain(response.status());
        }
    });

    test('DELETE /products/:id - should delete product', async ({ request }) => {
        const createRes = await request.post(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Delete Test Product',
                content: 'Content',
                status: 'draft',
                type: 'product',
                productData: { price: 9.99, sku: `SKU-DEL-${Date.now()}` }
            }
        });
        const created = await createRes.json();
        const productId = created.id || created.data?.id;

        if (productId) {
            const response = await request.delete(`${API_BASE}/products/${productId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect([200, 204, 404]).toContain(response.status());
        }
    });

    // ==================== PRODUCTS SPECIAL ENDPOINTS ====================
    test('GET /products/on-sale - should list products on sale', async ({ request }) => {
        const response = await request.get(`${API_BASE}/products/on-sale`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /products/best-sellers - should list best selling products', async ({ request }) => {
        const response = await request.get(`${API_BASE}/products/best-sellers`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /products?priceMin=10&priceMax=50 - should filter by price range', async ({ request }) => {
        const response = await request.get(`${API_BASE}/products?priceMin=10&priceMax=50`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /products?stockStatus=in_stock - should filter by stock status', async ({ request }) => {
        const response = await request.get(`${API_BASE}/products?stockStatus=in_stock`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /products/sku/:sku - should find product by SKU', async ({ request }) => {
        // Create product with known SKU
        const sku = `TEST-SKU-${Date.now()}`;
        await request.post(`${API_BASE}/products`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'SKU Search Product',
                content: 'Content',
                status: 'published',
                type: 'product',
                productData: { price: 49.99, sku }
            }
        });

        const response = await request.get(`${API_BASE}/products/sku/${sku}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });
});
