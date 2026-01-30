/**
 * ZIRO Subdomain Router Worker
 * 
 * Routes wildcard subdomains (*.ziro.click) to the web app.
 * Reserved subdomains (www, admin, api) are excluded via route configuration.
 */

export default {
    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);
        const hostname = url.hostname;

        // Extract subdomain
        const subdomain = hostname.replace('.ziro.click', '');

        // Reserved subdomains - passthrough to origin (Pages handles these)
        const reserved = ['www', 'admin', 'api', 'mail', 'ftp', ''];
        if (reserved.includes(subdomain) || hostname === 'ziro.click') {
            // Let Cloudflare handle this request normally (goes to Pages)
            return fetch(request);
        }

        // Build target URL
        const targetUrl = new URL(request.url);
        targetUrl.hostname = 'ziro-web-abv.pages.dev';

        // Create headers with tenant info
        const headers = new Headers(request.headers);
        headers.set('X-Tenant-Subdomain', subdomain);
        headers.set('X-Original-Host', hostname);

        try {
            const response = await fetch(targetUrl.toString(), {
                method: request.method,
                headers: headers,
                body: request.body,
                redirect: 'follow',
            });

            // Return the response with modified headers
            const newResponse = new Response(response.body, response);
            newResponse.headers.set('X-Served-By', 'ziro-subdomain-router');

            return newResponse;
        } catch {
            return new Response('Service Unavailable', { status: 503 });
        }
    },
};
