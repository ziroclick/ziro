-- ADECRA Production Seed - Combined Base + Content
-- Skips 'sites' table which doesn't exist in current prod schema
-- Generated: 2024-12-29

-- ============================================================
-- 1. ORGANIZATION
-- ============================================================
INSERT OR REPLACE INTO organizations (
    id, name, slug, logo_url, primary_color, secondary_color,
    plan, subscription_status, settings, created_at, updated_at
) VALUES (
    'org_adecra',
    'ADECRA + CEDIM',
    'adecra',
    '/images/logo.png',
    '#459DDC',
    '#0D4B7C',
    'pro',
    'active',
    '{"style": "classic", "header": {"showLanguage": false, "showThemeToggle": false, "showSearch": false}}',
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- 2. ADMIN USER
-- ============================================================
INSERT OR IGNORE INTO users (id, email, password_hash, role, name, created_at, updated_at)
VALUES (
    'usr_adecra_admin',
    'admin@adecra.org.ar',
    '0123456789abcdef0123456789abcdef:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    'admin',
    'Admin ADECRA',
    datetime('now'),
    datetime('now')
);

INSERT OR IGNORE INTO organization_members (id, organization_id, user_id, role)
VALUES ('mem_adecra_admin', 'org_adecra', 'usr_adecra_admin', 'owner');

-- ============================================================
-- 3. OPTIONS
-- ============================================================
INSERT OR REPLACE INTO options (organization_id, key, value, autoload) VALUES
('org_adecra', 'site_name', '"ADECRA + CEDIM"', 1),
('org_adecra', 'site_description', '"Asociación de Clínicas, Sanatorios y Hospitales Privados"', 1),
('org_adecra', 'social_links', '[{"platform": "Facebook", "url": "https://www.facebook.com/adecracedim"}, {"platform": "Twitter", "url": "https://x.com/adecracedim"}, {"platform": "LinkedIn", "url": "https://ar.linkedin.com/company/adecracedim"}]', 1),
('org_adecra', 'contact_phones', '["(011) 2253-1655"]', 1),
('org_adecra', 'contact_email', '"info@adecra.org.ar"', 1);

-- ============================================================
-- 4. HEADER MENU
-- ============================================================
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
    'menu_adecra_header',
    'org_adecra',
    'Main Navigation',
    'main-nav',
    'header',
    '[
        {"label": "Institucional", "href": "/institucional", "children": [
            {"label": "Adecra+Cedim", "href": "/institucional"},
            {"label": "Staff", "href": "/institucional/staff"},
            {"label": "Asociados", "href": "/asociados"}
        ]},
        {"label": "Comisiones", "href": "#", "children": [
            {"label": "Asuntos Legales", "href": "/comisiones/asuntos-legales"},
            {"label": "Comunicación", "href": "/comisiones/comunicacion"},
            {"label": "Recursos Humanos", "href": "/comisiones/recursos-humanos"},
            {"label": "Directores Médicos", "href": "/comisiones/directores-medicos"}
        ]},
        {"label": "Alianzas", "href": "#", "children": [
            {"label": "UCA", "href": "/alianzas/uca"},
            {"label": "UADE", "href": "/alianzas/uade"},
            {"label": "ITAES", "href": "/alianzas/itaes"},
            {"label": "LILAS", "href": "/alianzas/lilas"}
        ]},
        {"label": "Biblioteca", "href": "/biblioteca"},
        {"label": "Eventos", "href": "/eventos"},
        {"label": "Contacto", "href": "/contacto"}
    ]',
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- 5. FOOTER MENU
-- ============================================================
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
    'menu_adecra_footer_main',
    'org_adecra',
    'Footer Main',
    'footer-main',
    'footer_main',
    '[
        {"label": "Institucional", "href": "/institucional"},
        {"label": "Comisiones", "href": "/comisiones"},
        {"label": "Alianzas", "href": "/alianzas"},
        {"label": "Biblioteca", "href": "/biblioteca"},
        {"label": "Eventos", "href": "/eventos"}
    ]',
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- 6. CONTENT PAGES - COMISIONES (5 sample)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
('page_comision_asuntos_legales', 'org_adecra', 'usr_adecra_admin', 'Comisión de Asuntos Legales', 'comisiones/asuntos-legales', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #a855f7 0%, #9333ea 100%)", "title": "Asuntos Legales", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Asuntos Legales</b> es un espacio de trabajo colaborativo donde profesionales del derecho y representantes de instituciones de salud se reúnen mensualmente.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área Legal", "email": "legal@adecra.org.ar"}]}}]',
'Comisión de Asuntos Legales de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now')),

