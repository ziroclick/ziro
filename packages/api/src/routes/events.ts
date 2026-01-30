/**
 * Events Routes - Enterprise Event Management
 * 
 * Uses unified posts architecture with specialized event_data table
 * for efficient queries like "Events next week" or "Events in NYC"
 */

import { Hono } from 'hono';
import type { Env, PostStatus, ZiroNode } from '@ziro/types';
import {
  PostsRepository,
  EventDataRepository,
  TermsRepository
} from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, optionalAuth } from '../middleware/auth';

const events = new Hono<{ Bindings: Env }>();

// ============================================================
// Types
// ============================================================

interface CreateEventInput {
  title: string;
  slug?: string;
  content?: ZiroNode[];
  excerpt?: string;
  status?: PostStatus;
  featuredImage?: string;
  // Event-specific data
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  timezone?: string;
  locationType?: 'virtual' | 'physical' | 'hybrid';
  locationName?: string;
  locationAddress?: string;
  locationCity?: string;
  locationCountry?: string;
  locationUrl?: string;
  registrationRequired?: boolean;
  capacity?: number;
  isPaid?: boolean;
  priceMin?: number;
  priceMax?: number;
  currency?: string;
  ticketTypes?: Array<{
    id: string;
    name: string;
    price: number;
    currency: string;
    quantity?: number;
  }>;
  organizerName?: string;
  organizerEmail?: string;
  // Taxonomies
  categories?: string[];
  tags?: string[];
}

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/events
 * List published events with advanced filtering
 */
import { EventsController } from '../controllers/events.controller';

// ...

/**
 * GET /api/events
 * List published events with advanced filtering
 */
events.get('/', optionalAuth(), EventsController.list);

/**
 * GET /api/events/upcoming
 * Convenience endpoint for upcoming events
 */
events.get('/upcoming', async (c) => {
  const limit = parseInt(c.req.query('limit') || '10');

  const eventRepo = new EventDataRepository(c.env.DB);
  const { events: eventList } = await eventRepo.findUpcoming({ perPage: limit });

  // Batch fetch all posts in one query (fixes N+1)
  const postsRepo = new PostsRepository(c.env.DB);
  const postIds = eventList.map(e => e.postId);
  const postMap = await postsRepo.findByIds(postIds);

  const enrichedEvents = eventList.map(event => {
    const post = postMap.get(event.postId);
    return {
      id: event.postId,
      slug: post?.slug,
      title: post?.title,
      excerpt: post?.excerpt,
      featuredImage: post?.featuredImage,
      startDate: event.startDate,
      endDate: event.endDate,
      locationType: event.locationType,
      locationName: event.locationName,
      locationCity: event.locationCity,
      spotsAvailable: event.capacity ? event.capacity - event.registeredCount : null,
    };
  });

  return c.json({
    success: true,
    data: enrichedEvents,
  });
});

/**
 * GET /api/events/calendar
 * Get events for calendar view (grouped by date)
 */
events.get('/calendar', async (c) => {
  const { year, month } = c.req.query();

  if (!year || !month) {
    throw ApiError.badRequest('Year and month are required');
  }

  const startOfMonth = `${year}-${month.padStart(2, '0')}-01T00:00:00.000Z`;
  const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();
  const endOfMonth = `${year}-${month.padStart(2, '0')}-${daysInMonth}T23:59:59.999Z`;

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventList = await eventRepo.findByDateRange(startOfMonth, endOfMonth);

  const postsRepo = new PostsRepository(c.env.DB);

  // Batch fetch all posts (fixes N+1)
  const postIds = eventList.map(e => e.postId);
  const postMap = await postsRepo.findByIds(postIds);

  // Group by date
  const byDate: Record<string, Array<{
    id: string;
    title: string;
    slug: string;
    startDate: string;
    endDate: string | null;
    allDay: boolean;
    locationType: string;
  }>> = {};

  for (const event of eventList) {
    const post = postMap.get(event.postId);
    if (!post) continue;

    const date = event.startDate?.split('T')[0];
    if (!date) continue;
    if (!byDate[date]) byDate[date] = [];

    byDate[date].push({
      id: event.postId,
      title: post.title,
      slug: post.slug,
      startDate: event.startDate,
      endDate: event.endDate,
      allDay: event.allDay,
      locationType: event.locationType,
    });
  }

  c.header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');

  return c.json({
    success: true,
    year: parseInt(year),
    month: parseInt(month),
    events: byDate,
  });
});

