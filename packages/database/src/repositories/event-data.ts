/**
 * Event Data Repository
 * 
 * Enterprise-grade repository for managing event-specific data.
 * Works in conjunction with PostsRepository for the unified content model.
 */

import type { D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, now } from '../utils';

// ============================================================
// Types
// ============================================================

export interface EventData {
  id: string;
  postId: string;
  startDate: string;
  endDate: string | null;
  allDay: boolean;
  timezone: string;
  recurrenceRule: string | null;
  locationType: 'virtual' | 'physical' | 'hybrid';
  locationName: string | null;
  locationAddress: string | null;
  locationCity: string | null;
  locationState: string | null;
  locationCountry: string | null;
  locationPostalCode: string | null;
  locationLat: number | null;
  locationLng: number | null;
  locationUrl: string | null;
  registrationRequired: boolean;
  registrationUrl: string | null;
  registrationDeadline: string | null;
  capacity: number | null;
  registeredCount: number;
  waitlistEnabled: boolean;
  isPaid: boolean;
  priceMin: number | null;
  priceMax: number | null;
  currency: string;
  ticketTypes: TicketType[];
  organizerName: string | null;
  organizerEmail: string | null;
  organizerPhone: string | null;
  organizerUrl: string | null;
  externalEventId: string | null;
  externalSource: string | null;
  icalUid: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketType {
  id: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  quantity?: number;
  soldCount: number;
  salesStart?: string;
  salesEnd?: string;
}

export interface CreateEventDataInput {
  postId: string;
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  timezone?: string;
  recurrenceRule?: string;
  locationType?: 'virtual' | 'physical' | 'hybrid';
  locationName?: string;
  locationAddress?: string;
  locationCity?: string;
  locationState?: string;
  locationCountry?: string;
  locationPostalCode?: string;
  locationLat?: number;
  locationLng?: number;
  locationUrl?: string;
  registrationRequired?: boolean;
  registrationUrl?: string;
  registrationDeadline?: string;
  capacity?: number;
  waitlistEnabled?: boolean;
  isPaid?: boolean;
  priceMin?: number;
  priceMax?: number;
  currency?: string;
  ticketTypes?: TicketType[];
  organizerName?: string;
  organizerEmail?: string;
  organizerPhone?: string;
  organizerUrl?: string;
}

export interface UpdateEventDataInput {
  startDate?: string;
  endDate?: string | null;
  allDay?: boolean;
  timezone?: string;
  recurrenceRule?: string | null;
  locationType?: 'virtual' | 'physical' | 'hybrid';
  locationName?: string | null;
  locationAddress?: string | null;
  locationCity?: string | null;
  locationState?: string | null;
  locationCountry?: string | null;
  locationPostalCode?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  locationUrl?: string | null;
  registrationRequired?: boolean;
  registrationUrl?: string | null;
  registrationDeadline?: string | null;
  capacity?: number | null;
  waitlistEnabled?: boolean;
  isPaid?: boolean;
  priceMin?: number | null;
  priceMax?: number | null;
  currency?: string;
  ticketTypes?: TicketType[];
  organizerName?: string | null;
  organizerEmail?: string | null;
  organizerPhone?: string | null;
  organizerUrl?: string | null;
}

export interface EventFilters {
  upcoming?: boolean;
  past?: boolean;
  startDateFrom?: string;
  startDateTo?: string;
  locationType?: 'virtual' | 'physical' | 'hybrid';
  city?: string;
  country?: string;
  isPaid?: boolean;
  hasCapacity?: boolean;
}

// ============================================================
// Repository
// ============================================================

export class EventDataRepository {
  constructor(private db: D1Database) {}

