-- ADECRA + CEDIM - Seed Data
-- Cliente: Asociación de Clínicas, Sanatorios y Hospitales Privados
-- Generated: 2024-12-24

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
-- 2. ADMIN USER (for content authorship)
-- ============================================================
INSERT OR IGNORE INTO users (id, email, password_hash, role, name, created_at, updated_at)
VALUES (
    'usr_adecra_admin',
    'admin@adecra.org.ar',
    -- Password: 123456 (hashed with PBKDF2)
    '0123456789abcdef0123456789abcdef:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    'admin',
    'Admin ADECRA',
    datetime('now'),
    datetime('now')
);

INSERT OR IGNORE INTO organization_members (id, organization_id, user_id, role)
VALUES ('mem_adecra_admin', 'org_adecra', 'usr_adecra_admin', 'owner');

-- ============================================================
-- 3. OPTIONS (Site Settings)
-- ============================================================
INSERT OR REPLACE INTO options (organization_id, key, value, autoload) VALUES
('org_adecra', 'site_name', '"ADECRA + CEDIM"', 1),
('org_adecra', 'site_description', '"Asociación de Clínicas, Sanatorios y Hospitales Privados de la República Argentina + Cámara de Entidades de Diagnóstico y Tratamiento Ambulatorio"', 1),
('org_adecra', 'social_links', '[
    {"platform": "Facebook", "url": "https://www.facebook.com/adecracedim"},
    {"platform": "Twitter", "url": "https://x.com/adecracedim"},
    {"platform": "LinkedIn", "url": "https://ar.linkedin.com/company/adecracedim"},
    {"platform": "YouTube", "url": "https://www.youtube.com/channel/UC5xxB_C6392xITWZmsA6UHA"},
    {"platform": "Instagram", "url": "https://www.instagram.com/adecracedim/"}
]', 1),
('org_adecra', 'contact_phones', '["(011) 2253-1655", "(011) 4379-4508"]', 1),
('org_adecra', 'contact_email', '"info@adecra.org.ar"', 1),
('org_adecra', 'contact_address', '"Montevideo 459 Piso 10° - CABA"', 1),
('org_adecra', 'header_actions', '[
    {"icon": "Podcast", "label": "Podcast Bitácora Salud", "href": "#", "variant": "outline"},
    {"icon": "Gift", "label": "Beneficios para asociados", "href": "#", "variant": "outline"},
    {"icon": "User", "label": "Acceso Socios", "href": "#", "variant": "primary"}
]', 1);

-- ============================================================
-- 4. MENUS
-- ============================================================