/**
 * GET /api/events/nearby
 * Find events near a location
 */
events.get('/nearby', async (c) => {
  const { lat, lng, radius = '50' } = c.req.query();

  if (!lat || !lng) {
    throw ApiError.badRequest('Latitude and longitude are required');
  }

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventList = await eventRepo.findNearby(
    parseFloat(lat),
    parseFloat(lng),
    parseInt(radius)
  );

  // Batch fetch all posts (fixes N+1)
  const postsRepo = new PostsRepository(c.env.DB);
  const postIds = eventList.map(e => e.postId);
  const postMap = await postsRepo.findByIds(postIds);

  const enrichedEvents = eventList.map(event => {
    const post = postMap.get(event.postId);
    return {
      id: event.postId,
      slug: post?.slug,
      title: post?.title,
      startDate: event.startDate,
      locationName: event.locationName,
      locationAddress: event.locationAddress,
      locationCity: event.locationCity,
    };
  });

  return c.json({
    success: true,
    data: enrichedEvents,
  });
});

/**
 * GET /api/events/:id
 * Get single event by ID or slug
 */
events.get('/:idOrSlug', optionalAuth(), async (c) => {
  const idOrSlug = c.req.param('idOrSlug');
  const user = c.get('user');

  const postsRepo = new PostsRepository(c.env.DB);

  const tenantId = c.get('tenantId') || 'org_default';

  // Try by ID first, then by slug
  let post = await postsRepo.findById(idOrSlug);
  if (!post) {
    post = await postsRepo.findBySlug(idOrSlug, tenantId, 'event');
  }

  if (!post) {
    throw ApiError.notFound('Event');
  }

  // Check access for non-published
  if (post.status !== 'published' && !user) {
    throw ApiError.notFound('Event');
  }

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventData = await eventRepo.findByPostId(post.id);

  if (!eventData) {
    throw ApiError.notFound('Event data');
  }

  // Get terms
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const terms = await termsRepo.getForPost(post.id);

  return c.json({
    success: true,
    data: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      content: postsRepo.getContent(post),
      excerpt: post.excerpt,
      featuredImage: post.featuredImage,
      status: post.status,
      publishedAt: post.publishedAt,
      terms,
      event: eventData,
    },
  });
});

// ============================================================
// Admin Endpoints
// ============================================================

/**
 * POST /api/events
 * Create a new event
 */
events.post('/', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<CreateEventInput>();

  if (!body.title) {
    throw ApiError.badRequest('Title is required');
  }
  if (!body.startDate) {
    throw ApiError.badRequest('Start date is required');
  }

  const tenantId = c.get('tenantId') || 'org_default';

  // Create the post
  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.create({
    type: 'event',
    title: body.title,
    authorId: userId,
    organizationId: tenantId,
    ...(body.slug && { slug: body.slug }),
    ...(body.content && { content: body.content }),
    ...(body.excerpt && { excerpt: body.excerpt }),
    ...(body.status && { status: body.status }),
    ...(body.featuredImage && { featuredImage: body.featuredImage }),
  });

  // Create event data
  const eventRepo = new EventDataRepository(c.env.DB);
  const eventData = await eventRepo.create({
    postId: post.id,
    startDate: body.startDate,
    ...(body.endDate && { endDate: body.endDate }),
    ...(body.allDay !== undefined && { allDay: body.allDay }),
    ...(body.timezone && { timezone: body.timezone }),
    ...(body.locationType && { locationType: body.locationType }),
    ...(body.locationName && { locationName: body.locationName }),
    ...(body.locationAddress && { locationAddress: body.locationAddress }),
    ...(body.locationCity && { locationCity: body.locationCity }),
    ...(body.locationCountry && { locationCountry: body.locationCountry }),
    ...(body.locationUrl && { locationUrl: body.locationUrl }),
    ...(body.registrationRequired !== undefined && { registrationRequired: body.registrationRequired }),
    ...(body.capacity !== undefined && { capacity: body.capacity }),
    ...(body.isPaid !== undefined && { isPaid: body.isPaid }),
    ...(body.priceMin !== undefined && { priceMin: body.priceMin }),
    ...(body.priceMax !== undefined && { priceMax: body.priceMax }),
    ...(body.currency && { currency: body.currency }),
    ...(body.ticketTypes && { ticketTypes: body.ticketTypes.map(t => ({ ...t, soldCount: 0 })) }),
    ...(body.organizerName && { organizerName: body.organizerName }),
    ...(body.organizerEmail && { organizerEmail: body.organizerEmail }),
  });

  // Set terms if provided
  if (body.categories?.length || body.tags?.length) {
    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    if (body.categories?.length) {
      await termsRepo.setForPost(post.id, 'category', body.categories);
    }
    if (body.tags?.length) {
      await termsRepo.setForPost(post.id, 'tag', body.tags);
    }
  }

  return c.json({
    success: true,
    data: {
      id: post.id,
      slug: post.slug,
      title: post.title,
      event: eventData,
    },
  }, 201);
});

