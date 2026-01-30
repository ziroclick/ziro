/**
 * ZIRO CMS - Stripe Service
 * 
 * Handles Stripe integration for SaaS billing:
 * - Checkout session creation
 * - Customer portal
 * - Webhook verification
 */


// Stripe API base URL
const STRIPE_API_BASE = 'https://api.stripe.com/v1';

// Pricing plans configuration
export const PLANS = {
    starter: {
        name: 'Starter',
        price: 1900, // $19.00 in cents
        priceId: 'price_starter', // Replace with actual Stripe price ID
        features: ['1 Workspace', '5 Social Accounts', '100 Posts/month', 'Basic Analytics'],
    },
    pro: {
        name: 'Pro',
        price: 4900, // $49.00
        priceId: 'price_pro',
        features: ['3 Workspaces', '15 Social Accounts', 'Unlimited Posts', 'Advanced Analytics', 'AI Adaptation'],
    },
    business: {
        name: 'Business',
        price: 6900, // $69.00
        priceId: 'price_business',
        features: ['10 Workspaces', '50 Social Accounts', 'Unlimited Posts', 'Premium Analytics', 'AI Adaptation', 'Custom Domain'],
    },
    agency: {
        name: 'Agency',
        price: 10800, // $108.00
        priceId: 'price_agency',
        features: ['Unlimited Workspaces', 'Unlimited Social Accounts', 'Unlimited Posts', 'White Label', 'Priority Support', 'Custom Domain', 'API Access'],
    },
} as const;

export type PlanType = keyof typeof PLANS;


interface CreateCheckoutOptions {
    plan: PlanType;
    customerEmail?: string;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
}

interface CheckoutSession {
    id: string;
    url: string;
    customer: string;
    customer_email?: string;
    subscription?: string;
    metadata?: Record<string, string>;
}

interface StripeWebhookEvent {
    id: string;
    type: string;
    data: {
        object: Record<string, unknown>;
    };
}

/**
 * Make Stripe API request
 */
async function stripeRequest<T>(
    secretKey: string,
    endpoint: string,
    method: 'GET' | 'POST' = 'POST',
    body?: Record<string, unknown>
): Promise<T> {
    const url = `${STRIPE_API_BASE}${endpoint}`;

    const headers: HeadersInit = {
        'Authorization': `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
    };

    const options: RequestInit = {
        method,
        headers,
    };

    if (body && method === 'POST') {
        // Convert object to URL-encoded form data
        const formBody = new URLSearchParams();
        flattenObject(body, formBody);
        options.body = formBody.toString();
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const error = await response.json() as { error?: { message?: string } };
        throw new Error(error.error?.message || `Stripe API error: ${response.status}`);
    }

    return response.json() as T;
}

/**
 * Flatten nested object for URL-encoded form data
 */
function flattenObject(obj: Record<string, unknown>, params: URLSearchParams, prefix = ''): void {
    for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}[${key}]` : key;

        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
            flattenObject(value as Record<string, unknown>, params, fullKey);
        } else if (Array.isArray(value)) {
            value.forEach((item, index) => {
                if (typeof item === 'object') {
                    flattenObject(item as Record<string, unknown>, params, `${fullKey}[${index}]`);
                } else {
                    params.append(`${fullKey}[${index}]`, String(item));
                }
            });
        } else {
            params.append(fullKey, String(value));
        }
    }
}

/**
 * Create Stripe Checkout Session
 */
export async function createCheckoutSession(
    secretKey: string,
    options: CreateCheckoutOptions
): Promise<CheckoutSession> {
    const plan = PLANS[options.plan];

    if (!plan) {
        throw new Error(`Invalid plan: ${options.plan}`);
    }

    const body: Record<string, unknown> = {
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [
            {
                price: plan.priceId,
                quantity: 1,
            },
        ],
        success_url: options.successUrl,
        cancel_url: options.cancelUrl,
        allow_promotion_codes: true,
        billing_address_collection: 'required',
        subscription_data: {
            trial_period_days: 14,
            metadata: options.metadata || {},
        },
    };

    if (options.customerEmail) {
        body.customer_email = options.customerEmail;
    }

    if (options.metadata) {
        body.metadata = options.metadata;
    }

    return stripeRequest<CheckoutSession>(secretKey, '/checkout/sessions', 'POST', body);
}

/**
 * Create Customer Portal Session
 */
export async function createCustomerPortalSession(
    secretKey: string,
    customerId: string,
    returnUrl: string
): Promise<{ url: string }> {
    return stripeRequest<{ url: string }>(secretKey, '/billing_portal/sessions', 'POST', {
        customer: customerId,
        return_url: returnUrl,
    });
}

/**
 * Verify Stripe webhook signature
 */
export async function verifyWebhookSignature(
    payload: string,
    signature: string,
    webhookSecret: string
): Promise<StripeWebhookEvent> {
    // Parse the signature header
    const parts: Record<string, string> = {};
    for (const part of signature.split(',')) {
        const [key, value] = part.split('=');
        if (key && value) {
            parts[key] = value;
        }
    }

    const timestamp = parts['t'];
    const v1Signature = parts['v1'];

    if (!timestamp || !v1Signature) {
        throw new Error('Invalid webhook signature format');
    }

    // Check timestamp is within tolerance (5 minutes)
    const timestampDate = new Date(parseInt(timestamp) * 1000);
    const now = new Date();
    const tolerance = 5 * 60 * 1000; // 5 minutes in ms

    if (Math.abs(now.getTime() - timestampDate.getTime()) > tolerance) {
        throw new Error('Webhook timestamp outside tolerance window');
    }

    // Verify HMAC-SHA256 signature using Web Crypto API
    const signedPayload = `${timestamp}.${payload}`;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(webhookSecret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
    );
    const signatureBytes = await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload));
    const expectedSignature = Array.from(new Uint8Array(signatureBytes))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    if (expectedSignature !== v1Signature) {
        throw new Error('Invalid webhook signature');
    }

    // Parse and return the event
    const event = JSON.parse(payload) as StripeWebhookEvent;
    return event;
}

/**
 * Get subscription details
 */
export async function getSubscription(
    secretKey: string,
    subscriptionId: string
): Promise<Record<string, unknown>> {
    return stripeRequest<Record<string, unknown>>(secretKey, `/subscriptions/${subscriptionId}`, 'GET');
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(
    secretKey: string,
    subscriptionId: string,
    immediately = false
): Promise<Record<string, unknown>> {
    if (immediately) {
        return stripeRequest<Record<string, unknown>>(secretKey, `/subscriptions/${subscriptionId}`, 'POST', {
            cancel_at_period_end: false,
        });
    }

    return stripeRequest<Record<string, unknown>>(secretKey, `/subscriptions/${subscriptionId}`, 'POST', {
        cancel_at_period_end: true,
    });
}

/**
 * Get customer by email
 */
export async function getCustomerByEmail(
    secretKey: string,
    email: string
): Promise<{ data: Array<{ id: string }> }> {
    return stripeRequest<{ data: Array<{ id: string }> }>(secretKey, `/customers?email=${encodeURIComponent(email)}`, 'GET');
}
