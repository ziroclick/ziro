/**
 * ZIRO CMS - Stripe Routes
 * 
 * Handles Stripe checkout and webhooks for SaaS billing.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { logger } from '../lib/logger';
import {
    createCheckoutSession,
    createCustomerPortalSession,
    verifyWebhookSignature,
    PLANS,
    type PlanType
} from '../services/stripe';

const stripeRoutes = new Hono<{ Bindings: Env }>();

// ============================================================
// Get Pricing Plans
// ============================================================

stripeRoutes.get('/plans', (c) => {
    const plans = Object.entries(PLANS).map(([key, plan]) => ({
        id: key,
        name: plan.name,
        price: plan.price / 100, // Convert cents to dollars
        priceFormatted: `$${(plan.price / 100).toFixed(0)}/mo`,
        features: plan.features,
    }));

    return c.json({
        success: true,
        data: plans,
    });
});

// ============================================================
// Create Checkout Session
// ============================================================

stripeRoutes.post('/checkout', async (c) => {
    try {
        const body = await c.req.json<{
            plan: string;
            email?: string;
            organizationName?: string;
        }>();

        const { plan, email, organizationName } = body;

        // Validate plan
        if (!plan || !PLANS[plan as PlanType]) {
            return c.json({
                success: false,
                error: { code: 'INVALID_PLAN', message: 'Invalid plan selected' },
            }, 400);
        }

        // Get Stripe secret key from environment
        const stripeSecretKey = c.env.STRIPE_SECRET_KEY;
        if (!stripeSecretKey) {
            return c.json({
                success: false,
                error: { code: 'CONFIG_ERROR', message: 'Stripe not configured' },
            }, 500);
        }

        // Build URLs
        const baseUrl = c.env.ADMIN_URL || 'https://admin.ziro.app';
        const successUrl = `${baseUrl}/onboarding?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${baseUrl}/pricing?canceled=true`;

        // Create checkout session
        const session = await createCheckoutSession(stripeSecretKey, {
            plan: plan as PlanType,
            ...(email && { customerEmail: email }),
            successUrl,
            cancelUrl,
            metadata: {
                plan,
                organization_name: organizationName || '',
            },
        });

        return c.json({
            success: true,
            data: {
                checkoutUrl: session.url,
                sessionId: session.id,
            },
        });
    } catch (error) {
        console.error('Checkout error:', error);
        return c.json({
            success: false,
            error: {
                code: 'CHECKOUT_ERROR',
                message: error instanceof Error ? error.message : 'Failed to create checkout session'
            },
        }, 500);
    }
});

// ============================================================
// Customer Portal
// ============================================================

stripeRoutes.post('/portal', async (c) => {
    try {
        const body = await c.req.json<{ customerId: string; returnUrl?: string }>();
        const { customerId, returnUrl } = body;

        if (!customerId) {
            return c.json({
                success: false,
                error: { code: 'MISSING_CUSTOMER', message: 'Customer ID required' },
            }, 400);
        }

        const stripeSecretKey = c.env.STRIPE_SECRET_KEY;
        if (!stripeSecretKey) {
            return c.json({
                success: false,
                error: { code: 'CONFIG_ERROR', message: 'Stripe not configured' },
            }, 500);
        }

        const baseUrl = c.env.ADMIN_URL || 'https://admin.ziro.app';
        const portalSession = await createCustomerPortalSession(
            stripeSecretKey,
            customerId,
            returnUrl || `${baseUrl}/settings/billing`
        );

        return c.json({
            success: true,
            data: { portalUrl: portalSession.url },
        });
    } catch (error) {
        logger.error('Portal error', { error });
        return c.json({
            success: false,
            error: {
                code: 'PORTAL_ERROR',
                message: error instanceof Error ? error.message : 'Failed to create portal session'
            },
        }, 500);
    }
});

// ============================================================
// Webhook Handler
// ============================================================

stripeRoutes.post('/webhook', async (c) => {
    try {
        const signature = c.req.header('stripe-signature');
        const webhookSecret = c.env.STRIPE_WEBHOOK_SECRET;

        if (!signature || !webhookSecret) {
            return c.json({
                success: false,
                error: { code: 'MISSING_SIGNATURE', message: 'Webhook signature required' },
            }, 400);
        }

        const payload = await c.req.text();

        // Verify webhook signature
        const event = await verifyWebhookSignature(payload, signature, webhookSecret);

        logger.info(`Stripe webhook received: ${event.type}`);

        // Handle different event types
        switch (event.type) {
            case 'checkout.session.completed': {
                await handleCheckoutCompleted(c.env, event.data.object as Record<string, unknown>);
                break;
            }

            case 'customer.subscription.updated': {
                await handleSubscriptionUpdated(c.env, event.data.object as Record<string, unknown>);
                break;
            }

            case 'customer.subscription.deleted': {
                await handleSubscriptionDeleted(c.env, event.data.object as Record<string, unknown>);
                break;
            }

            case 'invoice.payment_failed': {
                await handlePaymentFailed(c.env, event.data.object as Record<string, unknown>);
                break;
            }

            default:
                logger.warn(`Unhandled webhook event: ${event.type}`);
        }

        return c.json({ received: true });
    } catch (error) {
        logger.error('Webhook error', { error });
        return c.json({
            success: false,
            error: {
                code: 'WEBHOOK_ERROR',
                message: error instanceof Error ? error.message : 'Webhook processing failed'
            },
        }, 400);
    }
});

// ============================================================
// Webhook Event Handlers
// ============================================================

async function handleCheckoutCompleted(env: Env, session: Record<string, unknown>) {
    const customerId = session.customer as string;
    const customerDetails = session.customer_details as { email?: string } | undefined;
    const customerEmail = (session.customer_email as string) || customerDetails?.email || '';
    const subscriptionId = session.subscription as string;
    const metadata = session.metadata as Record<string, string> || {};

    const plan = metadata.plan || 'starter';
    const organizationName = metadata.organization_name || customerEmail?.split('@')[0] || 'My Workspace';

    // Generate unique IDs
    const orgId = `org_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const userId = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const slug = organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);

    // Create organization
    await env.DB.prepare(`
    INSERT INTO organizations (id, name, slug, plan, stripe_customer_id, stripe_subscription_id, subscription_status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))
  `).bind(orgId, organizationName, slug, plan, customerId, subscriptionId).run();

    // Generate temporary password (user will need to reset)
    const tempPassword = crypto.randomUUID().slice(0, 12);

    // Create user (owner)
    await env.DB.prepare(`
    INSERT INTO users (id, email, password_hash, role, created_at, updated_at)
    VALUES (?, ?, ?, 'admin', datetime('now'), datetime('now'))
  `).bind(userId, customerEmail, tempPassword).run();

    // Link user to organization as owner
    await env.DB.prepare(`
    INSERT INTO organization_members (id, organization_id, user_id, role, accepted_at)
    VALUES (?, ?, ?, 'owner', datetime('now'))
  `).bind(`mem_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`, orgId, userId).run();

    logger.info(`Created organization ${orgId} for customer ${customerId}`);

    // TODO: Send welcome email with login details
    // TODO: Queue onboarding workflow
}

async function handleSubscriptionUpdated(env: Env, subscription: Record<string, unknown>) {
    const customerId = subscription.customer as string;
    const status = subscription.status as string;

    // Map Stripe status to our status
    const subscriptionStatus = status === 'active' || status === 'trialing'
        ? status
        : status === 'past_due'
            ? 'past_due'
            : 'inactive';

    await env.DB.prepare(`
    UPDATE organizations 
    SET subscription_status = ?, updated_at = datetime('now')
    WHERE stripe_customer_id = ?
  `).bind(subscriptionStatus, customerId).run();

    logger.info(`Updated subscription status to ${subscriptionStatus} for customer ${customerId}`);
}

async function handleSubscriptionDeleted(env: Env, subscription: Record<string, unknown>) {
    const customerId = subscription.customer as string;

    await env.DB.prepare(`
    UPDATE organizations 
    SET subscription_status = 'canceled', updated_at = datetime('now')
    WHERE stripe_customer_id = ?
  `).bind(customerId).run();

    logger.info(`Subscription canceled for customer ${customerId}`);
}

async function handlePaymentFailed(env: Env, invoice: Record<string, unknown>) {
    const customerId = invoice.customer as string;

    await env.DB.prepare(`
    UPDATE organizations 
    SET subscription_status = 'payment_failed', updated_at = datetime('now')
    WHERE stripe_customer_id = ?
  `).bind(customerId).run();

    logger.error(`Payment failed for customer ${customerId}`);
}
// TODO: Send payment failed email


export { stripeRoutes };