/**
 * PUT /api/events/:id
 * Update an event
 */
events.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const body = await c.req.json<Partial<CreateEventInput>>();

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Event');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only edit your own events');
  }

  // Update post
  const postUpdates: Record<string, unknown> = {};
  if (body.title !== undefined) postUpdates.title = body.title;
  if (body.slug !== undefined) postUpdates.slug = body.slug;
  if (body.content !== undefined) postUpdates.content = body.content;
  if (body.excerpt !== undefined) postUpdates.excerpt = body.excerpt;
  if (body.status !== undefined) postUpdates.status = body.status;
  if (body.featuredImage !== undefined) postUpdates.featuredImage = body.featuredImage;

  if (Object.keys(postUpdates).length > 0) {
    await postsRepo.update(id, postUpdates as any);
  }

  // Update event data
  const eventRepo = new EventDataRepository(c.env.DB);
  const eventUpdates: Record<string, unknown> = {};

  const eventFields = [
    'startDate', 'endDate', 'allDay', 'timezone', 'locationType',
    'locationName', 'locationAddress', 'locationCity', 'locationCountry', 'locationUrl',
    'registrationRequired', 'capacity', 'isPaid', 'priceMin', 'priceMax', 'currency',
    'ticketTypes', 'organizerName', 'organizerEmail',
  ];

  for (const field of eventFields) {
    if ((body as any)[field] !== undefined) {
      eventUpdates[field] = (body as any)[field];
    }
  }

  if (Object.keys(eventUpdates).length > 0) {
    await eventRepo.update(id, eventUpdates as any);
  }

  // Update terms
  const tenantId = c.get('tenantId') || 'org_default';
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  if (body.categories) {
    await termsRepo.setForPost(id, 'category', body.categories);
  }
  if (body.tags) {
    await termsRepo.setForPost(id, 'tag', body.tags);
  }

  // Return updated data
  const updatedPost = await postsRepo.findById(id);
  const updatedEventData = await eventRepo.findByPostId(id);

  return c.json({
    success: true,
    data: {
      id: updatedPost?.id,
      slug: updatedPost?.slug,
      title: updatedPost?.title,
      event: updatedEventData,
    },
  });
});

/**
 * DELETE /api/events/:id
 * Delete an event
 */
events.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const permanent = c.req.query('permanent') === 'true';

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Event');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only delete your own events');
  }

  if (permanent && user.role !== 'admin') {
    throw ApiError.forbidden('Only admins can permanently delete events');
  }

  // Delete event data first
  if (permanent) {
    const eventRepo = new EventDataRepository(c.env.DB);
    await eventRepo.delete(id);
  }

  await postsRepo.delete(id, permanent);

  return c.json({
    success: true,
    data: { message: permanent ? 'Event permanently deleted' : 'Event moved to trash' },
  });
});

/**
 * GET /api/events/stats
 * Get event statistics
 */
events.get('/stats', requireAuth(), async (c) => {
  const eventRepo = new EventDataRepository(c.env.DB);
  const stats = await eventRepo.getStats();

  return c.json({
    success: true,
    data: stats,
  });
});

/**
 * POST /api/events/:id/register
 * Register for an event
 */
