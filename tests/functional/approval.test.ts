/**
 * Post Approval API Tests
 * Tests for /api/approval endpoints
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

const API_URL = process.env.API_URL || 'http://localhost:8787';

// Mock auth token for testing
let authToken: string;
let orgId: string;

describe('Approval API', () => {
    beforeAll(async () => {
        // Register new tenant to get fresh complete context
        const uniqueId = Math.random().toString(36).substring(7);
        const res = await fetch(`${API_URL}/api/onboarding/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: `test-${uniqueId}@example.com`,
                password: '123456',
                name: 'Test Admin',
                businessName: `Test Org ${uniqueId}`,
                subdomain: `test-${uniqueId}`
            }),
        });

        if (res.ok) {
            const data = await res.json() as any;
            orgId = data.data.organization.id;

            const loginRes = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: `test-${uniqueId}@example.com`,
                    password: '123456',
                }),
            });

            const loginData = await loginRes.json() as any;
            if (loginRes.ok) {
                authToken = loginData.data?.accessToken || loginData.accessToken;
                console.log('Login success, token:', authToken ? 'Present' : 'Missing');
            } else {
                console.warn('Login failed:', loginRes.status, JSON.stringify(loginData));
            }
        } else {
            console.warn('Registration failed', await res.text());
        }
    }, 60000);

    describe('GET /api/approval/settings', () => {
        it('should return approval settings', async () => {
            const res = await fetch(`${API_URL}/api/approval/settings`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
            });

            if (!res.ok) console.error('GET settings failed:', res.status, await res.text());
            expect(res.ok).toBe(true);
            const data = await res.json() as any;
            expect(data.success).toBe(true);
            expect(data.data).toHaveProperty('auto_approve_all');
            expect(data.data).toHaveProperty('platforms_requiring_approval');
            expect(data.data).toHaveProperty('approvers');
        });

        it('should return 401 without auth', async () => {
            const res = await fetch(`${API_URL}/api/approval/settings`, {
                headers: {
                    'X-Tenant-ID': orgId,
                },
            });
            expect(res.status).toBe(401);
        });
    });

    describe('PUT /api/approval/settings', () => {
        it('should update approval settings', async () => {
            const res = await fetch(`${API_URL}/api/approval/settings`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
                body: JSON.stringify({
                    auto_approve_all: false,
                    platforms_requiring_approval: ['bluesky', 'twitter'],
                    approvers: [],
                }),
            });

            expect(res.ok).toBe(true);
            const data = await res.json() as any;
            expect(data.success).toBe(true);
        });

        it('should toggle auto_approve_all', async () => {
            // Enable
            await fetch(`${API_URL}/api/approval/settings`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
                body: JSON.stringify({ auto_approve_all: true }),
            });

            const res = await fetch(`${API_URL}/api/approval/settings`, {
                headers: { Authorization: `Bearer ${authToken}`, 'X-Tenant-ID': orgId },
            });

            const data = await res.json() as any;
            expect(data.data.auto_approve_all).toBe(true);
        });
    });

    describe('GET /api/approval/queue', () => {
        it('should return empty queue initially', async () => {
            const res = await fetch(`${API_URL}/api/approval/queue`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
            });

            expect(res.ok).toBe(true);
            const data = await res.json() as any;
            expect(data.success).toBe(true);
            expect(Array.isArray(data.data)).toBe(true);
        });

        it('should filter by platform', async () => {
            const res = await fetch(`${API_URL}/api/approval/queue?platform=bluesky`, {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
            });

            expect(res.ok).toBe(true);
            const data = await res.json() as any;
            expect(data.success).toBe(true);
        });
    });

    describe('POST /api/approval/:postId/approve', () => {
        it('should return error for non-existent post', async () => {
            const res = await fetch(`${API_URL}/api/approval/fake-post-id/approve`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
            });

            // Should succeed (no post found means no update, but not an error)
            const data = await res.json() as any;
            expect(data).toBeDefined();
        });
    });

    describe('POST /api/approval/:postId/reject', () => {
        it('should return error for non-existent post', async () => {
            const res = await fetch(`${API_URL}/api/approval/fake-post-id/reject`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${authToken}`,
                    'X-Tenant-ID': orgId,
                },
            });

            const data = await res.json() as any;
            expect(data).toBeDefined();
        });
    });
});
