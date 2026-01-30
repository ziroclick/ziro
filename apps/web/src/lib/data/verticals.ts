// Verticals definition - shared between web app and showcase
// Re-export from API for consistency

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
export type Vertical = typeof VERTICALS[VerticalId];

// Helper to get all verticals as array
export function getVerticalsList(): Array<Vertical & { id: VerticalId }> {
    return Object.entries(VERTICALS).map(([id, v]) => ({ ...v, id: id as VerticalId }));
}

// Get verticals grouped by category
export function getVerticalsByCategory(): Record<string, Array<Vertical & { id: VerticalId }>> {
    const grouped: Record<string, Array<Vertical & { id: VerticalId }>> = {};
    for (const [id, vertical] of Object.entries(VERTICALS)) {
        if (!grouped[vertical.category]) {
            grouped[vertical.category] = [];
        }
        grouped[vertical.category].push({ ...vertical, id: id as VerticalId });
    }
    return grouped;
}

// Category display names
export const CATEGORY_NAMES: Record<string, string> = {
    food: 'Comida',
    hospitality: 'Hospedaje',
    health: 'Salud & Bienestar',
    professional: 'Servicios Profesionales',
    retail: 'Comercio',
    education: 'Educación',
    realestate: 'Inmobiliaria',
    events: 'Eventos',
    automotive: 'Automotriz',
    pets: 'Mascotas',
    tech: 'Tecnología',
    nonprofit: 'Sin Fines de Lucro',
    sports: 'Deportes',
    creative: 'Creativos',
    homeservices: 'Servicios para el Hogar',
    beauty: 'Belleza',
    family: 'Familia',
    media: 'Medios',
    logistics: 'Logística',
    gaming: 'Gaming',
    crafts: 'Artesanía',
    foodservice: 'Gastronomía',
    travel: 'Viajes',
};