events.post('/:id/register', async (c) => {
  const eventId = c.req.param('id');
  const body = await c.req.json<{
    name: string;
    email: string;
    ticketTypeId?: string;
    quantity?: number;
  }>();
  const { name, email } = body;

  if (!name?.trim() || !email?.trim()) {
    throw ApiError.badRequest('Name and email are required');
  }

  const eventRepo = new EventDataRepository(c.env.DB);

  // Check capacity
  const hasCapacity = await eventRepo.hasCapacity(eventId);
  if (!hasCapacity) {
    throw ApiError.badRequest('Event is at full capacity');
  }

  // Create registration
  await eventRepo.incrementRegistrationCount(eventId);

  // Generate QR code data for check-in
  const registrationId = `reg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const qrData = JSON.stringify({
    registrationId,
    eventId,
    name,
    email,
    timestamp: new Date().toISOString(),
  });

  return c.json({
    success: true,
    data: {
      message: 'Registration successful',
      eventId,
      registrationId,
      attendee: { name, email },
      // QR code data (frontend can generate QR image from this)
      qrCode: btoa(qrData),
    },
  });
});

// ============================================================
// Killer Features
// ============================================================

/**
 * GET /api/events/:id/ical
 * Download single event as iCal file
 */
events.get('/:id/ical', async (c) => {
  const idOrSlug = c.req.param('id');
  const tenantId = c.get('tenantId') || 'org_default';

  const postsRepo = new PostsRepository(c.env.DB);
  let post = await postsRepo.findById(idOrSlug);
  if (!post) {
    post = await postsRepo.findBySlug(idOrSlug, tenantId, 'event');
  }
  if (!post) throw ApiError.notFound('Event');

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventData = await eventRepo.findByPostId(post.id);
  if (!eventData) throw ApiError.notFound('Event data');

  const formatIcsDate = (d: string) => new Date(d).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const uid = `${post.id}@ziro.events`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZIRO CMS//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
    `DTSTART:${formatIcsDate(eventData.startDate)}`,
    eventData.endDate ? `DTEND:${formatIcsDate(eventData.endDate)}` : '',
    `SUMMARY:${post.title.replace(/[,;]/g, '\\$&')}`,
    post.excerpt ? `DESCRIPTION:${post.excerpt.replace(/\n/g, '\\n').replace(/[,;]/g, '\\$&')}` : '',
    eventData.locationName ? `LOCATION:${eventData.locationName.replace(/[,;]/g, '\\$&')}` : '',
    eventData.locationUrl ? `URL:${eventData.locationUrl}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');

  c.header('Content-Type', 'text/calendar; charset=utf-8');
  c.header('Content-Disposition', `attachment; filename="${post.slug}.ics"`);
  return c.body(icsContent);
});

/**
 * GET /api/events/feed.ics
 * Full calendar iCal feed
 */
events.get('/feed.ics', async (c) => {
  const eventRepo = new EventDataRepository(c.env.DB);
  const { events: eventList } = await eventRepo.findUpcoming({ perPage: 100 });

  const postsRepo = new PostsRepository(c.env.DB);
  const postIds = eventList.map(e => e.postId);
  const postMap = await postsRepo.findByIds(postIds);

  const formatIcsDate = (d: string) => new Date(d).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const vevents = eventList.map(event => {
    const post = postMap.get(event.postId);
    if (!post) return '';
    return [
      'BEGIN:VEVENT',
      `UID:${post.id}@ziro.events`,
      `DTSTAMP:${formatIcsDate(new Date().toISOString())}`,
      `DTSTART:${formatIcsDate(event.startDate)}`,
      event.endDate ? `DTEND:${formatIcsDate(event.endDate)}` : '',
      `SUMMARY:${post.title.replace(/[,;]/g, '\\$&')}`,
      event.locationName ? `LOCATION:${event.locationName.replace(/[,;]/g, '\\$&')}` : '',
      'END:VEVENT',
    ].filter(Boolean).join('\r\n');
  }).filter(Boolean);

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZIRO CMS//Events Feed//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:ZIRO Events',
    ...vevents,
    'END:VCALENDAR',
  ].join('\r\n');

  c.header('Content-Type', 'text/calendar; charset=utf-8');
  c.header('Cache-Control', 'public, max-age=3600');
  return c.body(icsContent);
});