-- Header Navigation (8 categories)
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
    'menu_adecra_header',
    'org_adecra',
    'Main Navigation',
    'main-nav',
    'header',
    '[
        {
            "label": "Institucional",
            "href": "#",
            "children": [
                {"label": "Adecra+Cedim", "href": "/institucional"},
                {"label": "Comisión Directiva", "href": "/institucional/staff#comision-adecra"},
                {"label": "Staff", "href": "/institucional/staff"},
                {"label": "Asociados", "href": "/asociados"},
                {"label": "Asociá a tu institución", "href": "/asocia-tu-institucion"},
                {"label": "Servicios", "href": "/gestiones", "children": [
                    {"label": "Sector salud general", "href": "/gestiones"},
                    {"label": "Exclusivos para asociados", "href": "/servicios-para-asociados"}
                ]},
                {"label": "Gestiones", "href": "/gestiones"},
                {"label": "Prensa", "href": "/prensa"},
                {"label": "RSE", "href": "/rse"}
            ]
        },
        {
            "label": "Convenio Colectivo",
            "href": "#",
            "children": [
                {"label": "108/75 FATSA", "href": "/biblioteca?tag=convenio-108-75"},
                {"label": "122/75 FATSA", "href": "/biblioteca?tag=convenio-122-75"},
                {"label": "619/11 AMAP", "href": "/biblioteca?tag=convenio-619-11"},
                {"label": "809/25 AMRA", "href": "/biblioteca?tag=convenio-809-25"}
            ]
        },
        {
            "label": "Investigaciones económicas",
            "href": "#",
            "children": [
                {"label": "Índice de costos", "href": "/biblioteca?categoria=indices", "children": [
                    {"label": "Índice de costos para la atención médica", "href": "/biblioteca?tag=indice-atencion-medica"},
                    {"label": "Índice de costos individual", "href": "/biblioteca?tag=indice-individual"},
                    {"label": "Índice de Costos Covid-19", "href": "/biblioteca?tag=indice-covid"},
                    {"label": "Informes Medicamentos UTI", "href": "/biblioteca?tag=medicamentos-uti"}
                ]},
                {"label": "Estudios Económicos Anuales", "href": "/biblioteca?tag=estudios-anuales"},
                {"label": "Encuesta de satisfacción al paciente", "href": "/biblioteca?tag=encuesta-satisfaccion"},
                {"label": "Encuesta de Compensaciones y Beneficios", "href": "/biblioteca?tag=encuesta-compensaciones"},
                {"label": "Panorama Económico mensual", "href": "/biblioteca?tag=panorama-economico"},
                {"label": "Encuesta de Prestaciones", "href": "/biblioteca?tag=encuesta-prestaciones"},
                {"label": "Informes de Coyuntura", "href": "/biblioteca?tag=informes-coyuntura"}
            ]
        },
        {
            "label": "Comisiones de trabajo",
            "href": "#",
            "children": [
                {"label": "Administración y Gestión", "href": "https://comunicacion.adecra.org.ar/comision-de-administracion-y-gestion/", "external": true},
                {"label": "Asuntos legales", "href": "/comisiones/asuntos-legales"},
                {"label": "Calidad y Seguridad", "href": "/comisiones/calidad-y-seguridad"},
                {"label": "Clínicas de Rehabilitación", "href": "/comisiones/clinicas-de-rehabilitacion"},
                {"label": "Comunicación", "href": "/comisiones/comunicacion"},
                {"label": "Directores Médicos", "href": "/comisiones/directores-medicos"},
                {"label": "Enfermeros de Gestión", "href": "/comisiones/enfermeros-de-gestion"},
                {"label": "Medicina Nuclear", "href": "/comisiones/medicina-nuclear"},
                {"label": "Prestadores PAMI", "href": "/comisiones/prestadores-pami"},
                {"label": "Recursos Humanos", "href": "/comisiones/recursos-humanos"},
                {"label": "Salud Mental", "href": "/comisiones/salud-mental"}
            ]
        },
        {
            "label": "Capacitaciones y congresos",
            "href": "#",
            "children": [
                {"label": "Capacitaciones", "href": "/capacitaciones", "children": [
                    {"label": "Diplomatura en Dirección en Salud", "href": "/capacitaciones#diplomatura-direccion"},
                    {"label": "Gestión de Jefaturas en Enfermería", "href": "/capacitaciones#gestion-enfermeria"},
                    {"label": "Diplomatura Gestión Digital", "href": "/capacitaciones#gestion-digital"},
                    {"label": "Curso de Facturación", "href": "/capacitaciones#facturacion"},
                    {"label": "Especialidad en Dirección Médica", "href": "/capacitaciones#direccion-medica"},
                    {"label": "Gestión del Capital Humano", "href": "/capacitaciones#capital-humano"}
                ]},
                {"label": "Congresos", "href": "/biblioteca?categoria=congresos", "children": [
                    {"label": "Congreso de Salud VII 2025", "href": "/biblioteca?tag=congreso-2025"},
                    {"label": "Congreso de Salud VI 2024", "href": "/biblioteca?tag=congreso-2024"},
                    {"label": "Congreso de Salud V 2023", "href": "/biblioteca?tag=congreso-2023"},
                    {"label": "Congresos Anteriores", "href": "/biblioteca?tag=congresos-anteriores"}
                ]},
                {"label": "Jornadas de Enfermería", "href": "/biblioteca?tag=jornadas-enfermeria"},
                {"label": "Eventos Pasados", "href": "/biblioteca?tag=eventos-pasados"}
            ]
        },
        {
            "label": "Alianzas estratégicas",
            "href": "/alianzas",
            "layout": "grid",
            "children": [
                {"label": "IECS", "href": "/alianzas/iecs", "image": "/images/sponsors/iecs-1.jpg"},
                {"label": "LILAS", "href": "/alianzas/lilas", "image": "/images/sponsors/lilas-1.jpg"},
                {"label": "MedOX", "href": "/alianzas/medox", "image": "/images/sponsors/medox-1.jpg"},
                {"label": "SAR", "href": "/alianzas/sar", "image": "/images/sponsors/sar-1.jpg"},
                {"label": "SADAM", "href": "/alianzas/aagos", "image": "/images/sponsors/sadam.jpg"},
                {"label": "CATM", "href": "/alianzas/catm", "image": "/images/sponsors/CATM.jpg"},
                {"label": "UAS", "href": "/alianzas/uas", "image": "/images/sponsors/cropped-logo-UAS-1.jpg"},
                {"label": "EPiHC", "href": "/alianzas/epihc", "image": "/images/sponsors/epihc-logo.jpg"},
                {"label": "ITAES", "href": "/alianzas/itaes", "image": "/images/sponsors/itaes-1.jpg"},
                {"label": "SMIBA", "href": "/alianzas/smiba", "image": "/images/sponsors/smiba-1.jpg"},
                {"label": "UADE", "href": "/alianzas/uade", "image": "/images/sponsors/uade-1.jpg"},
                {"label": "UCA", "href": "/alianzas/uca", "image": "/images/sponsors/uca-1.jpg"}
            ]
        },
        {
            "label": "Normativas y documentos",
            "href": "#",
            "children": [
                {"label": "Material Radiactivo - CABA y GBA", "href": "/biblioteca?tag=material-radiactivo-caba"},
                {"label": "Material Radiactivo - Interior", "href": "/biblioteca?tag=material-radiactivo-interior"}
            ]
        },
        {
            "label": "Editorial",
            "href": "#",
            "children": [
                {"label": "Libros", "href": "/biblioteca?categoria=libros"},
                {"label": "Ediciones Especiales", "href": "/biblioteca?categoria=ediciones-especiales"},
                {"label": "Revista Adecra+Cedim", "href": "/biblioteca?tag=revista-adecra"},
                {"label": "Revista VEA para Enfermería", "href": "/biblioteca?tag=revista-vea"},
                {"label": "Anuario", "href": "/gestiones"},
                {"label": "Manuales", "href": "/biblioteca?categoria=manuales"},
                {"label": "Cuadernillos", "href": "/biblioteca?categoria=cuadernillos"}
            ]
        }
    ]',
    datetime('now'),
    datetime('now')
);

