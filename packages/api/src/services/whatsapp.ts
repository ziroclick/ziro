import { BasePublicService, type PublicServiceContext } from './base';

export interface WhatsAppMessage {
    messaging_product: 'whatsapp';
    to: string;
    type?: 'template' | 'text';
    template?: {
        name: string;
        language: {
            code: string;
        };
        components?: any[];
    };
    text?: {
        body: string;
    };
}

export class WhatsAppService extends BasePublicService {
    private baseUrl = 'https://graph.facebook.com/v17.0';

    constructor(ctx: PublicServiceContext) {
        super(ctx);
    }

    /**
     * Send a template message
     */
    async sendTemplate(to: string, templateName: string, languageCode = 'en_US', components: any[] = []) {
        // Get credentials from Tenant Settings or Env (for platform notifications)
        // For now assuming we use platform env vars for simplicity, or tenant settings if available
        const token = await this.getSystemUserToken();
        const phoneNumberId = await this.getPhoneNumberId();

        if (!token || !phoneNumberId) {
            throw new Error('WhatsApp credentials not configured');
        }

        const payload: WhatsAppMessage = {
            messaging_product: 'whatsapp',
            to,
            type: 'template',
            template: {
                name: templateName,
                language: {
                    code: languageCode,
                },
                components,
            },
        };

        return this.sendRequest(phoneNumberId, token, payload);
    }

    /**
     * Send a text message
     */
    async sendText(to: string, body: string) {
        const token = await this.getSystemUserToken();
        const phoneNumberId = await this.getPhoneNumberId();

        if (!token || !phoneNumberId) {
            throw new Error('WhatsApp credentials not configured');
        }

        const payload: WhatsAppMessage = {
            messaging_product: 'whatsapp',
            to,
            type: 'text',
            text: {
                body,
            },
        };

        return this.sendRequest(phoneNumberId, token, payload);
    }

    /**
     * Send request to Meta Graph API
     */
    private async sendRequest(phoneNumberId: string, token: string, payload: WhatsAppMessage) {
        const url = `${this.baseUrl}/${phoneNumberId}/messages`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok) {
            console.error('WhatsApp API Error:', result);
            throw new Error(`WhatsApp API Error: ${(result as any).error?.message || 'Unknown error'}`);
        }

        return result;
    }

    /**
     * Verify Webhook Token
     */
    verifyWebhook(mode: string | null, token: string | null, challenge: string | null, verifyToken: string) {
        if (mode && token) {
            if (mode === 'subscribe' && token === verifyToken) {
                return parseInt(challenge || '0');
            }
        }
        return null;
    }

    /**
     * Get System User Token
     * Checks Tenant Settings first, then falls back to Env
     */
    private async getSystemUserToken(): Promise<string | null> {
        // Check if we have tenant specific settings
        if (this.tenantId) {
            // Fetch from DB or KV for this tenant
            // For now returning null to force ENV usage or implementation specific logic
        }
        return (this.env as any).WHATSAPP_TOKEN || null;
    }

    /**
     * Get Phone Number ID
     */
    private async getPhoneNumberId(): Promise<string | null> {
        if (this.tenantId) {
            // Fetch from DB
        }
        return (this.env as any).WHATSAPP_PHONE_ID || null;
    }
}
