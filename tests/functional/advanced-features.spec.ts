import { test, expect } from '@playwright/test';

test.describe('Advanced Features', () => {
    let postId: string;
    let localeId: string;

    test.beforeEach(async ({ request }) => {
        // Authenticate
        const login = await request.post('http://localhost:8787/api/auth/login', {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        expect(login.ok()).toBeTruthy();
        const { data: { accessToken: token } } = await login.json();

        // Create a post for testing
        const postRes = await request.post('http://localhost:8787/api/posts', {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Original Post',
                content: [],
                status: 'published'
            }
        });
        expect(postRes.ok()).toBeTruthy();
        const postData = await postRes.json();
        postId = postData.data.id;
    });

    test('Revisions Workflow', async ({ request }) => {
        // Authenticate
        const login = await request.post('http://localhost:8787/api/auth/login', {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const { data: { accessToken: token } } = await login.json();

        // 1. Update post to create revision
        const updateRes = await request.put(`http://localhost:8787/api/posts/${postId}`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Updated Post Title',
                content: []
            }
        });
        expect(updateRes.ok()).toBeTruthy();

        // 2. List revisions
        const revListRes = await request.get(`http://localhost:8787/api/posts/${postId}/revisions`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(revListRes.ok()).toBeTruthy();
        const revList = await revListRes.json();
        expect(revList.data.length).toBeGreaterThan(0);
        const revisionId = revList.data[0].id;

        // 3. Restore revision
        const restoreRes = await request.post(`http://localhost:8787/api/posts/${postId}/revisions/${revisionId}/restore`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(restoreRes.ok()).toBeTruthy();

        // Verify title is back to original
        const getRes = await request.get(`http://localhost:8787/api/posts/${postId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const post = await getRes.json();
        expect(post.data.title).toBe('Original Post');
    });

    test('Translations Workflow', async ({ request }) => {
        // Authenticate
        const login = await request.post('http://localhost:8787/api/auth/login', {
            data: { email: 'admin@ziro.local', password: 'admin123' }
        });
        const { data: { accessToken: token } } = await login.json();

        // 1. Create a new locale (Spanish)
        // Check if exists first to avoid error
        const localesRes = await request.get('http://localhost:8787/api/locales', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const locales = await localesRes.json();
        const esLocale = locales.data.find((l: any) => l.code === 'es');

        if (!esLocale) {
            const createLocaleRes = await request.post('http://localhost:8787/api/locales', {
                headers: { Authorization: `Bearer ${token}` },
                data: {
                    code: 'es',
                    name: 'Spanish',
                    nativeName: 'Español',
                    flag: '🇪🇸',
                    direction: 'ltr',
                    enabled: true
                }
            });
            expect(createLocaleRes.ok()).toBeTruthy();
            const localeData = await createLocaleRes.json();
            localeId = localeData.data.id;
        } else {
            localeId = esLocale.id;
        }

        // 2. Create a "translated" post
        const transPostRes = await request.post('http://localhost:8787/api/posts', {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                title: 'Post en Español',
                content: [],
                status: 'published'
            }
        });
        expect(transPostRes.ok()).toBeTruthy();
        const transPostData = await transPostRes.json();
        const translatedPostId = transPostData.data.id;

        // 3. Link translation
        const linkRes = await request.post(`http://localhost:8787/api/posts/${postId}/translations`, {
            headers: { Authorization: `Bearer ${token}` },
            data: {
                localeId: localeId,
                translatedPostId: translatedPostId
            }
        });
        expect(linkRes.ok()).toBeTruthy();

        // 4. Verify translation link
        const getTransRes = await request.get(`http://localhost:8787/api/posts/${postId}/translations`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        expect(getTransRes.ok()).toBeTruthy();
        const translations = await getTransRes.json();
        expect(translations.data).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    localeId: localeId,
                    translatedPostId: translatedPostId
                })
            ])
        );
    });
});