-- Footer Main Links
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
    'menu_adecra_footer_main',
    'org_adecra',
    'Footer Main',
    'footer-main',
    'footer_main',
    '[
        {"label": "Inicio", "href": "/"},
        {"label": "Adecra+Cedim", "href": "/institucional"},
        {"label": "Staff", "href": "/institucional/staff"},
        {"label": "Asociados", "href": "/asociados"},
        {"label": "Capacitaciones", "href": "/capacitaciones"},
        {"label": "Manual del asociado", "href": "#"},
        {"label": "Ingresar", "href": "#"},
        {"label": "Contacto", "href": "/contacto"}
    ]',
    datetime('now'),
    datetime('now')
);

-- Footer Legal Links (empty for now)
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
    'menu_adecra_footer_legal',
    'org_adecra',
    'Footer Legal',
    'footer-legal',
    'footer_legal',
    '[]',
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- 5. SITE ENTRY (for custom domain support)
-- ============================================================
INSERT OR REPLACE INTO sites (id, organization_id, domain, primary_language, created_at, updated_at)
VALUES (
    'site_adecra',
    'org_adecra',
    'adecra.org.ar',
    'es',
    datetime('now'),
    datetime('now')
);

-- Also add localhost entry for development
INSERT OR IGNORE INTO sites (id, organization_id, domain, primary_language, created_at, updated_at)
VALUES (
    'site_adecra_local',
    'org_adecra',
    'localhost',
    'es',
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- VERIFICATION QUERIES (run after seeding)
-- ============================================================
-- SELECT * FROM organizations WHERE slug = 'adecra';
-- SELECT * FROM options WHERE organization_id = 'org_adecra';
-- SELECT * FROM menus WHERE organization_id = 'org_adecra';
-- SELECT * FROM sites WHERE organization_id = 'org_adecra';
