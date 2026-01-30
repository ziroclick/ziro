import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/products';
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ACCESS_TOKEN environment variable is missing.');
    process.exit(1);
}

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Products API', () => {
    let createdProductId: string;
    const productTitle = `Test Product ${Date.now()}`;
    const productSku = `SKU-${Date.now()}`;

    it('POST /products - should create a new simple product', async () => {
        const payload = {
            title: productTitle,
            type: 'product',
            status: 'published',
            price: 100, // Product Data
            sku: productSku,
            manageStock: true,
            stockQuantity: 5,
            productType: 'simple'
        };

        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        const body = await res.json() as any;

        if (res.status !== 201) {
            console.error('Create Product Failed:', body);
        }

        assert.strictEqual(res.status, 201);
        assert.strictEqual(body.data.title, productTitle);
        // Helper check logic: API response format might differ slightly for "product" key
        assert.strictEqual(body.data.product.price, 100);
        assert.strictEqual(body.data.product.sku, productSku);

        createdProductId = body.data.id;
    });

    it('GET /products/:id - should get product details', async () => {
        assert.ok(createdProductId, 'No created product ID');
        const res = await fetch(`${BASE_URL}/${createdProductId}`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        // Check joined data
        assert.strictEqual(body.data.title, productTitle);
        assert.strictEqual(body.data.product.price, 100);
    });

    it('PUT /products/:id - should update product price and sale status', async () => {
        assert.ok(createdProductId, 'No created product ID');
        const updatePayload = {
            price: 120,
            salePrice: 90, // On sale
            title: `${productTitle} Deal`
        };

        const res = await fetch(`${BASE_URL}/${createdProductId}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(updatePayload)
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        assert.strictEqual(body.data.title, `${productTitle} Deal`);
        assert.strictEqual(body.data.product.price, 120);
        assert.strictEqual(body.data.product.salePrice, 90);
    });

    it('GET /products - should filter by onSale', async () => {
        const res = await fetch(`${BASE_URL}?onSale=true`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        const found = body.data.some((p: any) => p.id === createdProductId);
        assert.ok(found, 'Should find product in on-sale list');
    });

    it('POST /products/:id/stock - should update stock', async () => {
        assert.ok(createdProductId, 'No created product ID');
        const payload = {
            action: 'add',
            quantity: 10
        };

        const res = await fetch(`${BASE_URL}/${createdProductId}/stock`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        // Initial was 5, added 10 -> 15
        assert.strictEqual(body.data.newQuantity, 15);
    });

    it('GET /products/filters - should get filter options', async () => {
        const res = await fetch(`${BASE_URL}/filters`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.ok(Array.isArray(body.data.stockStatuses));
        assert.ok(Array.isArray(body.data.productTypes));
    });

    it('DELETE /products/:id - should permanently delete product', async () => {
        assert.ok(createdProductId, 'No created product ID');
        const res = await fetch(`${BASE_URL}/${createdProductId}?permanent=true`, {
            method: 'DELETE',
            headers
        });

        assert.strictEqual(res.status, 200);

        // Validate 404
        const check = await fetch(`${BASE_URL}/${createdProductId}`, { headers });
        assert.strictEqual(check.status, 404);
    });
});