  /**
   * Create event data for a post
   */
  async create(input: CreateEventDataInput): Promise<EventData> {
    const id = generateId('evt');
    const timestamp = now();

    await this.db
      .prepare(`
        INSERT INTO event_data (
          id, post_id, start_date, end_date, all_day, timezone, recurrence_rule,
          location_type, location_name, location_address, location_city, location_state,
          location_country, location_postal_code, location_lat, location_lng, location_url,
          registration_required, registration_url, registration_deadline, capacity, waitlist_enabled,
          is_paid, price_min, price_max, currency, ticket_types,
          organizer_name, organizer_email, organizer_phone, organizer_url,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id,
        input.postId,
        input.startDate,
        input.endDate ?? null,
        input.allDay ? 1 : 0,
        input.timezone ?? 'UTC',
        input.recurrenceRule ?? null,
        input.locationType ?? 'physical',
        input.locationName ?? null,
        input.locationAddress ?? null,
        input.locationCity ?? null,
        input.locationState ?? null,
        input.locationCountry ?? null,
        input.locationPostalCode ?? null,
        input.locationLat ?? null,
        input.locationLng ?? null,
        input.locationUrl ?? null,
        input.registrationRequired ? 1 : 0,
        input.registrationUrl ?? null,
        input.registrationDeadline ?? null,
        input.capacity ?? null,
        input.waitlistEnabled ? 1 : 0,
        input.isPaid ? 1 : 0,
        input.priceMin ?? null,
        input.priceMax ?? null,
        input.currency ?? 'USD',
        JSON.stringify(input.ticketTypes ?? []),
        input.organizerName ?? null,
        input.organizerEmail ?? null,
        input.organizerPhone ?? null,
        input.organizerUrl ?? null,
        timestamp,
        timestamp
      )
      .run();

    const eventData = await this.findByPostId(input.postId);
    if (!eventData) throw new Error('Failed to create event data');
    return eventData;
  }

  /**
   * Find event data by post ID
   */
  async findByPostId(postId: string): Promise<EventData | null> {
    const result = await this.db
      .prepare('SELECT * FROM event_data WHERE post_id = ?')
      .bind(postId)
      .first<Record<string, unknown>>();

    return result ? this.mapEventData(result) : null;
  }

  /**
   * Update event data
   */
  async update(postId: string, input: UpdateEventDataInput): Promise<EventData | null> {
    const existing = await this.findByPostId(postId);
    if (!existing) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    // Build dynamic update query
    const fields: Array<[keyof UpdateEventDataInput, string]> = [
      ['startDate', 'start_date'],
      ['endDate', 'end_date'],
      ['timezone', 'timezone'],
      ['recurrenceRule', 'recurrence_rule'],
      ['locationType', 'location_type'],
      ['locationName', 'location_name'],
      ['locationAddress', 'location_address'],
      ['locationCity', 'location_city'],
      ['locationState', 'location_state'],
      ['locationCountry', 'location_country'],
      ['locationPostalCode', 'location_postal_code'],
      ['locationLat', 'location_lat'],
      ['locationLng', 'location_lng'],
      ['locationUrl', 'location_url'],
      ['registrationUrl', 'registration_url'],
      ['registrationDeadline', 'registration_deadline'],
      ['capacity', 'capacity'],
      ['priceMin', 'price_min'],
      ['priceMax', 'price_max'],
      ['currency', 'currency'],
      ['organizerName', 'organizer_name'],
      ['organizerEmail', 'organizer_email'],
      ['organizerPhone', 'organizer_phone'],
      ['organizerUrl', 'organizer_url'],
    ];

    for (const [key, column] of fields) {
      if (input[key] !== undefined) {
        updates.push(`${column} = ?`);
        values.push(input[key]);
      }
    }

    // Boolean fields
    if (input.allDay !== undefined) {
      updates.push('all_day = ?');
      values.push(input.allDay ? 1 : 0);
    }
    if (input.registrationRequired !== undefined) {
      updates.push('registration_required = ?');
      values.push(input.registrationRequired ? 1 : 0);
    }
    if (input.waitlistEnabled !== undefined) {
      updates.push('waitlist_enabled = ?');
      values.push(input.waitlistEnabled ? 1 : 0);
    }
    if (input.isPaid !== undefined) {
      updates.push('is_paid = ?');
      values.push(input.isPaid ? 1 : 0);
    }

    // JSON field
    if (input.ticketTypes !== undefined) {
      updates.push('ticket_types = ?');
      values.push(JSON.stringify(input.ticketTypes));
    }

    if (updates.length === 0) return existing;

    updates.push('updated_at = ?');
    values.push(now());
    values.push(postId);

    await this.db
      .prepare(`UPDATE event_data SET ${updates.join(', ')} WHERE post_id = ?`)
      .bind(...values)
      .run();

    return this.findByPostId(postId);
  }

  /**
   * Delete event data
   */
  async delete(postId: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM event_data WHERE post_id = ?')
      .bind(postId)
      .run();
    return result.meta.changes > 0;
  }

  /**
   * Find upcoming events
   */
  async findUpcoming(
    pagination: PaginationParams = {},
    filters: EventFilters = {}
  ): Promise<{ events: EventData[]; postIds: string[]; meta: ApiMeta }> {
    return this.findEvents({ ...filters, upcoming: true }, pagination);
  }

  /**
   * Find events with filters
   */
  async findEvents(
    filters: EventFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ events: EventData[]; postIds: string[]; meta: ApiMeta }> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    // Join with posts to filter by status
    let query = `
      SELECT e.* FROM event_data e
      INNER JOIN posts p ON e.post_id = p.id
      WHERE p.status = 'published' AND p.type = 'event'
    `;

    const currentDate = new Date().toISOString();

    if (filters.upcoming) {
      conditions.push('e.start_date >= ?');
      values.push(currentDate);
    }

    if (filters.past) {
      conditions.push('e.start_date < ?');
      values.push(currentDate);
    }

    if (filters.startDateFrom) {
      conditions.push('e.start_date >= ?');
      values.push(filters.startDateFrom);
    }

    if (filters.startDateTo) {
      conditions.push('e.start_date <= ?');
      values.push(filters.startDateTo);
    }

    if (filters.locationType) {
      conditions.push('e.location_type = ?');
      values.push(filters.locationType);
    }

    if (filters.city) {
      conditions.push('e.location_city = ?');
      values.push(filters.city);
    }

    if (filters.country) {
      conditions.push('e.location_country = ?');
      values.push(filters.country);
    }

    if (filters.isPaid !== undefined) {
      conditions.push('e.is_paid = ?');
      values.push(filters.isPaid ? 1 : 0);
    }

    if (filters.hasCapacity) {
      conditions.push('(e.capacity IS NULL OR e.registered_count < e.capacity)');
    }

    if (conditions.length > 0) {
      query += ` AND ${conditions.join(' AND ')}`;
    }

    // Count total
    const countQuery = query.replace('SELECT e.*', 'SELECT COUNT(*) as count');
    const countResult = await this.db
      .prepare(countQuery)
      .bind(...values)
      .first<{ count: number }>();
    
    const total = countResult?.count ?? 0;

    // Add sorting and pagination
    query += ' ORDER BY e.start_date ASC';
    
    const page = pagination.page ?? 1;
    const perPage = pagination.perPage ?? 20;
    query += ` LIMIT ? OFFSET ?`;
    values.push(perPage, (page - 1) * perPage);

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .all<Record<string, unknown>>();

    const events = result.results.map(row => this.mapEventData(row));

    return {
      events,
      postIds: events.map(e => e.postId),
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Find events in a date range (for calendar view)
   */
  async findByDateRange(
    startDate: string,
    endDate: string
  ): Promise<EventData[]> {
    const result = await this.db
      .prepare(`
        SELECT e.* FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'event'
          AND e.start_date >= ? AND e.start_date <= ?
        ORDER BY e.start_date ASC
      `)
      .bind(startDate, endDate)
      .all<Record<string, unknown>>();

    return result.results.map(row => this.mapEventData(row));
  }

  /**
   * Find events by location (geo search)
   */
  async findNearby(
    lat: number,
    lng: number,
    radiusKm: number = 50
  ): Promise<EventData[]> {
    // Using Haversine formula approximation for SQLite
    const result = await this.db
      .prepare(`
        SELECT e.*, 
          (6371 * acos(cos(radians(?)) * cos(radians(e.location_lat)) 
          * cos(radians(e.location_lng) - radians(?)) 
          + sin(radians(?)) * sin(radians(e.location_lat)))) AS distance
        FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published' AND p.type = 'event'
          AND e.location_lat IS NOT NULL
          AND e.start_date >= datetime('now')
        HAVING distance < ?
        ORDER BY distance ASC
        LIMIT 50
      `)
      .bind(lat, lng, lat, radiusKm)
      .all<Record<string, unknown>>();

    return result.results.map(row => this.mapEventData(row));
  }

  /**
   * Increment registration count
   */
  async incrementRegistrationCount(postId: string): Promise<void> {
    await this.db
      .prepare('UPDATE event_data SET registered_count = registered_count + 1, updated_at = ? WHERE post_id = ?')
      .bind(now(), postId)
      .run();
  }

  /**
   * Decrement registration count
   */
  async decrementRegistrationCount(postId: string): Promise<void> {
    await this.db
      .prepare('UPDATE event_data SET registered_count = MAX(0, registered_count - 1), updated_at = ? WHERE post_id = ?')
      .bind(now(), postId)
      .run();
  }

  /**
   * Check if event has available capacity
   */
  async hasCapacity(postId: string): Promise<boolean> {
    const result = await this.db
      .prepare('SELECT capacity, registered_count FROM event_data WHERE post_id = ?')
      .bind(postId)
      .first<{ capacity: number | null; registered_count: number }>();

    if (!result) return false;
    if (result.capacity === null) return true; // No capacity limit
    return result.registered_count < result.capacity;
  }

  /**
   * Get event statistics
   */
  async getStats(): Promise<{
    total: number;
    upcoming: number;
    past: number;
    thisMonth: number;
    totalRegistrations: number;
  }> {
    const currentDate = new Date().toISOString();
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    const results = await this.db.batch([
      this.db.prepare(`
        SELECT COUNT(*) as count FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published'
      `),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published' AND e.start_date >= ?
      `).bind(currentDate),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published' AND e.start_date < ?
      `).bind(currentDate),
      this.db.prepare(`
        SELECT COUNT(*) as count FROM event_data e
        INNER JOIN posts p ON e.post_id = p.id
        WHERE p.status = 'published' AND e.start_date >= ? AND e.start_date < ?
      `).bind(startOfMonth.toISOString(), endOfMonth.toISOString()),
      this.db.prepare(`SELECT SUM(registered_count) as total FROM event_data`),
    ]);

    const getCount = (r: unknown): number => {
      const res = r as { results?: Array<{ count?: number; total?: number }> };
      return res?.results?.[0]?.count ?? res?.results?.[0]?.total ?? 0;
    };

    return {
      total: getCount(results[0]),
      upcoming: getCount(results[1]),
      past: getCount(results[2]),
      thisMonth: getCount(results[3]),
      totalRegistrations: getCount(results[4]),
    };
  }

  /**
   * Map database row to EventData object
   */
  private mapEventData(row: Record<string, unknown>): EventData {
    return {
      id: row.id as string,
      postId: row.post_id as string,
      startDate: row.start_date as string,
      endDate: row.end_date as string | null,
      allDay: Boolean(row.all_day),
      timezone: row.timezone as string,
      recurrenceRule: row.recurrence_rule as string | null,
      locationType: row.location_type as 'virtual' | 'physical' | 'hybrid',
      locationName: row.location_name as string | null,
      locationAddress: row.location_address as string | null,
      locationCity: row.location_city as string | null,
      locationState: row.location_state as string | null,
      locationCountry: row.location_country as string | null,
      locationPostalCode: row.location_postal_code as string | null,
      locationLat: row.location_lat as number | null,
      locationLng: row.location_lng as number | null,
      locationUrl: row.location_url as string | null,
      registrationRequired: Boolean(row.registration_required),
      registrationUrl: row.registration_url as string | null,
      registrationDeadline: row.registration_deadline as string | null,
      capacity: row.capacity as number | null,
      registeredCount: (row.registered_count as number) ?? 0,
      waitlistEnabled: Boolean(row.waitlist_enabled),
      isPaid: Boolean(row.is_paid),
      priceMin: row.price_min as number | null,
      priceMax: row.price_max as number | null,
      currency: (row.currency as string) ?? 'USD',
      ticketTypes: JSON.parse((row.ticket_types as string) ?? '[]'),
      organizerName: row.organizer_name as string | null,
      organizerEmail: row.organizer_email as string | null,
      organizerPhone: row.organizer_phone as string | null,
      organizerUrl: row.organizer_url as string | null,
      externalEventId: row.external_event_id as string | null,
      externalSource: row.external_source as string | null,
      icalUid: row.ical_uid as string | null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
