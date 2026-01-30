<script lang="ts">
    import { CATEGORY_NAMES } from "$lib/data/verticals";
    import type { PageData } from "./$types";

    export let data: PageData;

    $: ({ vertical, demoData, verticalId } = data);
    $: colors = demoData.colors;
</script>

<svelte:head>
    <title>{demoData.businessName} | Demo {vertical.name}</title>
    <meta
        name="description"
        content="{demoData.tagline}. Demo de plantilla {vertical.name} en ZIRO."
    />
</svelte:head>

<div
    class="demo-wrapper"
    style="--primary: {colors.primary}; --accent: {colors.accent}; --bg-light: {colors.bg};"
>
    <!-- Demo Header Bar -->
    <div class="demo-bar">
        <div class="demo-bar-content">
            <span class="demo-badge">
                {vertical.icon} Demo: {vertical.name}
            </span>
            <div class="demo-actions">
                <a href="/templates" class="back-link">← Volver a plantillas</a>
                <a
                    href="/signup?template={verticalId}"
                    class="use-template-btn"
                >
                    Usar esta plantilla
                </a>
            </div>
        </div>
    </div>

    <!-- Simulated Website -->
    <div class="demo-site">
        <!-- Site Header -->
        <header class="site-header">
            <div class="header-content">
                <div class="site-logo">
                    <span class="logo-icon">{vertical.icon}</span>
                    <span class="logo-text">{demoData.businessName}</span>
                </div>
                <nav class="site-nav">
                    {#each vertical.suggestedPages as page}
                        <a href="#section-{page}" class="nav-link">
                            {page.charAt(0).toUpperCase() +
                                page.slice(1).replace("-", " ")}
                        </a>
                    {/each}
                </nav>
            </div>
        </header>

        <!-- Hero Section -->
        <section class="hero-section" id="section-home">
            <div class="hero-overlay"></div>
            <img
                src={demoData.heroImage}
                alt={demoData.businessName}
                class="hero-bg"
            />
            <div class="hero-content">
                <span class="hero-category"
                    >{CATEGORY_NAMES[vertical.category]}</span
                >
                <h1 class="hero-title">{demoData.businessName}</h1>
                <p class="hero-tagline">{demoData.tagline}</p>
                <div class="hero-buttons">
                    <a href="#section-contact" class="btn-primary">Contactar</a>
                    <a href="#section-services" class="btn-secondary"
                        >Ver servicios</a
                    >
                </div>
            </div>
        </section>

        <!-- Stats Section -->
        {#if demoData.stats && demoData.stats.length > 0}
            <section class="stats-section">
                <div class="stats-container">
                    {#each demoData.stats as stat}
                        <div class="stat-item">
                            <span class="stat-value">{stat.value}</span>
                            <span class="stat-label">{stat.label}</span>
                        </div>
                    {/each}
                </div>
            </section>
        {/if}

        <!-- Features Section -->
        <section class="features-section" id="section-services">
            <div class="section-container">
                <h2 class="section-title">Nuestros Servicios</h2>
                <p class="section-subtitle">{demoData.description}</p>

                <div class="features-grid">
                    {#each demoData.features as feature}
                        <div class="feature-card">
                            <span class="feature-icon">{feature.icon}</span>
                            <h3 class="feature-title">{feature.title}</h3>
                            <p class="feature-description">
                                {feature.description}
                            </p>
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <!-- Team Section -->
        {#if demoData.team && demoData.team.length > 0}
            <section class="team-section" id="section-team">
                <div class="section-container">
                    <h2 class="section-title">Nuestro Equipo</h2>
                    <p class="section-subtitle">
                        Profesionales comprometidos con la excelencia
                    </p>
                    <div class="team-grid">
                        {#each demoData.team as member}
                            <div class="team-card">
                                <img
                                    src={member.image}
                                    alt={member.name}
                                    class="team-avatar"
                                />
                                <h3 class="team-name">{member.name}</h3>
                                <p class="team-role">{member.role}</p>
                            </div>
                        {/each}
                    </div>
                </div>
            </section>
        {/if}

        <!-- Gallery Section -->
        <section class="gallery-section" id="section-gallery">
            <div class="section-container">
                <h2 class="section-title">Galería</h2>
                <div class="gallery-grid">
                    {#each demoData.galleryImages as image, i}
                        <div class="gallery-item">
                            <img
                                src={image}
                                alt="Galería {i + 1}"
                                loading="lazy"
                            />
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <!-- Testimonials Section -->
        <section class="testimonials-section" id="section-testimonials">
            <div class="section-container">
                <h2 class="section-title">Lo que dicen nuestros clientes</h2>
                <div class="testimonials-grid">
                    {#each demoData.testimonials as testimonial}
                        <div class="testimonial-card">
                            {#if testimonial.rating}
                                <div class="testimonial-rating">
                                    {#each Array(testimonial.rating) as _}
                                        <span class="star">⭐</span>
                                    {/each}
                                </div>
                            {/if}
                            <p class="testimonial-content">
                                "{testimonial.content}"
                            </p>
                            <div class="testimonial-author">
                                <img
                                    src={testimonial.avatar}
                                    alt={testimonial.name}
                                    class="author-avatar"
                                />
                                <div>
                                    <span class="author-name"
                                        >{testimonial.name}</span
                                    >
                                    <span class="author-role"
                                        >{testimonial.role}</span
                                    >
                                </div>
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        </section>

        <!-- Contact Section -->
        <section class="contact-section" id="section-contact">
            <div class="section-container">
                <h2 class="section-title">Contacto</h2>
                <div class="contact-grid">
                    <div class="contact-info">
                        <div class="contact-item">
                            <span class="contact-icon">📞</span>
                            <span>{demoData.contact.phone}</span>
                        </div>
                        <div class="contact-item">
                            <span class="contact-icon">✉️</span>
                            <span>{demoData.contact.email}</span>
                        </div>
                        <div class="contact-item">
                            <span class="contact-icon">📍</span>
                            <span>{demoData.contact.address}</span>
                        </div>
                        <div class="contact-item">
                            <span class="contact-icon">🕐</span>
                            <span>{demoData.contact.hours}</span>
                        </div>
                        {#if demoData.contact.whatsapp}
                            <a
                                href="https://wa.me/{demoData.contact.whatsapp.replace(
                                    /\s/g,
                                    '',
                                )}"
                                class="whatsapp-btn"
                                target="_blank"
                            >
                                💬 WhatsApp
                            </a>
                        {/if}
                    </div>
                    <form class="contact-form" on:submit|preventDefault>
                        <input
                            type="text"
                            placeholder="Tu nombre"
                            class="form-input"
                        />
                        <input
                            type="email"
                            placeholder="Tu email"
                            class="form-input"
                        />
                        <textarea
                            placeholder="Mensaje"
                            class="form-textarea"
                            rows="4"
                        ></textarea>
                        <button type="submit" class="form-submit"
                            >Enviar mensaje</button
                        >
                    </form>
                </div>
            </div>
        </section>

        <!-- Site Footer -->
        <footer class="site-footer">
            <div class="footer-content">
                <div class="footer-brand">
                    <span class="footer-logo"
                        >{vertical.icon} {demoData.businessName}</span
                    >
                    <p class="footer-tagline">{demoData.tagline}</p>
                </div>
                {#if demoData.social && demoData.social.platforms}
                    <div class="footer-social">
                        {#each demoData.social.platforms as platform}
                            <span class="social-icon" title={platform}>
                                {#if platform === "facebook"}📘
                                {:else if platform === "instagram"}📷
                                {:else if platform === "whatsapp"}💬
                                {:else if platform === "twitter"}🐦
                                {:else if platform === "linkedin"}💼
                                {:else if platform === "youtube"}▶️
                                {:else if platform === "tiktok"}🎵
                                {:else if platform === "pinterest"}📌
                                {:else if platform === "tripadvisor"}🌍
                                {:else if platform === "github"}💻
                                {:else}🔗
                                {/if}
                            </span>
                        {/each}
                    </div>
                {/if}
                <p class="footer-copyright">
                    © 2024 {demoData.businessName}. Creado con ZIRO.
                </p>
            </div>
        </footer>
    </div>

    <!-- Floating CTA -->
    <div class="floating-cta">
        <a href="/signup?template={verticalId}" class="floating-btn">
            ✨ Usar esta plantilla
        </a>
    </div>
</div>

<style>
    /* Demo Wrapper */
    .demo-wrapper {
        min-height: 100vh;
        background: #f5f5f5;
    }

    /* Demo Bar */
    .demo-bar {
        position: sticky;
        top: 0;
        z-index: 100;
        background: linear-gradient(135deg, #1a1a2e, #16213e);
        padding: 0.75rem 1rem;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .demo-bar-content {
        max-width: 1400px;
        margin: 0 auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
    }

    .demo-badge {
        background: rgba(99, 102, 241, 0.2);
        padding: 0.375rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.875rem;
        color: #a78bfa;
    }

    .demo-actions {
        display: flex;
        gap: 1rem;
        align-items: center;
    }

    .back-link {
        color: #a1a1aa;
        text-decoration: none;
        font-size: 0.875rem;
    }

    .back-link:hover {
        color: white;
    }

    .use-template-btn {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        padding: 0.5rem 1.25rem;
        border-radius: 0.5rem;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 600;
        transition: transform 0.2s;
    }

    .use-template-btn:hover {
        transform: translateY(-2px);
    }

    /* Demo Site */
    .demo-site {
        max-width: 100%;
        margin: 0 auto;
        background: white;
        box-shadow: 0 0 60px rgba(0, 0, 0, 0.1);
    }

    /* Site Header */
    .site-header {
        background: white;
        padding: 1rem 2rem;
        border-bottom: 1px solid #eee;
        position: sticky;
        top: 52px;
        z-index: 50;
    }

    .header-content {
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .site-logo {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .logo-icon {
        font-size: 1.5rem;
    }

    .logo-text {
        font-size: 1.25rem;
        font-weight: 700;
        color: #1a1a2e;
    }

    .site-nav {
        display: flex;
        gap: 1.5rem;
    }

    .nav-link {
        color: #64748b;
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.2s;
    }

    .nav-link:hover {
        color: var(--primary);
    }

    /* Hero Section */
    .hero-section {
        position: relative;
        min-height: 70vh;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }

    .hero-bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .hero-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(
            135deg,
            rgba(0, 0, 0, 0.7),
            rgba(0, 0, 0, 0.4)
        );
    }

    .hero-content {
        position: relative;
        text-align: center;
        color: white;
        padding: 2rem;
        max-width: 800px;
    }

    .hero-category {
        display: inline-block;
        background: var(--primary);
        padding: 0.375rem 1rem;
        border-radius: 1rem;
        font-size: 0.8rem;
        margin-bottom: 1rem;
    }

    .hero-title {
        font-size: clamp(2.5rem, 5vw, 4rem);
        font-weight: 800;
        margin: 0 0 1rem;
    }

    .hero-tagline {
        font-size: 1.25rem;
        opacity: 0.9;
        margin: 0 0 2rem;
    }

    .hero-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }

    .btn-primary {
        background: var(--primary);
        color: white;
        padding: 0.875rem 2rem;
        border-radius: 0.5rem;
        text-decoration: none;
        font-weight: 600;
    }

    .btn-secondary {
        background: rgba(255, 255, 255, 0.2);
        color: white;
        padding: 0.875rem 2rem;
        border-radius: 0.5rem;
        text-decoration: none;
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.3);
    }

    /* Section Common */
    .section-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 4rem 2rem;
    }

    .section-title {
        font-size: 2rem;
        font-weight: 700;
        color: #1a1a2e;
        text-align: center;
        margin: 0 0 0.75rem;
    }

    .section-subtitle {
        color: #64748b;
        text-align: center;
        max-width: 600px;
        margin: 0 auto 3rem;
    }

    /* Features */
    .features-section {
        background: var(--bg-light);
    }

    .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 2rem;
    }

    .feature-card {
        background: white;
        padding: 2rem;
        border-radius: 1rem;
        text-align: center;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .feature-icon {
        font-size: 2.5rem;
        display: block;
        margin-bottom: 1rem;
    }

    .feature-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0 0 0.5rem;
    }

    .feature-description {
        color: #64748b;
        font-size: 0.9rem;
        margin: 0;
    }

    /* Gallery */
    .gallery-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
    }

    .gallery-item {
        border-radius: 1rem;
        overflow: hidden;
        aspect-ratio: 16/10;
    }

    .gallery-item img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s;
    }

    .gallery-item:hover img {
        transform: scale(1.05);
    }

    /* Testimonials */
    .testimonials-section {
        background: #f8fafc;
    }

    .testimonials-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
    }

    .testimonial-card {
        background: white;
        padding: 2rem;
        border-radius: 1rem;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }

    .testimonial-content {
        color: #374151;
        font-style: italic;
        margin: 0 0 1.5rem;
        line-height: 1.6;
    }

    .testimonial-author {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }

    .author-avatar {
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        object-fit: cover;
    }

    .author-name {
        display: block;
        font-weight: 600;
        color: #1a1a2e;
    }

    .author-role {
        font-size: 0.8rem;
        color: #64748b;
    }

    /* Contact */
    .contact-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3rem;
    }

    @media (max-width: 768px) {
        .contact-grid {
            grid-template-columns: 1fr;
        }
    }

    .contact-info {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .contact-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        font-size: 1rem;
        color: #374151;
    }

    .contact-icon {
        font-size: 1.25rem;
    }

    .contact-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .form-input,
    .form-textarea {
        padding: 0.875rem 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        font-size: 1rem;
        width: 100%;
    }

    .form-input:focus,
    .form-textarea:focus {
        outline: none;
        border-color: var(--primary);
    }

    .form-submit {
        background: var(--primary);
        color: white;
        padding: 0.875rem 1.5rem;
        border: none;
        border-radius: 0.5rem;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
    }

    /* Footer */
    .site-footer {
        background: #1a1a2e;
        color: #a1a1aa;
        padding: 2rem;
        text-align: center;
    }

    .footer-content p {
        margin: 0;
    }

    /* Floating CTA */
    .floating-cta {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        z-index: 100;
    }

    .floating-btn {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 3rem;
        text-decoration: none;
        font-weight: 600;
        box-shadow: 0 10px 40px rgba(99, 102, 241, 0.4);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.3s;
    }

    .floating-btn:hover {
        transform: translateY(-3px);
        box-shadow: 0 15px 50px rgba(99, 102, 241, 0.5);
    }

    /* Responsive */
    @media (max-width: 768px) {
        .site-nav {
            display: none;
        }

        .demo-bar-content {
            justify-content: center;
            text-align: center;
        }
    }

    /* Stats Section */
    .stats-section {
        background: var(--primary);
        padding: 2rem 1rem;
    }

    .stats-container {
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        justify-content: space-around;
        flex-wrap: wrap;
        gap: 2rem;
    }

    .stat-item {
        text-align: center;
        color: white;
    }

    .stat-value {
        display: block;
        font-size: 2.5rem;
        font-weight: 800;
        line-height: 1;
    }

    .stat-label {
        display: block;
        font-size: 0.9rem;
        opacity: 0.9;
        margin-top: 0.5rem;
    }

    /* Team Section */
    .team-section {
        background: white;
    }

    .team-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 2rem;
        justify-items: center;
    }

    .team-card {
        text-align: center;
        padding: 1.5rem;
    }

    .team-avatar {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        object-fit: cover;
        margin-bottom: 1rem;
        border: 4px solid var(--bg-light);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .team-name {
        font-size: 1.1rem;
        font-weight: 600;
        color: #1a1a2e;
        margin: 0 0 0.25rem;
    }

    .team-role {
        font-size: 0.9rem;
        color: var(--primary);
        margin: 0;
    }

    /* Testimonial Rating */
    .testimonial-rating {
        margin-bottom: 0.75rem;
    }

    .testimonial-rating .star {
        font-size: 0.9rem;
    }

    /* WhatsApp Button */
    .whatsapp-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        background: #25d366;
        color: white;
        text-decoration: none;
        border-radius: 2rem;
        font-weight: 600;
        transition: all 0.2s;
        margin-top: 0.5rem;
    }

    .whatsapp-btn:hover {
        background: #1fba5c;
        transform: translateY(-2px);
    }

    /* Enhanced Footer */
    .footer-content {
        max-width: 800px;
        margin: 0 auto;
    }

    .footer-brand {
        margin-bottom: 1.5rem;
    }

    .footer-logo {
        font-size: 1.25rem;
        font-weight: 700;
        color: white;
    }

    .footer-tagline {
        font-size: 0.9rem;
        margin: 0.5rem 0 0;
        opacity: 0.8;
    }

    .footer-social {
        display: flex;
        justify-content: center;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .social-icon {
        font-size: 1.5rem;
        cursor: pointer;
        transition: transform 0.2s;
    }

    .social-icon:hover {
        transform: scale(1.2);
    }

    .footer-copyright {
        font-size: 0.8rem;
        margin: 0;
        opacity: 0.7;
    }
</style>
