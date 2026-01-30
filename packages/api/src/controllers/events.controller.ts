import { Context } from 'hono';
import { Env } from '@ziro/types';
import { EventDataRepository, PostsRepository } from '@ziro/database';

export class EventsController {
    /**
     * List events with filtering
     */
    static async list(c: Context<{ Bindings: Env }>) {
        const {
            upcoming,
            past,
            startFrom,
            startTo,
            city,
            country,
            locationType,
            isPaid,
            hasCapacity,
            page = '1',
            perPage = '20',
        } = c.req.query();

        // DEBUG: Log filters
        console.log('Events List Filters:', { upcoming, past, page, perPage });

        const eventRepo = new EventDataRepository(c.env.DB);

        const { events: eventList, meta } = await eventRepo.findEvents(
            {
                upcoming: upcoming === 'true',
                past: past === 'true',
                ...(startFrom && { startDateFrom: startFrom }),
                ...(startTo && { startDateTo: startTo }),
                ...(city && { city }),
                ...(country && { country }),
                ...(locationType && { locationType: locationType as 'virtual' | 'physical' | 'hybrid' }),
                ...(isPaid !== undefined && { isPaid: isPaid === 'true' }),
                hasCapacity: hasCapacity === 'true',
            },
            {
                page: parseInt(page),
                perPage: parseInt(perPage),
            }
        );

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
                status: post?.status,
                publishedAt: post?.publishedAt,
                // Flattened Event data
                startDate: event.startDate,
                endDate: event.endDate,
                allDay: event.allDay,
                timezone: event.timezone,
                locationType: event.locationType,
                locationName: event.locationName,
                locationCity: event.locationCity,
                locationCountry: event.locationCountry,
                locationUrl: event.locationUrl,
                isPaid: event.isPaid,
                priceMin: event.priceMin,
                priceMax: event.priceMax,
                currency: event.currency,
                capacity: event.capacity,
                registeredCount: event.registeredCount,
                spotsAvailable: event.capacity ? event.capacity - event.registeredCount : null,
            };
        });

        c.header('X-Total-Count', String(meta.total));
        c.header('X-Page', String(meta.page));
        c.header('X-Per-Page', String(meta.perPage));
        c.header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');

        return c.json({
            success: true,
            data: enrichedEvents,
            meta,
        });
    }
}
