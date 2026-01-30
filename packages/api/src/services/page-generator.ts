/**
 * AI Page Generator Service
 * 
 * Uses Workers AI to generate page layouts based on verticals.
 * Integrates with MCP for chat-based page creation.
 */

import type { Env, ZiroNode } from '@ziro/types';

// Vertical definitions with context for AI
export const VERTICALS = {
    // Food & Hospitality
    restaurant: {
        id: 'restaurant',
        name: 'Restaurante / Cafetería',
        icon: '🍽️',
        category: 'food',
        context: 'menú, horarios, reservas, galería de platos, ubicación',
        suggestedPages: ['home', 'menu', 'about', 'contact', 'gallery'],
    },
    bakery: {
        id: 'bakery',
        name: 'Panadería / Pastelería',
        icon: '🥐',
        category: 'food',
        context: 'productos horneados, pasteles personalizados, pedidos, recetas',
        suggestedPages: ['home', 'products', 'custom-orders', 'about', 'contact'],
    },
    foodtruck: {
        id: 'foodtruck',
        name: 'Food Truck / Delivery',
        icon: '🚚',
        category: 'food',
        context: 'menú móvil, ubicaciones, horarios, pedidos online, eventos',
        suggestedPages: ['home', 'menu', 'locations', 'order', 'contact'],
    },
    hotel: {
        id: 'hotel',
        name: 'Hotel / Hospedaje',
        icon: '🏨',
        category: 'hospitality',
        context: 'habitaciones, reservas, amenidades, tarifas, ubicación',
        suggestedPages: ['home', 'rooms', 'amenities', 'booking', 'contact'],
    },

    // Health & Wellness
    gym: {
        id: 'gym',
        name: 'Gimnasio / Fitness',
        icon: '💪',
        category: 'health',
        context: 'clases, membresías, entrenadores, horarios, equipamiento',
        suggestedPages: ['home', 'classes', 'trainers', 'pricing', 'contact'],
    },
    salon: {
        id: 'salon',
        name: 'Salón de Belleza',
        icon: '💇',
        category: 'health',
        context: 'servicios, precios, galería, equipo, reservas online',
        suggestedPages: ['home', 'services', 'gallery', 'team', 'booking'],
    },
    clinic: {
        id: 'clinic',
        name: 'Clínica / Salud',
        icon: '🏥',
        category: 'health',
        context: 'servicios médicos, doctores, citas, ubicación, seguros',
        suggestedPages: ['home', 'services', 'doctors', 'appointments', 'contact'],
    },
    spa: {
        id: 'spa',
        name: 'Spa / Wellness',
        icon: '🧘',
        category: 'health',
        context: 'tratamientos, masajes, paquetes, reservas, ambiente relajante',
        suggestedPages: ['home', 'treatments', 'packages', 'booking', 'contact'],
    },
    dental: {
        id: 'dental',
        name: 'Clínica Dental',
        icon: '🦷',
        category: 'health',
        context: 'tratamientos dentales, especialistas, citas, emergencias',
        suggestedPages: ['home', 'services', 'team', 'appointments', 'contact'],
    },

    // Professional Services
    agency: {
        id: 'agency',
        name: 'Agencia / Consultora',
        icon: '💼',
        category: 'professional',
        context: 'portfolio, equipo, casos de éxito, servicios, contacto',
        suggestedPages: ['home', 'services', 'portfolio', 'team', 'contact'],
    },
    legal: {
        id: 'legal',
        name: 'Bufete / Abogados',
        icon: '⚖️',
        category: 'professional',
        context: 'áreas de práctica, abogados, casos, consultas, honorarios',
        suggestedPages: ['home', 'practice-areas', 'attorneys', 'contact', 'faq'],
    },
    accounting: {
        id: 'accounting',
        name: 'Contabilidad / Finanzas',
        icon: '📊',
        category: 'professional',
        context: 'servicios fiscales, auditoría, consultoría, clientes, tarifas',
        suggestedPages: ['home', 'services', 'team', 'resources', 'contact'],
    },
    insurance: {
        id: 'insurance',
        name: 'Seguros',
        icon: '🛡️',
        category: 'professional',
        context: 'tipos de seguros, cotizaciones, reclamaciones, agentes',
        suggestedPages: ['home', 'products', 'quote', 'claims', 'contact'],
    },

    // Retail & Commerce
    ecommerce: {
        id: 'ecommerce',
        name: 'Tienda Online',
        icon: '🛍️',
        category: 'retail',
        context: 'productos, categorías, carrito, checkout, ofertas',
        suggestedPages: ['home', 'products', 'categories', 'about', 'contact'],
    },
    boutique: {
        id: 'boutique',
        name: 'Boutique / Moda',
        icon: '👗',
        category: 'retail',
        context: 'colecciones, temporadas, lookbook, tiendas, eventos',
        suggestedPages: ['home', 'collections', 'lookbook', 'stores', 'contact'],
    },
    jewelry: {
        id: 'jewelry',
        name: 'Joyería',
        icon: '💎',
        category: 'retail',
        context: 'colecciones, diseño personalizado, materiales, galería',
        suggestedPages: ['home', 'collections', 'custom', 'gallery', 'contact'],
    },

    // Education & Training
    education: {
        id: 'education',
        name: 'Educación / Cursos',
        icon: '📚',
        category: 'education',
        context: 'cursos, profesores, inscripción, calendario, testimonios',
        suggestedPages: ['home', 'courses', 'teachers', 'enrollment', 'contact'],
    },
    coaching: {
        id: 'coaching',
        name: 'Coaching / Mentoría',
        icon: '🎯',
        category: 'education',
        context: 'programas, coach, testimonios, sesiones, recursos',
        suggestedPages: ['home', 'programs', 'about', 'testimonials', 'contact'],
    },
    driving: {
        id: 'driving',
        name: 'Autoescuela',
        icon: '🚗',
        category: 'education',
        context: 'cursos, precios, horarios, instructores, vehículos',
        suggestedPages: ['home', 'courses', 'pricing', 'instructors', 'contact'],
    },

    // Real Estate & Construction
    realestate: {
        id: 'realestate',
        name: 'Inmobiliaria',
        icon: '🏠',
        category: 'realestate',
        context: 'propiedades, agentes, búsqueda, tipos, ubicaciones',
        suggestedPages: ['home', 'properties', 'agents', 'search', 'contact'],
    },
    construction: {
        id: 'construction',
        name: 'Construcción / Obras',
        icon: '🏗️',
        category: 'realestate',
        context: 'proyectos, servicios, portfolio, equipo, presupuestos',
        suggestedPages: ['home', 'services', 'projects', 'team', 'contact'],
    },
    architecture: {
        id: 'architecture',
        name: 'Arquitectura / Diseño',
        icon: '📐',
        category: 'realestate',
        context: 'proyectos, estudio, proceso, premios, contacto',
        suggestedPages: ['home', 'projects', 'studio', 'process', 'contact'],
    },

    // Events & Entertainment
    events: {
        id: 'events',
        name: 'Eventos / Entretenimiento',
        icon: '🎉',
        category: 'events',
        context: 'calendario, tickets, artistas, sedes, galería',
        suggestedPages: ['home', 'events', 'venues', 'gallery', 'contact'],
    },
    wedding: {
        id: 'wedding',
        name: 'Bodas / Wedding Planner',
        icon: '💒',
        category: 'events',
        context: 'servicios, galería, paquetes, testimonios, proceso',
        suggestedPages: ['home', 'services', 'gallery', 'packages', 'contact'],
    },
    photography: {
        id: 'photography',
        name: 'Fotografía',
        icon: '📷',
        category: 'events',
        context: 'portfolio, servicios, precios, reservas, galería',
        suggestedPages: ['home', 'portfolio', 'services', 'pricing', 'contact'],
    },
    music: {
        id: 'music',
        name: 'Música / Banda / DJ',
        icon: '🎵',
        category: 'events',
        context: 'shows, discografía, bio, videos, booking',
        suggestedPages: ['home', 'music', 'shows', 'about', 'contact'],
    },

    // Automotive
    automotive: {
        id: 'automotive',
        name: 'Taller / Mecánico',
        icon: '🔧',
        category: 'automotive',
        context: 'servicios, marcas, citas, presupuestos, garantía',
        suggestedPages: ['home', 'services', 'brands', 'appointment', 'contact'],
    },
    cardealer: {
        id: 'cardealer',
        name: 'Concesionario',
        icon: '🚙',
        category: 'automotive',
        context: 'inventario, financiación, test drive, ofertas, servicios',
        suggestedPages: ['home', 'inventory', 'financing', 'services', 'contact'],
    },

    // Pets
    veterinary: {
        id: 'veterinary',
        name: 'Veterinaria',
        icon: '🐾',
        category: 'pets',
        context: 'servicios, especialidades, equipo, emergencias, mascotas',
        suggestedPages: ['home', 'services', 'team', 'emergency', 'contact'],
    },
    petshop: {
        id: 'petshop',
        name: 'Tienda de Mascotas',
        icon: '🐕',
        category: 'pets',
        context: 'productos, mascotas, servicios, adopción, consejos',
        suggestedPages: ['home', 'products', 'pets', 'services', 'contact'],
    },

    // Tech & Digital
    tech: {
        id: 'tech',
        name: 'Tech / SaaS',
        icon: '💻',
        category: 'tech',
        context: 'producto, características, precios, demo, integraciones',
        suggestedPages: ['home', 'features', 'pricing', 'demo', 'contact'],
    },
    startup: {
        id: 'startup',
        name: 'Startup',
        icon: '🚀',
        category: 'tech',
        context: 'producto, equipo, inversores, blog, carreras',
        suggestedPages: ['home', 'product', 'team', 'investors', 'contact'],
    },

    // Non-profit & Community
    nonprofit: {
        id: 'nonprofit',
        name: 'ONG / Non-profit',
        icon: '🤝',
        category: 'nonprofit',
        context: 'misión, programas, donaciones, voluntariado, impacto',
        suggestedPages: ['home', 'about', 'programs', 'donate', 'contact'],
    },
    church: {
        id: 'church',
        name: 'Iglesia / Comunidad',
        icon: '⛪',
        category: 'nonprofit',
        context: 'servicios, eventos, ministerios, historia, donaciones',
        suggestedPages: ['home', 'services', 'events', 'ministries', 'contact'],
    },

    // Sports & Recreation
    sports: {
        id: 'sports',
        name: 'Club Deportivo',
        icon: '⚽',
        category: 'sports',
        context: 'equipos, horarios, instalaciones, inscripción, noticias',
        suggestedPages: ['home', 'teams', 'schedule', 'facilities', 'contact'],
    },
    martialarts: {
        id: 'martialarts',
        name: 'Artes Marciales',
        icon: '🥋',
        category: 'sports',
        context: 'clases, estilos, instructores, horarios, torneos',
        suggestedPages: ['home', 'classes', 'instructors', 'schedule', 'contact'],
    },

    // Creative & Art
    art: {
        id: 'art',
        name: 'Galería / Arte',
        icon: '🎨',
        category: 'creative',
        context: 'exhibiciones, artistas, obras, eventos, ventas',
        suggestedPages: ['home', 'exhibitions', 'artists', 'events', 'contact'],
    },
    tattoo: {
        id: 'tattoo',
        name: 'Estudio de Tatuajes',
        icon: '💉',
        category: 'creative',
        context: 'artistas, estilos, galería, citas, cuidados',
        suggestedPages: ['home', 'artists', 'gallery', 'booking', 'aftercare'],
    },

    // Home Services
    cleaning: {
        id: 'cleaning',
        name: 'Limpieza / Hogar',
        icon: '🧹',
        category: 'homeservices',
        context: 'servicios, tarifas, reservas, áreas, productos',
        suggestedPages: ['home', 'services', 'pricing', 'booking', 'contact'],
    },
    plumber: {
        id: 'plumber',
        name: 'Fontanería / Plomería',
        icon: '🔧',
        category: 'homeservices',
        context: 'servicios, emergencias, presupuestos, áreas, garantía',
        suggestedPages: ['home', 'services', 'emergency', 'quote', 'contact'],
    },
    electrician: {
        id: 'electrician',
        name: 'Electricista',
        icon: '⚡',
        category: 'homeservices',
        context: 'servicios, instalaciones, reparaciones, certificaciones',
        suggestedPages: ['home', 'services', 'projects', 'quote', 'contact'],
    },
    locksmith: {
        id: 'locksmith',
        name: 'Cerrajería',
        icon: '🔐',
        category: 'homeservices',
        context: 'servicios, emergencias 24h, llaves, cerraduras, seguridad',
        suggestedPages: ['home', 'services', 'emergency', 'pricing', 'contact'],
    },
    landscaping: {
        id: 'landscaping',
        name: 'Jardinería / Paisajismo',
        icon: '🌳',
        category: 'homeservices',
        context: 'servicios, diseño, mantenimiento, proyectos, galería',
        suggestedPages: ['home', 'services', 'gallery', 'quote', 'contact'],
    },
    moving: {
        id: 'moving',
        name: 'Mudanzas / Transporte',
        icon: '📦',
        category: 'homeservices',
        context: 'servicios, tarifas, áreas, cotización, embalaje',
        suggestedPages: ['home', 'services', 'pricing', 'quote', 'contact'],
    },
    hvac: {
        id: 'hvac',
        name: 'Climatización / HVAC',
        icon: '❄️',
        category: 'homeservices',
        context: 'instalación, reparación, mantenimiento, marcas, emergencias',
        suggestedPages: ['home', 'services', 'brands', 'quote', 'contact'],
    },

    // Beauty & Personal Care
    barbershop: {
        id: 'barbershop',
        name: 'Barbería',
        icon: '💈',
        category: 'beauty',
        context: 'servicios, barberos, galería, citas, productos',
        suggestedPages: ['home', 'services', 'team', 'gallery', 'booking'],
    },
    nails: {
        id: 'nails',
        name: 'Uñas / Manicura',
        icon: '💅',
        category: 'beauty',
        context: 'servicios, diseños, galería, precios, citas',
        suggestedPages: ['home', 'services', 'gallery', 'pricing', 'booking'],
    },
    lashes: {
        id: 'lashes',
        name: 'Pestañas / Cejas',
        icon: '👁️',
        category: 'beauty',
        context: 'extensiones, microblading, galería, precios, citas',
        suggestedPages: ['home', 'services', 'gallery', 'pricing', 'booking'],
    },
    cosmetics: {
        id: 'cosmetics',
        name: 'Cosmética / Maquillaje',
        icon: '💄',
        category: 'beauty',
        context: 'productos, servicios, tutoriales, tienda, blog',
        suggestedPages: ['home', 'products', 'services', 'tutorials', 'contact'],
    },

    // Family & Care
    childcare: {
        id: 'childcare',
        name: 'Guardería / Childcare',
        icon: '👶',
        category: 'family',
        context: 'programas, edades, instalaciones, equipo, inscripción',
        suggestedPages: ['home', 'programs', 'facilities', 'team', 'enrollment'],
    },
    eldercare: {
        id: 'eldercare',
        name: 'Cuidado de Mayores',
        icon: '👴',
        category: 'family',
        context: 'servicios, instalaciones, personal, actividades, contacto',
        suggestedPages: ['home', 'services', 'facilities', 'activities', 'contact'],
    },
    tutoring: {
        id: 'tutoring',
        name: 'Clases Particulares',
        icon: '📝',
        category: 'family',
        context: 'materias, profesores, horarios, precios, online',
        suggestedPages: ['home', 'subjects', 'tutors', 'pricing', 'contact'],
    },

    // Media & Production
    videoproduction: {
        id: 'videoproduction',
        name: 'Producción de Video',
        icon: '🎬',
        category: 'media',
        context: 'servicios, portfolio, equipo, proceso, clientes',
        suggestedPages: ['home', 'services', 'portfolio', 'process', 'contact'],
    },
    podcast: {
        id: 'podcast',
        name: 'Podcast / Audio',
        icon: '🎙️',
        category: 'media',
        context: 'episodios, hosts, patrocinadores, suscripción, contacto',
        suggestedPages: ['home', 'episodes', 'about', 'sponsors', 'contact'],
    },
    radio: {
        id: 'radio',
        name: 'Radio / Emisora',
        icon: '📻',
        category: 'media',
        context: 'programación, locutores, en vivo, podcasts, publicidad',
        suggestedPages: ['home', 'schedule', 'hosts', 'listen', 'contact'],
    },
    printshop: {
        id: 'printshop',
        name: 'Imprenta / Diseño',
        icon: '🖨️',
        category: 'media',
        context: 'servicios, productos, precios, pedidos, galería',
        suggestedPages: ['home', 'services', 'products', 'pricing', 'contact'],
    },

    // Logistics & B2B
    logistics: {
        id: 'logistics',
        name: 'Logística / Transporte',
        icon: '🚛',
        category: 'logistics',
        context: 'servicios, flota, rutas, seguimiento, cotización',
        suggestedPages: ['home', 'services', 'fleet', 'tracking', 'contact'],
    },
    warehouse: {
        id: 'warehouse',
        name: 'Almacén / Storage',
        icon: '🏭',
        category: 'logistics',
        context: 'espacios, tarifas, ubicación, seguridad, servicios',
        suggestedPages: ['home', 'spaces', 'pricing', 'location', 'contact'],
    },
    security: {
        id: 'security',
        name: 'Seguridad Privada',
        icon: '🛡️',
        category: 'logistics',
        context: 'servicios, vigilancia, sistemas, personal, clientes',
        suggestedPages: ['home', 'services', 'systems', 'team', 'contact'],
    },

    // Gaming & Entertainment
    gaming: {
        id: 'gaming',
        name: 'Gaming / Esports',
        icon: '🎮',
        category: 'gaming',
        context: 'equipos, torneos, streaming, tienda, comunidad',
        suggestedPages: ['home', 'teams', 'tournaments', 'shop', 'contact'],
    },
    arcade: {
        id: 'arcade',
        name: 'Arcade / Sala de Juegos',
        icon: '🕹️',
        category: 'gaming',
        context: 'juegos, precios, eventos, fiestas, ubicación',
        suggestedPages: ['home', 'games', 'pricing', 'events', 'contact'],
    },
    escaperoom: {
        id: 'escaperoom',
        name: 'Escape Room',
        icon: '🔓',
        category: 'gaming',
        context: 'salas, dificultad, reservas, grupos, corporativo',
        suggestedPages: ['home', 'rooms', 'booking', 'groups', 'contact'],
    },

    // Crafts & DIY
    woodworking: {
        id: 'woodworking',
        name: 'Carpintería / Madera',
        icon: '🪵',
        category: 'crafts',
        context: 'productos, proyectos, personalizado, galería, proceso',
        suggestedPages: ['home', 'products', 'custom', 'gallery', 'contact'],
    },
    sewing: {
        id: 'sewing',
        name: 'Costura / Arreglos',
        icon: '🧵',
        category: 'crafts',
        context: 'servicios, arreglos, diseño, precios, citas',
        suggestedPages: ['home', 'services', 'pricing', 'gallery', 'contact'],
    },
    pottery: {
        id: 'pottery',
        name: 'Cerámica / Artesanía',
        icon: '🏺',
        category: 'crafts',
        context: 'productos, talleres, galería, tienda, proceso',
        suggestedPages: ['home', 'products', 'workshops', 'gallery', 'shop'],
    },

    // Food Services
    catering: {
        id: 'catering',
        name: 'Catering / Banquetes',
        icon: '🍴',
        category: 'foodservice',
        context: 'menús, eventos, paquetes, galería, cotización',
        suggestedPages: ['home', 'menus', 'events', 'gallery', 'contact'],
    },
    winery: {
        id: 'winery',
        name: 'Bodega / Viñedo',
        icon: '🍷',
        category: 'foodservice',
        context: 'vinos, visitas, catas, tienda, historia',
        suggestedPages: ['home', 'wines', 'tours', 'shop', 'about'],
    },
    brewery: {
        id: 'brewery',
        name: 'Cervecería Artesanal',
        icon: '🍺',
        category: 'foodservice',
        context: 'cervezas, taproom, tours, tienda, proceso',
        suggestedPages: ['home', 'beers', 'taproom', 'shop', 'about'],
    },
    coffeeshop: {
        id: 'coffeeshop',
        name: 'Cafetería Especialidad',
        icon: '☕',
        category: 'foodservice',
        context: 'menú, granos, métodos, ubicación, eventos',
        suggestedPages: ['home', 'menu', 'beans', 'location', 'events'],
    },

    // Travel & Tourism
    travel: {
        id: 'travel',
        name: 'Agencia de Viajes',
        icon: '✈️',
        category: 'travel',
        context: 'destinos, paquetes, ofertas, reservas, testimonios',
        suggestedPages: ['home', 'destinations', 'packages', 'booking', 'contact'],
    },
    tourguide: {
        id: 'tourguide',
        name: 'Tours / Guía Turístico',
        icon: '🗺️',
        category: 'travel',
        context: 'tours, itinerarios, idiomas, reservas, reseñas',
        suggestedPages: ['home', 'tours', 'itineraries', 'booking', 'reviews'],
    },
    camping: {
        id: 'camping',
        name: 'Camping / Glamping',
        icon: '⛺',
        category: 'travel',
        context: 'alojamientos, actividades, tarifas, ubicación, reservas',
        suggestedPages: ['home', 'accommodations', 'activities', 'booking', 'contact'],
    },
    rental: {
        id: 'rental',
        name: 'Alquiler (Coches, Barcos)',
        icon: '🚤',
        category: 'travel',
        context: 'vehículos, tarifas, reservas, seguros, ubicaciones',
        suggestedPages: ['home', 'vehicles', 'pricing', 'booking', 'contact'],
    },
} as const;

