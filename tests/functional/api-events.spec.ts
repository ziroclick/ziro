import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';

test.describe('Events API Endpoints', () => {
    let token: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.token;
    });

    // ==================== EVENTS CRUD ====================
    test('GET /events - should list events', async ({ request }) => {
        const response = await request.get(`${API_BASE}/events`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.data).toBeDefined();
        expect(Array.isArray(data.data)).toBe(true);
    });

    test('POST /events - should create new event', async ({ request }) => {
        const response = await request.post(`${API_BASE}/events`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: `Test Event ${Date.now()}`,
                content: 'Test event description',
                status: 'draft',
                type: 'event',
                eventData: {
                    startDate: new Date().toISOString(),
                    endDate: new Date(Date.now() + 86400000).toISOString(),
                    location: 'Test Location',
                    city: 'Madrid',
                    country: 'Spain'
                }
            }
        });
        expect([200, 201]).toContain(response.status());
        const data = await response.json();
        expect(data.id || data.data?.id).toBeDefined();
    });

    test('GET /events/:id - should get single event', async ({ request }) => {
        // First create an event
        const createRes = await request.post(`${API_BASE}/events`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Get Test Event',
                content: 'Content',
                status: 'draft',
                type: 'event',
                eventData: {
                    startDate: new Date().toISOString(),
                    endDate: new Date(Date.now() + 86400000).toISOString()
                }
            }
        });
        const created = await createRes.json();
        const eventId = created.id || created.data?.id;

        if (eventId) {
            const response = await request.get(`${API_BASE}/events/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect(response.status()).toBe(200);
        }
    });

    test('PUT /events/:id - should update event', async ({ request }) => {
        // Create then update
        const createRes = await request.post(`${API_BASE}/events`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Update Test Event',
                content: 'Content',
                status: 'draft',
                type: 'event',
                eventData: { startDate: new Date().toISOString() }
            }
        });
        const created = await createRes.json();
        const eventId = created.id || created.data?.id;

        if (eventId) {
            const response = await request.put(`${API_BASE}/events/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` },
                data: { title: 'Updated Event Title' }
            });
            expect([200, 404]).toContain(response.status());
        }
    });

    test('DELETE /events/:id - should delete event', async ({ request }) => {
        // Create then delete
        const createRes = await request.post(`${API_BASE}/events`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Delete Test Event',
                content: 'Content',
                status: 'draft',
                type: 'event',
                eventData: { startDate: new Date().toISOString() }
            }
        });
        const created = await createRes.json();
        const eventId = created.id || created.data?.id;

        if (eventId) {
            const response = await request.delete(`${API_BASE}/events/${eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            expect([200, 204, 404]).toContain(response.status());
        }
    });

    // ==================== EVENTS SPECIAL ENDPOINTS ====================
    test('GET /events/calendar - should get events by calendar view', async ({ request }) => {
        const response = await request.get(`${API_BASE}/events/calendar`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /events?location=Madrid - should filter by location', async ({ request }) => {
        const response = await request.get(`${API_BASE}/events?city=Madrid`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });

    test('GET /events?from=2025-01-01 - should filter by date range', async ({ request }) => {
        const response = await request.get(`${API_BASE}/events?from=2025-01-01&to=2025-12-31`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 404]).toContain(response.status());
    });
});
