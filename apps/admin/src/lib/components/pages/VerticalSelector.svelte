<script lang="ts">
    import { createEventDispatcher } from "svelte";

    export let selected: string | null = null;
    export let showCategories = true;

    const dispatch = createEventDispatcher<{ select: string }>();

    // Categories for organization (22 total)
    const categories = [
        { id: "food", name: "🍽️ Comida", color: "#F97316" },
        { id: "health", name: "💪 Salud", color: "#10B981" },
        { id: "professional", name: "💼 Profesional", color: "#6366F1" },
        { id: "retail", name: "🛍️ Retail", color: "#EC4899" },
        { id: "education", name: "📚 Educación", color: "#8B5CF6" },
        { id: "realestate", name: "🏠 Inmobiliaria", color: "#14B8A6" },
        { id: "events", name: "🎉 Eventos", color: "#F59E0B" },
        { id: "automotive", name: "🚗 Auto", color: "#EF4444" },
        { id: "pets", name: "🐾 Mascotas", color: "#A855F7" },
        { id: "tech", name: "💻 Tech", color: "#3B82F6" },
        { id: "nonprofit", name: "🤝 ONG", color: "#22C55E" },
        { id: "sports", name: "⚽ Deportes", color: "#06B6D4" },
        { id: "creative", name: "🎨 Arte", color: "#F43F5E" },
        { id: "homeservices", name: "🏠 Hogar", color: "#0EA5E9" },
        { id: "beauty", name: "💄 Belleza", color: "#D946EF" },
        { id: "family", name: "👶 Familia", color: "#FB923C" },
        { id: "media", name: "🎬 Media", color: "#7C3AED" },
        { id: "logistics", name: "🚛 Logística", color: "#64748B" },
        { id: "gaming", name: "🎮 Gaming", color: "#8B5CF6" },
        { id: "crafts", name: "🧵 Artesanía", color: "#B45309" },
        { id: "foodservice", name: "🍷 Bebidas", color: "#BE123C" },
        { id: "travel", name: "✈️ Viajes", color: "#0284C7" },
    ];

    // All 62 verticals with category
    const verticals = [
        // Food & Hospitality (4)
        { id: "restaurant", name: "Restaurante", icon: "🍽️", category: "food" },
        { id: "bakery", name: "Panadería", icon: "🥐", category: "food" },
        { id: "foodtruck", name: "Food Truck", icon: "🚚", category: "food" },
        { id: "hotel", name: "Hotel", icon: "🏨", category: "food" },

        // Health & Wellness (5)
        { id: "gym", name: "Gimnasio", icon: "💪", category: "health" },
        {
            id: "salon",
            name: "Salón de Belleza",
            icon: "💇",
            category: "health",
        },
        { id: "clinic", name: "Clínica", icon: "🏥", category: "health" },
        { id: "spa", name: "Spa", icon: "🧘", category: "health" },
        { id: "dental", name: "Dental", icon: "🦷", category: "health" },

        // Professional Services (4)
        { id: "agency", name: "Agencia", icon: "💼", category: "professional" },
        { id: "legal", name: "Abogados", icon: "⚖️", category: "professional" },
        {
            id: "accounting",
            name: "Contabilidad",
            icon: "📊",
            category: "professional",
        },
        {
            id: "insurance",
            name: "Seguros",
            icon: "🛡️",
            category: "professional",
        },

        // Retail (3)
        {
            id: "ecommerce",
            name: "Tienda Online",
            icon: "🛍️",
            category: "retail",
        },
        { id: "boutique", name: "Boutique", icon: "👗", category: "retail" },
        { id: "jewelry", name: "Joyería", icon: "💎", category: "retail" },

        // Education (3)
        { id: "education", name: "Cursos", icon: "📚", category: "education" },
        { id: "coaching", name: "Coaching", icon: "🎯", category: "education" },
        {
            id: "driving",
            name: "Autoescuela",
            icon: "🚗",
            category: "education",
        },

        // Real Estate (3)
        {
            id: "realestate",
            name: "Inmobiliaria",
            icon: "🏠",
            category: "realestate",
        },
        {
            id: "construction",
            name: "Construcción",
            icon: "🏗️",
            category: "realestate",
        },
        {
            id: "architecture",
            name: "Arquitectura",
            icon: "📐",
            category: "realestate",
        },

        // Events (4)
        { id: "events", name: "Eventos", icon: "🎉", category: "events" },
        { id: "wedding", name: "Bodas", icon: "💒", category: "events" },
        {
            id: "photography",
            name: "Fotografía",
            icon: "📷",
            category: "events",
        },
        { id: "music", name: "Música / DJ", icon: "🎵", category: "events" },

        // Automotive (2)
        {
            id: "automotive",
            name: "Taller",
            icon: "🔧",
            category: "automotive",
        },
        {
            id: "cardealer",
            name: "Concesionario",
            icon: "🚙",
            category: "automotive",
        },

        // Pets (2)
        { id: "veterinary", name: "Veterinaria", icon: "🐾", category: "pets" },
        {
            id: "petshop",
            name: "Tienda Mascotas",
            icon: "🐕",
            category: "pets",
        },

        // Tech (2)
        { id: "tech", name: "Tech / SaaS", icon: "💻", category: "tech" },
        { id: "startup", name: "Startup", icon: "🚀", category: "tech" },

        // Non-profit (2)
        { id: "nonprofit", name: "ONG", icon: "🤝", category: "nonprofit" },
        { id: "church", name: "Iglesia", icon: "⛪", category: "nonprofit" },

        // Sports (2)
        {
            id: "sports",
            name: "Club Deportivo",
            icon: "⚽",
            category: "sports",
        },
        {
            id: "martialarts",
            name: "Artes Marciales",
            icon: "🥋",
            category: "sports",
        },

        // Creative (2)
        { id: "art", name: "Galería", icon: "🎨", category: "creative" },
        { id: "tattoo", name: "Tatuajes", icon: "💉", category: "creative" },

        // Home Services (7)
        {
            id: "cleaning",
            name: "Limpieza",
            icon: "🧹",
            category: "homeservices",
        },
        {
            id: "plumber",
            name: "Fontanería",
            icon: "🔧",
            category: "homeservices",
        },
        {
            id: "electrician",
            name: "Electricista",
            icon: "⚡",
            category: "homeservices",
        },
        {
            id: "locksmith",
            name: "Cerrajería",
            icon: "🔐",
            category: "homeservices",
        },
        {
            id: "landscaping",
            name: "Jardinería",
            icon: "🌳",
            category: "homeservices",
        },
        {
            id: "moving",
            name: "Mudanzas",
            icon: "📦",
            category: "homeservices",
        },
        {
            id: "hvac",
            name: "Climatización",
            icon: "❄️",
            category: "homeservices",
        },

        // Beauty (4)
        { id: "barbershop", name: "Barbería", icon: "💈", category: "beauty" },
        { id: "nails", name: "Uñas", icon: "💅", category: "beauty" },
        { id: "lashes", name: "Pestañas", icon: "👁️", category: "beauty" },
        { id: "cosmetics", name: "Cosmética", icon: "💄", category: "beauty" },

        // Family (3)
        { id: "childcare", name: "Guardería", icon: "👶", category: "family" },
        { id: "eldercare", name: "Mayores", icon: "👴", category: "family" },
        { id: "tutoring", name: "Clases", icon: "📝", category: "family" },

        // Media (4)
        { id: "videoproduction", name: "Video", icon: "🎬", category: "media" },
        { id: "podcast", name: "Podcast", icon: "🎙️", category: "media" },
        { id: "radio", name: "Radio", icon: "📻", category: "media" },
        { id: "printshop", name: "Imprenta", icon: "🖨️", category: "media" },

        // Logistics (3)
        {
            id: "logistics",
            name: "Logística",
            icon: "🚛",
            category: "logistics",
        },
        { id: "warehouse", name: "Almacén", icon: "🏭", category: "logistics" },
        {
            id: "security",
            name: "Seguridad",
            icon: "🛡️",
            category: "logistics",
        },

        // Gaming (3)
        { id: "gaming", name: "Gaming", icon: "🎮", category: "gaming" },
        { id: "arcade", name: "Arcade", icon: "🕹️", category: "gaming" },
        {
            id: "escaperoom",
            name: "Escape Room",
            icon: "🔓",
            category: "gaming",
        },

        // Crafts (3)
        {
            id: "woodworking",
            name: "Carpintería",
            icon: "🪵",
            category: "crafts",
        },
        { id: "sewing", name: "Costura", icon: "🧵", category: "crafts" },
        { id: "pottery", name: "Cerámica", icon: "🏺", category: "crafts" },

        // Food Services (4)
        {
            id: "catering",
            name: "Catering",
            icon: "🍴",
            category: "foodservice",
        },
        { id: "winery", name: "Bodega", icon: "🍷", category: "foodservice" },
        {
            id: "brewery",
            name: "Cervecería",
            icon: "🍺",
            category: "foodservice",
        },
        { id: "coffeeshop", name: "Café", icon: "☕", category: "foodservice" },

        // Travel (4)
        { id: "travel", name: "Viajes", icon: "✈️", category: "travel" },
        { id: "tourguide", name: "Tours", icon: "🗺️", category: "travel" },
        { id: "camping", name: "Camping", icon: "⛺", category: "travel" },
        { id: "rental", name: "Alquiler", icon: "🚤", category: "travel" },
    ];

    let activeCategory: string | null = null;

    function handleSelect(id: string) {
        selected = id;
        dispatch("select", id);
    }

    // Filter displayed verticals
    $: displayedVerticals = activeCategory
        ? verticals.filter((v) => v.category === activeCategory)
        : verticals;