export type VerticalId = keyof typeof VERTICALS;

// Page types that can be generated
export type PageType = 'home' | 'about' | 'services' | 'contact' | 'gallery' | 'products' | 'events' | 'team' | 'pricing' | 'faq';

// Style presets
export type StylePreset = 'modern' | 'minimal' | 'bold' | 'elegant' | 'playful';

interface GeneratePageOptions {
    vertical: VerticalId;
    pageType: PageType;
    style: StylePreset;
    businessName: string;
    businessDescription?: string;
    primaryColor?: string;
    includeElements?: ('hero' | 'features' | 'testimonials' | 'cta' | 'gallery' | 'form' | 'pricing' | 'team')[];
}

interface GeneratedPage {
    title: string;
    slug: string;
    content: ZiroNode[];
    meta: {
        vertical: VerticalId;
        aiGenerated: boolean;
        style: StylePreset;
    };
}

/**
 * Generate unique ID for ZiroNode
 */
function generateId(): string {
    return `node_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Create a ZiroNode with auto-generated ID
 */
function createNode(
    type: string,
    props: Record<string, unknown>,
    children: ZiroNode[] = []
): ZiroNode {
    return {
        id: generateId(),
        type,
        props,
        children,
    };
}

/**
 * Add IDs to all nodes in a tree (for AI-generated content)
 */
function ensureNodeIds(nodes: any[]): ZiroNode[] {
    return nodes.map((node) => ({
        id: node.id || generateId(),
        type: node.type || 'section',
        props: node.props || {},
        children: node.children ? ensureNodeIds(node.children) : [],
    }));
}

/**
 * AI Page Generator using Workers AI
 */
export class AIPageGenerator {
    private env: Env;

    constructor(env: Env) {
        this.env = env;
    }

    /**
     * Generate a page layout using AI
     */
    async generatePage(options: GeneratePageOptions): Promise<GeneratedPage> {
        const vertical = VERTICALS[options.vertical];
        const elements = options.includeElements || this.getDefaultElements(options.pageType);

        const prompt = this.buildPrompt(options, vertical, elements);

        try {
            if (this.env.AI) {
                const response = await this.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
                    messages: [
                        {
                            role: 'system',
                            content: `You are a web designer expert. Generate JSON page layouts for ZIRO CMS.
Output ONLY valid JSON, no markdown formatting.

ZiroNode format:
{
  "type": "section|heading|paragraph|image|button|grid|card|form",
  "props": { ... type-specific props ... },
  "children": [ ... nested nodes ... ]
}

Available types:
- section: { background?: string, padding?: string }
- heading: { level: 1-6, text: string }
- paragraph: { text: string }
- image: { src: string, alt: string }
- button: { text: string, href: string, variant?: "primary"|"secondary" }
- grid: { columns: 2|3|4, gap?: string }
- card: { title?: string, description?: string, image?: string }
- form: { fields: [{ name: string, type: "text"|"email"|"textarea", label: string }], submitText: string }`
                        },
                        { role: 'user', content: prompt }
                    ],
                    max_tokens: 2000,
                }) as { response?: string };

                const content = this.parseAIResponse(response.response || '[]');

                return {
                    title: this.generateTitle(options),
                    slug: options.pageType,
                    content,
                    meta: {
                        vertical: options.vertical,
                        aiGenerated: true,
                        style: options.style,
                    },
                };
            }
        } catch (error) {
            console.error('AI page generation error:', error);
        }

        // Fallback to template-based generation
        return this.generateFromTemplate(options);
    }

    /**
     * Generate a single section
     */
    async generateSection(
        sectionType: 'hero' | 'features' | 'cta' | 'testimonials' | 'pricing',
        context: { vertical: VerticalId; businessName: string; style: StylePreset }
    ): Promise<ZiroNode[]> {
        const vertical = VERTICALS[context.vertical];

        const prompt = `Generate a ${sectionType} section for a ${vertical.name} called "${context.businessName}".
Style: ${context.style}
Context: ${vertical.context}

Return JSON array of ZiroNode objects.`;

        try {
            if (this.env.AI) {
                const response = await this.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
                    messages: [
                        { role: 'system', content: 'You are a web designer. Return only valid JSON arrays.' },
                        { role: 'user', content: prompt }
                    ],
                    max_tokens: 800,
                }) as { response?: string };

                return this.parseAIResponse(response.response || '[]');
            }
        } catch (error) {
            console.error('AI section generation error:', error);
        }

        return this.generateSectionTemplate(sectionType, context);
    }

    /**
     * Build the AI prompt
     */
    private buildPrompt(
        options: GeneratePageOptions,
        vertical: typeof VERTICALS[VerticalId],
        elements: string[]
    ): string {
        return `Generate a ${options.pageType} page for a ${vertical.name} called "${options.businessName}".

Business context: ${vertical.context}
${options.businessDescription ? `Description: ${options.businessDescription}` : ''}
Style: ${options.style}
Primary color: ${options.primaryColor || '#8B5CF6'}

Include these sections: ${elements.join(', ')}

Return a JSON array of ZiroNode objects that creates a complete, visually appealing page.
Use placeholder images like "/images/placeholder-hero.jpg".
Make text content relevant to the ${vertical.name} industry.`;
    }

    /**
     * Parse AI response to ZiroNode array
     */
    private parseAIResponse(response: string): ZiroNode[] {
        try {
            // Clean markdown if present
            const cleanJson = response
                .replace(/```json/g, '')
                .replace(/```/g, '')
                .trim();

            const parsed = JSON.parse(cleanJson);
            const nodes = Array.isArray(parsed) ? parsed : [parsed];
            // Ensure all nodes have IDs
            return ensureNodeIds(nodes);
        } catch {
            console.error('Failed to parse AI response:', response);
            return [];
        }
    }

    /**
     * Get default elements for page type
     */
    private getDefaultElements(pageType: PageType): string[] {
        const defaults: Record<PageType, string[]> = {
            home: ['hero', 'features', 'testimonials', 'cta'],
            about: ['hero', 'team', 'history', 'cta'],
            services: ['hero', 'features', 'pricing', 'cta'],
            contact: ['hero', 'form', 'map', 'info'],
            gallery: ['hero', 'gallery', 'cta'],
            products: ['hero', 'products', 'features', 'cta'],
            events: ['hero', 'events', 'gallery', 'cta'],
            team: ['hero', 'team', 'cta'],
            pricing: ['hero', 'pricing', 'features', 'faq', 'cta'],
            faq: ['hero', 'faq', 'cta'],
        };
        return defaults[pageType] || ['hero', 'features', 'cta'];
    }

    /**
     * Generate title based on options
     */
    private generateTitle(options: GeneratePageOptions): string {
        const pageTitles: Record<PageType, string> = {
            home: 'Inicio',
            about: 'Sobre Nosotros',
            services: 'Servicios',
            contact: 'Contacto',
            gallery: 'Galería',
            products: 'Productos',
            events: 'Eventos',
            team: 'Equipo',
            pricing: 'Precios',
            faq: 'Preguntas Frecuentes',
        };
        return pageTitles[options.pageType] || 'Nueva Página';
    }

    /**
     * Template-based fallback generation
     */
    private generateFromTemplate(options: GeneratePageOptions): GeneratedPage {
        const content: ZiroNode[] = [
            createNode('section', { background: options.primaryColor || '#8B5CF6', padding: '4rem' }, [
                createNode('heading', { level: 1, text: `Bienvenidos a ${options.businessName}` }),
                createNode('paragraph', { text: VERTICALS[options.vertical].context }),
                createNode('button', { text: 'Conocer más', href: '/about', variant: 'primary' }),
            ]),
            createNode('section', { padding: '3rem' }, [
                createNode('heading', { level: 2, text: 'Nuestros Servicios' }),
                createNode('grid', { columns: 3, gap: '1.5rem' }, [
                    createNode('card', { title: 'Servicio 1', description: 'Descripción del servicio' }),
                    createNode('card', { title: 'Servicio 2', description: 'Descripción del servicio' }),
                    createNode('card', { title: 'Servicio 3', description: 'Descripción del servicio' }),
                ]),
            ]),
            createNode('section', { background: '#f3f4f6', padding: '3rem' }, [
                createNode('heading', { level: 2, text: '¿Listo para empezar?' }),
                createNode('button', { text: 'Contactar', href: '/contact', variant: 'primary' }),
            ]),
        ];

        return {
            title: this.generateTitle(options),
            slug: options.pageType,
            content,
            meta: {
                vertical: options.vertical,
                aiGenerated: false,
                style: options.style,
            },
        };
    }

    /**
     * Template-based section generation
     */
    private generateSectionTemplate(
        sectionType: string,
        context: { vertical: VerticalId; businessName: string }
    ): ZiroNode[] {
        switch (sectionType) {
            case 'hero':
                return [
                    createNode('section', { background: '#8B5CF6', padding: '4rem' }, [
                        createNode('heading', { level: 1, text: context.businessName }),
                        createNode('paragraph', { text: VERTICALS[context.vertical].context }),
                    ]),
                ];
            case 'features':
                return [
                    createNode('section', { padding: '3rem' }, [
                        createNode('heading', { level: 2, text: 'Características' }),
                        createNode('grid', { columns: 3 }, [
                            createNode('card', { title: 'Feature 1', description: 'Descripción' }),
                            createNode('card', { title: 'Feature 2', description: 'Descripción' }),
                            createNode('card', { title: 'Feature 3', description: 'Descripción' }),
                        ]),
                    ]),
                ];
            case 'cta':
                return [
                    createNode('section', { background: '#f3f4f6', padding: '3rem' }, [
                        createNode('heading', { level: 2, text: 'Contáctanos' }),
                        createNode('button', { text: 'Contactar', href: '/contact' }),
                    ]),
                ];
            default:
                return [];
        }
    }
}

/**
 * Get list of available verticals
 */
export function getVerticals() {
    return Object.values(VERTICALS);
}

/**
 * Get vertical by ID
 */
export function getVertical(id: VerticalId) {
    return VERTICALS[id] || null;
}
