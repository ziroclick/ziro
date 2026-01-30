
import { describe, it } from 'node:test';
import assert from 'node:assert';

const BASE_URL = 'http://localhost:8787/api/media';
const AUTH_TOKEN = process.env.ACCESS_TOKEN;

if (!AUTH_TOKEN) {
    console.error('❌ ACCESS_TOKEN environment variable is missing.');
    process.exit(1);
}

const headers = {
    'Authorization': `Bearer ${AUTH_TOKEN}`
};

describe('Media API (E2E)', () => {
    let uploadedMediaId: string;
    const testFileName = `test-image-${Date.now()}.png`;

    it('POST /media/upload - should upload a file', async () => {
        // Create a dummy image file (1x1 transparent pixel)
        // PNG signature: 89 50 4E 47 0D 0A 1A 0A ...
        const pngBytes = new Uint8Array([
            0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
            0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
            0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
            0x89, 0x00, 0x00, 0x00, 0x0a, 0x49, 0x44, 0x41,
            0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
            0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00,
            0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae,
            0x42, 0x60, 0x82
        ]);

        const blob = new Blob([pngBytes], { type: 'image/png' });
        const formData = new FormData();
        formData.append('file', blob, testFileName);
        formData.append('visibility', 'public');

        const res = await fetch(`${BASE_URL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`
                // Note: fetch automatically sets Content-Type to multipart/form-data with boundary
            },
            body: formData
        });

        if (res.status !== 201) {
            const err = await res.json().catch(() => ({}));
            console.error('Upload Failed:', err);
        }

        assert.strictEqual(res.status, 201);
        const body = await res.json() as any;
        assert.strictEqual(body.data.filename, testFileName);
        assert.strictEqual(body.data.mimeType, 'image/png');
        assert.ok(body.data.url);

        uploadedMediaId = body.data.id;
    });

    it('GET /media - should list uploaded media', async () => {
        const res = await fetch(`${BASE_URL}?mimeType=image/png`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;

        const found = body.data.some((m: any) => m.id === uploadedMediaId);
        assert.ok(found, 'Uploaded media should be in the list');
    });

    it('GET /media/:id - should get media details', async () => {
        assert.ok(uploadedMediaId);
        const res = await fetch(`${BASE_URL}/${uploadedMediaId}`, { headers });
        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.strictEqual(body.data.id, uploadedMediaId);
        assert.strictEqual(body.data.filename, testFileName);
    });

    it('PUT /media/:id - should update media metadata', async () => {
        assert.ok(uploadedMediaId);
        const updatePayload = {
            alt: 'Test Alt Text',
            caption: 'Test Caption'
        };

        const res = await fetch(`${BASE_URL}/${uploadedMediaId}`, {
            method: 'PUT',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(updatePayload)
        });

        assert.strictEqual(res.status, 200);
        const body = await res.json() as any;
        assert.strictEqual(body.data.alt, 'Test Alt Text');
        assert.strictEqual(body.data.caption, 'Test Caption');
    });

    it('DELETE /media/:id - should delete media', async () => {
        assert.ok(uploadedMediaId);
        const res = await fetch(`${BASE_URL}/${uploadedMediaId}`, {
            method: 'DELETE',
            headers
        });

        assert.strictEqual(res.status, 200);

        // Verify Gone
        const checkRes = await fetch(`${BASE_URL}/${uploadedMediaId}`, { headers });
        assert.strictEqual(checkRes.status, 404);
    });
});