/**
 * POST /api/events/:id/clone
 * Clone an event with new dates
 */
events.post('/:id/clone', requireAuth(), async (c) => {
  const sourceId = c.req.param('id');
  const userId = c.get('userId');
  const body = await c.req.json<{
    title?: string;
    startDate: string;
    endDate?: string;
  }>();

  if (!body.startDate) {
    throw ApiError.badRequest('New start date is required');
  }

  const postsRepo = new PostsRepository(c.env.DB);
  const sourcePost = await postsRepo.findById(sourceId);
  if (!sourcePost) throw ApiError.notFound('Source event');

  const eventRepo = new EventDataRepository(c.env.DB);
  const sourceEventData = await eventRepo.findByPostId(sourceId);
  if (!sourceEventData) throw ApiError.notFound('Source event data');

  const tenantId = c.get('tenantId') || 'org_default';

  // Create cloned post
  const newPost = await postsRepo.create({
    type: 'event',
    title: body.title || `${sourcePost.title} (Copy)`,
    content: sourcePost.content as any,
    status: 'draft',
    authorId: userId,
    organizationId: tenantId,
    ...(sourcePost.excerpt && { excerpt: sourcePost.excerpt }),
    ...(sourcePost.featuredImage && { featuredImage: sourcePost.featuredImage }),
  });

  // Create cloned event data
  await eventRepo.create({
    postId: newPost.id,
    startDate: body.startDate,
    allDay: sourceEventData.allDay,
    timezone: sourceEventData.timezone,
    locationType: sourceEventData.locationType,
    registrationRequired: sourceEventData.registrationRequired,
    isPaid: sourceEventData.isPaid,
    currency: sourceEventData.currency,
    ticketTypes: sourceEventData.ticketTypes,
    ...(body.endDate && { endDate: body.endDate }),
    ...(sourceEventData.locationName && { locationName: sourceEventData.locationName }),
    ...(sourceEventData.locationAddress && { locationAddress: sourceEventData.locationAddress }),
    ...(sourceEventData.locationCity && { locationCity: sourceEventData.locationCity }),
    ...(sourceEventData.locationCountry && { locationCountry: sourceEventData.locationCountry }),
    ...(sourceEventData.locationUrl && { locationUrl: sourceEventData.locationUrl }),
    ...(sourceEventData.capacity && { capacity: sourceEventData.capacity }),
    ...(sourceEventData.priceMin && { priceMin: sourceEventData.priceMin }),
    ...(sourceEventData.priceMax && { priceMax: sourceEventData.priceMax }),
    ...(sourceEventData.organizerName && { organizerName: sourceEventData.organizerName }),
    ...(sourceEventData.organizerEmail && { organizerEmail: sourceEventData.organizerEmail }),
  });

  return c.json({
    success: true,
    data: {
      id: newPost.id,
      slug: newPost.slug,
      title: newPost.title,
      message: 'Event cloned successfully',
    },
  }, 201);
});

/**
 * POST /api/events/:id/checkin
 * Check in an attendee via QR code
 */
events.post('/:id/checkin', requireAuth(), async (c) => {
  const eventId = c.req.param('id');
  const body = await c.req.json<{
    qrCode: string;
  }>();

  if (!body.qrCode) {
    throw ApiError.badRequest('QR code data is required');
  }

  try {
    const decoded = JSON.parse(atob(body.qrCode));

    if (decoded.eventId !== eventId) {
      throw ApiError.badRequest('QR code does not match this event');
    }

    // In a full implementation, you'd store check-ins in a table
    // For now, we return success with the decoded data
    return c.json({
      success: true,
      data: {
        message: 'Check-in successful',
        attendee: {
          name: decoded.name,
          email: decoded.email,
          registrationId: decoded.registrationId,
        },
        checkedInAt: new Date().toISOString(),
      },
    });
  } catch {
    throw ApiError.badRequest('Invalid QR code');
  }
});

/**
 * POST /api/events/:id/remind
 * Trigger WhatsApp reminder for event (requires WhatsApp integration)
 */
