async function run() {
    // 1. Login
    const loginRes = await fetch('http://localhost:8787/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@ziro.local', password: 'admin123' })
    });

    if (!loginRes.ok) {
        console.error('Login failed:', await loginRes.text());
        return;
    }

    const { data: { accessToken: token } } = await loginRes.json();
    console.log('Login successful, token obtained.');

    // 2. Create Post
    const postRes = await fetch('http://localhost:8787/api/posts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            title: 'Debug Post',
            content: [],
            status: 'published'
        })
    });

    console.log('Create Post Status:', postRes.status);
    console.log('Create Post Response:', await postRes.text());
}

run().catch(console.error);