('page_comision_comunicacion', 'org_adecra', 'usr_adecra_admin', 'Comisión de Comunicación', 'comisiones/comunicacion', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)", "title": "Comunicación", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Comunicación</b> es un espacio donde profesionales de comunicación institucional y marketing de salud se reúnen.</p>"}}]',
'Comisión de Comunicación de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now')),

('page_comision_recursos_humanos', 'org_adecra', 'usr_adecra_admin', 'Comisión de Recursos Humanos', 'comisiones/recursos-humanos', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #eab308 0%, #ca8a04 100%)", "title": "Recursos Humanos", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Recursos Humanos</b> es un espacio donde profesionales de gestión de personas en salud se reúnen.</p>"}}]',
'Comisión de Recursos Humanos de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now')),

('page_comision_directores_medicos', 'org_adecra', 'usr_adecra_admin', 'Comisión de Directores Médicos', 'comisiones/directores-medicos', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #9c2a8c 0%, #9c2a8c 100%)", "title": "Directores Médicos", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>En 2009, se conformó la <b>Comisión de Directores Médicos</b>, un espacio de profesionales líderes comprometidos con la gestión.</p>"}}]',
'Comisión de Directores Médicos de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- 7. CONTENT PAGES - ALIANZAS (4 sample)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
('page_alianza_uca', 'org_adecra', 'usr_adecra_admin', 'Universidad Católica Argentina (UCA)', 'alianzas/uca', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/uca-1.jpg", "title": "", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">UCA</h2><p class=\"text-lg mb-8\">Desde hace más de 10 años, Adecra+Cedim y la UCA trabajan juntas en la capacitación de los profesionales de la salud.</p><a href=\"https://www.uca.edu.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con la UCA', 'alianza', datetime('now'), datetime('now'), datetime('now')),

('page_alianza_uade', 'org_adecra', 'usr_adecra_admin', 'Universidad Argentina de la Empresa (UADE)', 'alianzas/uade', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/uade-1.jpg", "title": "", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">UADE</h2><p class=\"text-lg mb-8\">Convenio de colaboración académica para la realización de actividades de capacitación conjunta.</p><a href=\"https://www.uade.edu.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con la UADE', 'alianza', datetime('now'), datetime('now'), datetime('now')),

('page_alianza_itaes', 'org_adecra', 'usr_adecra_admin', 'ITAES', 'alianzas/itaes', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/itaes-1.jpg", "title": "", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">ITAES</h2><p class=\"text-lg mb-8\">Instituto Técnico para la Acreditación de Establecimientos de Salud.</p><a href=\"http://www.itaes.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con ITAES', 'alianza', datetime('now'), datetime('now'), datetime('now')),

('page_alianza_lilas', 'org_adecra', 'usr_adecra_admin', 'Liga Ibero Latinoamericana de Salud (LILAS)', 'alianzas/lilas', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/lilas-1.jpg", "title": "", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">LILAS</h2><p class=\"text-lg mb-8\">En 2016, ADECRA firmó un acuerdo con asociaciones de Colombia, Brasil y México para promover la cooperación entre organizaciones de salud.</p>"}}]',
'Alianza internacional con LILAS', 'alianza', datetime('now'), datetime('now'), datetime('now'));