events.post('/:id/remind', requireAuth(), async (c) => {
  const eventId = c.req.param('id');
  const body = await c.req.json<{
    phone: string;
    message?: string;
  }>();

  if (!body.phone) {
    throw ApiError.badRequest('Phone number is required');
  }

  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.findById(eventId);
  if (!post) throw ApiError.notFound('Event');

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventData = await eventRepo.findByPostId(eventId);
  if (!eventData) throw ApiError.notFound('Event data');

  const eventDate = new Date(eventData.startDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const message = body.message ||
    `🗓️ Reminder: ${post.title}\n\n📅 ${eventDate}\n📍 ${eventData.locationName || 'TBA'}\n\nSee you there!`;

  // Check if WhatsApp is configured
  const whatsappToken = c.env.WHATSAPP_TOKEN;
  const whatsappPhoneId = c.env.WHATSAPP_PHONE_ID;

  if (!whatsappToken || !whatsappPhoneId) {
    // Return the message for manual sending if WhatsApp isn't configured
    return c.json({
      success: true,
      data: {
        message: 'WhatsApp not configured. Message prepared for manual sending.',
        reminderMessage: message,
        phone: body.phone,
      },
    });
  }

  // Send via WhatsApp Cloud API
  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${whatsappPhoneId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${whatsappToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: body.phone.replace(/\D/g, ''),
          type: 'text',
          text: { body: message },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error);
    }

    return c.json({
      success: true,
      data: {
        message: 'WhatsApp reminder sent successfully',
        phone: body.phone,
      },
    });
  } catch (error) {
    return c.json({
      success: false,
      error: 'Failed to send WhatsApp message',
      data: {
        reminderMessage: message,
        phone: body.phone,
      },
    }, 500);
  }
});

/**
 * GET /api/events/:id/og
 * Generate OG image data for social sharing
 */
events.get('/:id/og', async (c) => {
  const idOrSlug = c.req.param('id');
  const tenantId = c.get('tenantId') || 'org_default';

  const postsRepo = new PostsRepository(c.env.DB);
  let post = await postsRepo.findById(idOrSlug);
  if (!post) {
    post = await postsRepo.findBySlug(idOrSlug, tenantId, 'event');
  }
  if (!post) throw ApiError.notFound('Event');

  const eventRepo = new EventDataRepository(c.env.DB);
  const eventData = await eventRepo.findByPostId(post.id);
  if (!eventData) throw ApiError.notFound('Event data');

  const eventDate = new Date(eventData.startDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Return structured OG data that can be used by frontend or image generator
  // For actual image generation, you'd use Cloudflare Images or Workers AI
  c.header('Cache-Control', 'public, max-age=3600');

  return c.json({
    success: true,
    data: {
      title: post.title,
      description: post.excerpt || `Join us for ${post.title}`,
      date: eventDate,
      time: eventData.allDay ? 'All Day' : new Date(eventData.startDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      location: eventData.locationName || (eventData.locationType === 'virtual' ? 'Online Event' : 'TBA'),
      locationType: eventData.locationType,
      image: post.featuredImage,
      isPaid: eventData.isPaid,
      price: eventData.priceMin ? `$${eventData.priceMin}${eventData.priceMax ? ` - $${eventData.priceMax}` : ''}` : 'Free',
      // SVG template for OG image (can be rendered by frontend)
      svgTemplate: `
        <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#8b5cf6"/>
              <stop offset="100%" style="stop-color:#a855f7"/>
            </linearGradient>
          </defs>
          <rect width="1200" height="630" fill="url(#bg)"/>
          <text x="60" y="280" font-family="system-ui" font-size="56" font-weight="bold" fill="white">${post.title.slice(0, 40)}${post.title.length > 40 ? '...' : ''}</text>
          <text x="60" y="360" font-family="system-ui" font-size="32" fill="rgba(255,255,255,0.9)">📅 ${eventDate}</text>
          <text x="60" y="420" font-family="system-ui" font-size="28" fill="rgba(255,255,255,0.8)">📍 ${eventData.locationName || 'Online'}</text>
          <text x="60" y="580" font-family="system-ui" font-size="24" fill="rgba(255,255,255,0.7)">ZIRO Events</text>
        </svg>
      `.trim(),
    },
  });
});

export { events as eventsRoutes };
