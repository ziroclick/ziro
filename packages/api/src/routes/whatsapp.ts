
import { Hono } from 'hono';
import { WhatsAppService } from '../services/whatsapp';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

export const whatsappRoutes = new Hono<{ Bindings: Env }>();

// Webhook Verification (verification request from Meta)
whatsappRoutes.get('/webhook', async (c) => {
    const mode = c.req.query('hub.mode');
    const token = c.req.query('hub.verify_token');
    const challenge = c.req.query('hub.challenge');

    // TODO: Get Verify Token from Env or DB
    const verifyToken = c.env.WHATSAPP_VERIFY_TOKEN || 'ziro-whatsapp-verify';

    const service = new WhatsAppService({ db: c.env.DB, tenantId: null, env: c.env });
    const result = service.verifyWebhook(mode || null, token || null, challenge || null, verifyToken);

    if (result !== null) {
        return c.text(result.toString());
    } else {
        return c.text('Forbidden', 403);
    }
});

// Webhook Event Handler (receive messages)
whatsappRoutes.post('/webhook', async (c) => {
    const payload = await c.req.json();

    // Respond immediately to acknowledge receipt
    // We should process effectively asynchronously via Queue in production

    console.log('WhatsApp Webhook:', JSON.stringify(payload, null, 2));

    // Basic check for message
    if (payload.object === 'whatsapp_business_account') {
        const entry = payload.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;
        const messages = value?.messages;

        if (messages && messages.length > 0) {
            const message = messages[0];
            console.log(`Received message from ${message.from}: ${message.text?.body}`);
            // TODO: Store in DB, Trigger automation, etc.
        }
    }

    return c.text('EVENT_RECEIVED');
});

// Send Message (Protected)
whatsappRoutes.post('/send', requireAuth(), async (c) => {
    const { to, template, language, variables, text } = await c.req.json();
    const tenantId = c.get('tenantId'); // From tenant middleware

    const service = new WhatsAppService({ db: c.env.DB, tenantId: tenantId || null, env: c.env });

    try {
        let result;
        if (text) {
            result = await service.sendText(to, text);
        } else if (template) {
            result = await service.sendTemplate(to, template, language, variables);
        } else {
            return c.json({ error: 'Missing text or template' }, 400);
        }

        return c.json({ success: true, data: result });
    } catch (e: any) {
        return c.json({ success: false, error: e.message }, 500);
    }
});
