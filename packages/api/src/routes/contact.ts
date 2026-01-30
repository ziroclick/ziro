/**
 * Contact Form Routes
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { OptionsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { z } from 'zod';

const contact = new Hono<{ Bindings: Env }>();

// Validation schema
const contactSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Valid email is required'),
    subject: z.string().optional(),
    message: z.string().min(10, 'Message must be at least 10 characters'),
});

/**
 * POST /api/contact
 * Submit contact form
 */
contact.post('/', async (c) => {
    const body = await c.req.json();

    // Validate input
    const result = contactSchema.safeParse(body);
    if (!result.success) {
        const message = result.error.issues?.[0]?.message || 'Validation failed';
        throw ApiError.badRequest(message);
    }

    const { name, email, subject, message } = result.data;

    // Ensure table exists
    await c.env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      replied_at TEXT
    )
  `).run();

    // Generate ID
    const id = `contact_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    // Get IP and User Agent
    const ipAddress = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown';
    const userAgent = c.req.header('User-Agent') || 'unknown';

    // Save to database
    await c.env.DB.prepare(`
    INSERT INTO contact_submissions (id, name, email, subject, message, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(id, name, email, subject || null, message, ipAddress, userAgent).run();

    // Send email via Brevo if configured
    const brevoApiKey = c.env.BREVO_API_KEY;
    const senderEmail = c.env.BREVO_SENDER_EMAIL;

    if (brevoApiKey && senderEmail) {
        try {
            const optionsRepo = new OptionsRepository(c.env.DB, 'default');
            const adminEmail = await optionsRepo.get('admin_email') || senderEmail;
            const siteName = await optionsRepo.get('site_name') || 'ZIRO Site';

            // Send notification to admin
            await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': brevoApiKey,
                    'content-type': 'application/json',
                },
                body: JSON.stringify({
                    sender: { name: siteName, email: senderEmail },
                    to: [{ email: adminEmail }],
                    replyTo: { email, name },
                    subject: `[Contact Form] ${subject || 'New message from ' + name}`,
                    htmlContent: `
            <h2>New Contact Form Submission</h2>
            <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
            <p><strong>Subject:</strong> ${subject || 'No subject'}</p>
            <hr>
            <p>${message.replace(/\n/g, '<br>')}</p>
            <hr>
            <p style="color: #666; font-size: 12px;">
              Submitted from ${siteName}<br>
              IP: ${ipAddress}
            </p>
          `,
                }),
            });

            // Send auto-reply to user
            await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': brevoApiKey,
                    'content-type': 'application/json',
                },
                body: JSON.stringify({
                    sender: { name: siteName, email: senderEmail },
                    to: [{ email, name }],
                    subject: `Thank you for contacting ${siteName}`,
                    htmlContent: `
            <h2>Thank you for your message!</h2>
            <p>Hi ${name},</p>
            <p>We've received your message and will get back to you as soon as possible.</p>
            <p>Here's a copy of your message:</p>
            <blockquote style="border-left: 3px solid #ddd; padding-left: 12px; color: #666;">
              ${message.replace(/\n/g, '<br>')}
            </blockquote>
            <p>Best regards,<br>The ${siteName} Team</p>
          `,
                }),
            });
        } catch (emailError) {
            console.error('Failed to send contact emails:', emailError);
            // Don't fail the request if email fails - submission is saved
        }
    }

    return c.json({
        success: true,
        data: {
            message: 'Your message has been sent successfully!',
            id,
        },
    }, 201);
});

/**
 * GET /api/contact/submissions
 * List contact submissions (admin only)
 */
contact.get('/submissions', async (c) => {
    // Note: Add requireAuth() and role check in production
    const page = parseInt(c.req.query('page') || '1');
    const perPage = parseInt(c.req.query('perPage') || '20');
    const status = c.req.query('status');

    const offset = (page - 1) * perPage;

    let query = 'SELECT * FROM contact_submissions';
    let countQuery = 'SELECT COUNT(*) as total FROM contact_submissions';
    const params: any[] = [];

    if (status) {
        query += ' WHERE status = ?';
        countQuery += ' WHERE status = ?';
        params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(perPage, offset);

    const [submissions, countResult] = await Promise.all([
        c.env.DB.prepare(query).bind(...params).all(),
        c.env.DB.prepare(countQuery).bind(...(status ? [status] : [])).first<{ total: number }>(),
    ]);

    return c.json({
        success: true,
        data: submissions.results,
        meta: {
            total: countResult?.total || 0,
            page,
            perPage,
            totalPages: Math.ceil((countResult?.total || 0) / perPage),
        },
    });
});

export { contact as contactRoutes };