</script>

<div class="vertical-selector">
    {#if showCategories}
        <div class="category-tabs">
            <button
                class="category-tab"
                class:active={!activeCategory}
                on:click={() => (activeCategory = null)}
            >
                Todas ({verticals.length})
            </button>
            {#each categories as cat}
                {@const count = verticals.filter(
                    (v) => v.category === cat.id,
                ).length}
                {#if count > 0}
                    <button
                        class="category-tab"
                        class:active={activeCategory === cat.id}
                        on:click={() => (activeCategory = cat.id)}
                        style="--cat-color: {cat.color}"
                    >
                        {cat.name}
                    </button>
                {/if}
            {/each}
        </div>
    {/if}

    <div class="verticals-grid">
        {#each displayedVerticals as vertical}
            <button
                type="button"
                class="vertical-card"
                class:selected={selected === vertical.id}
                on:click={() => handleSelect(vertical.id)}
            >
                <div class="icon">{vertical.icon}</div>
                <div class="name">{vertical.name}</div>
            </button>
        {/each}
    </div>

    <div class="total-count">
        Mostrando {displayedVerticals.length} de {verticals.length} industrias
    </div>
</div>

<style>
    .vertical-selector {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
    }

    .category-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.375rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid var(--border-default);
        max-height: 120px;
        overflow-y: auto;
    }

    .category-tab {
        padding: 0.25rem 0.625rem;
        border-radius: 9999px;
        font-size: 0.7rem;
        font-weight: 500;
        background: var(--bg-elevated);
        color: var(--text-secondary);
        border: 1px solid transparent;
        cursor: pointer;
        transition: all 0.15s;
        white-space: nowrap;
    }

    .category-tab:hover {
        background: var(--bg-surface);
        border-color: var(--border-default);
    }

    .category-tab.active {
        background: var(--cat-color, var(--accent-primary));
        color: white;
        border-color: var(--cat-color, var(--accent-primary));
    }

    .verticals-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 0.5rem;
        max-height: 280px;
        overflow-y: auto;
        padding-right: 0.25rem;
    }

    .vertical-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 0.625rem 0.375rem;
        border-radius: 0.625rem;
        border: 2px solid var(--border-default);
        background: var(--bg-surface);
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: center;
        min-height: 70px;
    }

    .vertical-card:hover {
        border-color: var(--accent-primary);
        background: var(--bg-elevated);
        transform: translateY(-1px);
    }

    .vertical-card.selected {
        border-color: var(--accent-primary);
        background: rgba(139, 92, 246, 0.1);
        box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.2);
    }

    .icon {
        font-size: 1.5rem;
        margin-bottom: 0.25rem;
    }

    .name {
        font-size: 0.65rem;
        font-weight: 500;
        line-height: 1.15;
        color: var(--text-primary);
    }

    .total-count {
        text-align: center;
        font-size: 0.7rem;
        color: var(--text-tertiary);
    }
</style>
