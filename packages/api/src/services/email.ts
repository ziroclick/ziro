


export interface EmailMessage {
    to: { email: string; name?: string }[];
    subject: string;
    htmlContent: string;
    textContent?: string;
    sender?: { email: string; name: string };
}

/**
 * Email Service using Brevo (Sendinblue) API
 * Handles all transactional emails for ZIRO CMS
 */
export class EmailService {
    private apiKey: string;
    private defaultSender: { email: string; name: string };

    constructor(apiKey: string, defaultSender: { email: string; name: string }) {
        this.apiKey = apiKey;
        this.defaultSender = defaultSender;
    }

    async sendEmail(message: EmailMessage): Promise<boolean> {
        try {
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': this.apiKey,
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    sender: message.sender || this.defaultSender,
                    to: message.to,
                    subject: message.subject,
                    htmlContent: message.htmlContent,
                    textContent: message.textContent
                })
            });

            if (!response.ok) {
                const error = await response.text();
                console.error('Brevo API Error:', error);
                return false;
            }

            return true;
        } catch (error) {
            console.error('Email send failed:', error);
            return false;
        }
    }

    /**
     * Send welcome email after registration
     */
    async sendWelcomeEmail(to: string, name: string, credentials: {
        siteUrl: string;
        adminUrl: string;
        subdomain: string;
    }): Promise<boolean> {
        return this.sendEmail({
            to: [{ email: to, name }],
            subject: '🎉 Welcome to ZIRO! Your site is ready',
            htmlContent: this.wrapTemplate(`
                <h1 style="color: #1a1a1a; font-size: 28px; margin-bottom: 16px;">Welcome to ZIRO, ${name}!</h1>
                <p style="color: #4a4a4a; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                    Your account has been successfully created and your site is ready to go.
                </p>
                
                <div style="background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%); border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <h2 style="color: #1a1a1a; font-size: 18px; margin: 0 0 16px 0;">Your Site Details</h2>
                    <p style="margin: 8px 0; color: #4a4a4a;">
                        <strong>Site URL:</strong><br/>
                        <a href="${credentials.siteUrl}" style="color: #8B5CF6;">${credentials.siteUrl}</a>
                    </p>
                    <p style="margin: 8px 0; color: #4a4a4a;">
                        <strong>Admin Dashboard:</strong><br/>
                        <a href="${credentials.adminUrl}" style="color: #8B5CF6;">${credentials.adminUrl}</a>
                    </p>
                </div>

                <div style="margin: 32px 0; text-align: center;">
                    <a href="${credentials.adminUrl}" style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                        Go to Dashboard
                    </a>
                </div>

                <h3 style="color: #1a1a1a; font-size: 16px; margin-top: 32px;">What's Next?</h3>
                <ul style="color: #4a4a4a; line-height: 1.8; padding-left: 20px;">
                    <li>Customize your site's design and branding</li>
                    <li>Create your first post or page</li>
                    <li>Connect your social media accounts</li>
                    <li>Invite team members to collaborate</li>
                </ul>
            `),
            textContent: `Welcome to ZIRO, ${name}!\n\nYour account has been created.\n\nSite URL: ${credentials.siteUrl}\nAdmin: ${credentials.adminUrl}\n\nLogin with your email and PIN to get started.`
        });
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(to: string, name: string | null, resetUrl: string): Promise<boolean> {
        return this.sendEmail({
            to: [{ email: to, ...(name && { name }) }],
            subject: 'Reset your ZIRO password',
            htmlContent: this.wrapTemplate(`
                <h1 style="color: #1a1a1a; font-size: 24px; margin-bottom: 24px;">Password Reset Request</h1>
                <p style="color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                    You requested to reset your password. Click the button below to create a new password:
                </p>
                <div style="margin: 32px 0; text-align: center;">
                    <a href="${resetUrl}" style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #6b6b6b; font-size: 14px;">
                    This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
                </p>
            `),
            textContent: `Password Reset Request\n\nYou requested to reset your password.\n\nVisit this link: ${resetUrl}\n\nThis link expires in 1 hour.`
        });
    }

    /**
     * Send import complete notification
     */
    async sendImportCompleteEmail(to: string, name: string, stats: {
        posts: number;
        pages: number;
        media: number;
        categories: number;
    }, adminUrl: string): Promise<boolean> {
        return this.sendEmail({
            to: [{ email: to, name }],
            subject: '✅ WordPress import complete!',
            htmlContent: this.wrapTemplate(`
                <h1 style="color: #1a1a1a; font-size: 24px; margin-bottom: 24px;">Import Complete!</h1>
                <p style="color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                    Your WordPress content has been successfully migrated to ZIRO.
                </p>
                
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 24px; margin: 24px 0;">
                    <h2 style="color: #166534; font-size: 18px; margin: 0 0 16px 0;">Import Summary</h2>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; color: #4a4a4a;">Posts imported:</td>
                            <td style="padding: 8px 0; color: #166534; font-weight: 600; text-align: right;">${stats.posts}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #4a4a4a;">Pages imported:</td>
                            <td style="padding: 8px 0; color: #166534; font-weight: 600; text-align: right;">${stats.pages}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #4a4a4a;">Media files:</td>
                            <td style="padding: 8px 0; color: #166534; font-weight: 600; text-align: right;">${stats.media}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #4a4a4a;">Categories & Tags:</td>
                            <td style="padding: 8px 0; color: #166534; font-weight: 600; text-align: right;">${stats.categories}</td>
                        </tr>
                    </table>
                </div>

                <div style="margin: 32px 0; text-align: center;">
                    <a href="${adminUrl}/posts" style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                        View Your Content
                    </a>
                </div>
            `),
            textContent: `Import Complete!\n\nYour WordPress content has been migrated:\n- ${stats.posts} posts\n- ${stats.pages} pages\n- ${stats.media} media files\n- ${stats.categories} categories/tags\n\nView your content: ${adminUrl}/posts`
        });
    }

    /**
     * Wrap content in email template
     */
    private wrapTemplate(content: string): string {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
                    <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                        ${content}
                    </div>
                    <div style="text-align: center; margin-top: 32px; padding: 20px;">
                        <p style="color: #9a9a9a; font-size: 12px; margin: 0;">
                            ZIRO CMS - The next-generation content platform
                        </p>
                        <p style="color: #9a9a9a; font-size: 12px; margin: 8px 0 0 0;">
                            Powered by Cloudflare
                        </p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }
}

