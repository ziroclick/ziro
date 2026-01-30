import { test, expect } from '@playwright/test';

// Support both local and Cloudflare testing
const API_BASE = process.env.API_URL || 'http://localhost:8787/api';

test.describe('Forms API Endpoints', () => {
    let token: string;
    let createdFormId: string;

    test.beforeAll(async ({ request }) => {
        const loginRes = await request.post(`${API_BASE}/auth/login`, {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const data = await loginRes.json();
        token = data.data?.accessToken || data.accessToken;
    });

    // ==================== FORMS CRUD ====================
    test('GET /forms - should list forms', async ({ request }) => {
        const response = await request.get(`${API_BASE}/forms`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(Array.isArray(data.data)).toBe(true);
    });

    test('POST /forms - should create new form', async ({ request }) => {
        const response = await request.post(`${API_BASE}/forms`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                name: `Test Form ${Date.now()}`,
                description: 'E2E test form',
                fields: [
                    { name: 'name', type: 'text', label: 'Name', required: true },
                    { name: 'email', type: 'email', label: 'Email', required: true },
                    { name: 'message', type: 'textarea', label: 'Message', required: false }
                ],
                settings: {
                    submitButton: 'Send Message',
                    successMessage: 'Thank you!'
                },
                status: 'active'
            }
        });
        expect([200, 201]).toContain(response.status());
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.data.id).toBeDefined();
        createdFormId = data.data.id;
    });

    test('GET /forms/:id - should get single form', async ({ request }) => {
        // First create a form if we don't have one
        if (!createdFormId) {
            const createRes = await request.post(`${API_BASE}/forms`, {
                headers: { Authorization: `Bearer ${token}` },
                data: {
                    name: 'Get Test Form',
                    status: 'draft',
                    fields: []
                }
            });
            const created = await createRes.json();
            createdFormId = created.data?.id;
        }

        const response = await request.get(`${API_BASE}/forms/${createdFormId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.data.id).toBe(createdFormId);
    });

    test('PUT /forms/:id - should update form', async ({ request }) => {
        if (!createdFormId) {
            test.skip();
            return;
        }

        const response = await request.put(`${API_BASE}/forms/${createdFormId}`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                name: 'Updated Form Name',
                description: 'Updated description'
            }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.data.name).toBe('Updated Form Name');
    });

    // ==================== FORM SUBMISSIONS ====================
    test('POST /forms/:id/submit - should accept form submission', async ({ request }) => {
        // Create an active form first
        const createRes = await request.post(`${API_BASE}/forms`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                name: 'Submission Test Form',
                fields: [{ name: 'email', type: 'email', required: true }],
                status: 'active'
            }
        });
        const form = await createRes.json();
        const formId = form.data?.id;

        if (!formId) {
            test.skip();
            return;
        }

        const response = await request.post(`${API_BASE}/forms/${formId}/submit`, {
            data: {
                email: 'test@example.com',
                name: 'Test User'
            }
        });
        expect([200, 201]).toContain(response.status());
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.submissionId).toBeDefined();
    });

    test('GET /forms/:id/submissions - should list submissions', async ({ request }) => {
        // Get first form
        const listRes = await request.get(`${API_BASE}/forms`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const forms = await listRes.json();
        const formId = forms.data?.[0]?.id;

        if (!formId) {
            test.skip();
            return;
        }

        const response = await request.get(`${API_BASE}/forms/${formId}/submissions`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(response.status()).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(Array.isArray(data.data)).toBe(true);
    });

    test('DELETE /forms/:id - should delete form', async ({ request }) => {
        // Create a form to delete
        const createRes = await request.post(`${API_BASE}/forms`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                name: 'Form to Delete',
                fields: [],
                status: 'draft'
            }
        });
        const created = await createRes.json();
        const formId = created.data?.id;

        if (!formId) {
            test.skip();
            return;
        }

        const response = await request.delete(`${API_BASE}/forms/${formId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 204]).toContain(response.status());
    });
});
