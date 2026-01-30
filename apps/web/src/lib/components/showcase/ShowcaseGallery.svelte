<script lang="ts">
    import {
        getVerticalsByCategory,
        CATEGORY_NAMES,
        type VerticalId,
    } from "$lib/data/verticals";
    import VerticalCard from "./VerticalCard.svelte";

    let searchQuery = "";
    let selectedCategory: string | null = null;

    $: verticalsByCategory = getVerticalsByCategory();
    $: categories = Object.keys(verticalsByCategory);

    $: filteredVerticals = (() => {
        let all = Object.entries(verticalsByCategory).flatMap(
            ([_, verticals]) => verticals,
        );

        if (selectedCategory) {
            all = all.filter((v) => v.category === selectedCategory);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            all = all.filter(
                (v) =>
                    v.name.toLowerCase().includes(q) ||
                    v.context.toLowerCase().includes(q),
            );
        }

        return all;
    })();

    $: totalCount = Object.values(verticalsByCategory).flat().length;

    function clearFilters() {
        searchQuery = "";
        selectedCategory = null;
    }
</script>

<div class="showcase-gallery">
    <!-- Hero Section -->
    <section class="hero">
        <div class="hero-content">
            <span class="hero-badge">🚀 {totalCount} Plantillas Listas</span>
            <h1 class="hero-title">
                Tu sitio web,
                <span class="gradient-text">listo en minutos</span>
            </h1>
            <p class="hero-subtitle">
                Explora nuestras plantillas diseñadas para cada industria.
                Elige, personaliza y lanza tu negocio online.
            </p>
        </div>
    </section>

    <!-- Filters -->
    <section class="filters">
        <div class="search-box">
            <svg
                class="search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
            >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
            </svg>
            <input
                type="text"
                bind:value={searchQuery}
                placeholder="Buscar plantillas..."
                class="search-input"
            />
            {#if searchQuery}
                <button class="clear-search" on:click={() => (searchQuery = "")}
                    >×</button
                >
            {/if}
        </div>

        <div class="category-filters">
            <button
                class="category-chip"
                class:active={!selectedCategory}
                on:click={() => (selectedCategory = null)}
            >
                Todas
            </button>
            {#each categories as category}
                <button
                    class="category-chip"
                    class:active={selectedCategory === category}
                    on:click={() => (selectedCategory = category)}
                >
                    {CATEGORY_NAMES[category] || category}
                </button>
            {/each}
        </div>
    </section>

    <!-- Results -->
    <section class="results">
        {#if filteredVerticals.length === 0}
            <div class="no-results">
                <p>No encontramos plantillas con esos criterios.</p>
                <button class="reset-btn" on:click={clearFilters}
                    >Limpiar filtros</button
                >
            </div>
        {:else}
            <p class="results-count">
                {filteredVerticals.length} plantilla{filteredVerticals.length !==
                1
                    ? "s"
                    : ""}
                {selectedCategory
                    ? `en ${CATEGORY_NAMES[selectedCategory]}`
                    : ""}
            </p>

            <div class="verticals-grid">
                {#each filteredVerticals as vertical (vertical.id)}
                    <VerticalCard {vertical} />
                {/each}
            </div>
        {/if}
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
        <div class="cta-content">
            <h2>¿No encuentras lo que buscas?</h2>
            <p>Podemos crear una plantilla personalizada para tu industria.</p>
            <a href="/contact" class="cta-button">Solicitar plantilla</a>
        </div>
    </section>
</div>

<style>
    .showcase-gallery {
        min-height: 100vh;
        background: linear-gradient(
            135deg,
            #0f0f23 0%,
            #1a1a3e 50%,
            #0f0f23 100%
        );
        color: white;
    }

    /* Hero */
    .hero {
        padding: 6rem 2rem 4rem;
        text-align: center;
    }

    .hero-content {
        max-width: 800px;
        margin: 0 auto;
    }

    .hero-badge {
        display: inline-block;
        padding: 0.5rem 1rem;
        background: rgba(99, 102, 241, 0.2);
        border: 1px solid rgba(99, 102, 241, 0.3);
        border-radius: 2rem;
        font-size: 0.9rem;
        margin-bottom: 1.5rem;
    }

    .hero-title {
        font-size: clamp(2.5rem, 5vw, 4rem);
        font-weight: 800;
        line-height: 1.1;
        margin: 0 0 1.5rem;
    }

    .gradient-text {
        background: linear-gradient(135deg, #6366f1, #a855f7, #ec4899);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
    }

    .hero-subtitle {
        font-size: 1.25rem;
        color: #a1a1aa;
        max-width: 600px;
        margin: 0 auto;
        line-height: 1.6;
    }

    /* Filters */
    .filters {
        padding: 0 2rem 2rem;
        max-width: 1400px;
        margin: 0 auto;
    }

    .search-box {
        position: relative;
        max-width: 500px;
        margin: 0 auto 1.5rem;
    }

    .search-icon {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        width: 1.25rem;
        height: 1.25rem;
        color: #6b7280;
    }

    .search-input {
        width: 100%;
        padding: 1rem 3rem 1rem 3rem;
        font-size: 1rem;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 0.75rem;
        color: white;
        outline: none;
        transition: all 0.3s ease;
    }

    .search-input::placeholder {
        color: #6b7280;
    }

    .search-input:focus {
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2);
    }

    .clear-search {
        position: absolute;
        right: 1rem;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        color: #6b7280;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        line-height: 1;
    }

    .category-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        justify-content: center;
    }

    .category-chip {
        padding: 0.5rem 1rem;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 2rem;
        color: #a1a1aa;
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .category-chip:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }

    .category-chip.active {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-color: transparent;
        color: white;
    }

    /* Results */
    .results {
        padding: 0 2rem 4rem;
        max-width: 1400px;
        margin: 0 auto;
    }

    .results-count {
        color: #a1a1aa;
        font-size: 0.9rem;
        margin-bottom: 1.5rem;
    }

    .verticals-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
    }

    .no-results {
        text-align: center;
        padding: 4rem 2rem;
        color: #a1a1aa;
    }

    .reset-btn {
        margin-top: 1rem;
        padding: 0.75rem 1.5rem;
        background: #6366f1;
        border: none;
        border-radius: 0.5rem;
        color: white;
        cursor: pointer;
        font-size: 0.9rem;
    }

    /* CTA */
    .cta-section {
        padding: 4rem 2rem;
        text-align: center;
        background: linear-gradient(
            135deg,
            rgba(99, 102, 241, 0.1),
            rgba(168, 85, 247, 0.1)
        );
        border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .cta-content h2 {
        font-size: 1.75rem;
        margin: 0 0 0.5rem;
    }

    .cta-content p {
        color: #a1a1aa;
        margin: 0 0 1.5rem;
    }

    .cta-button {
        display: inline-block;
        padding: 0.875rem 2rem;
        background: white;
        color: #0f0f23;
        text-decoration: none;
        border-radius: 0.5rem;
        font-weight: 600;
        transition: transform 0.2s ease;
    }

    .cta-button:hover {
        transform: translateY(-2px);
    }
</style>
