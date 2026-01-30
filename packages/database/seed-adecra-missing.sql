-- ADECRA Missing Content: 4 Alianzas + 6 Capacitaciones
-- Production-ready seed

-- ============================================================
-- ALIANZAS FALTANTES (4)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- IDEA
('page_alianza_idea', 'org_adecra', 'usr_adecra_admin', 'IDEA - Intercambio de Directivos de Empresas y Asociaciones', 'alianzas/idea', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/idea.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">IDEA</h2><p class=\"text-lg mb-8\">Intercambio de experiencias y mejores prácticas entre directivos de instituciones de salud y del sector empresarial.</p><a href=\"https://www.idea.com.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con IDEA', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- RED ESP
('page_alianza_red', 'org_adecra', 'usr_adecra_admin', 'RED - Red de Sostenibilidad en Salud', 'alianzas/red', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/Red-Logo-ESP.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">RED</h2><p class=\"text-lg mb-8\">Red internacional que promueve la sostenibilidad ambiental en instituciones de salud.</p><a href=\"https://www.saludsindano.org/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con RED', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- Alianza Estratégica para la Salud
('page_alianza_estrategica', 'org_adecra', 'usr_adecra_admin', 'Alianza Estratégica para la Salud', 'alianzas/alianza-estrategica-salud', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/alianza-estrategica.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">Alianza Estratégica para la Salud</h2><p class=\"text-lg mb-8\">Coalición de organizaciones comprometidas con la mejora continua del sistema de salud argentino.</p>"}}]',
'Alianza Estratégica para la Salud', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- AAGOS
('page_alianza_aagos', 'org_adecra', 'usr_adecra_admin', 'AAGOS - Asociación Argentina de Auditoría y Gestión Sanitaria', 'alianzas/aagos', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/aagos.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">AAGOS</h2><p class=\"text-lg mb-8\">Asociación Argentina de Auditoría y Gestión de Organizaciones de Salud. Partners estratégicos en capacitación y mejora de gestión.</p><a href=\"https://www.aagos.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con AAGOS', 'alianza', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- CAPACITACIONES (6 cursos)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- Diplomatura en Dirección
('page_cap_diplomatura_direccion', 'org_adecra', 'usr_adecra_admin', 'Diplomatura en Dirección de Establecimientos de Salud', 'capacitaciones/diplomatura-direccion-salud', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)", "title": "Diplomatura en Dirección de Establecimientos de Salud", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Curso integral de administración y gestión de instituciones de salud privada.</p><ul class=\"list-disc ml-6 mt-4\"><li>12 módulos</li><li>Modalidad Virtual</li><li>Certificación UCA</li></ul>"}}, {"type": "raw", "data": {"html": "<div class=\"mt-8\"><a href=\"/contacto\" class=\"inline-block px-6 py-3 bg-cyan-500 text-white rounded-full\">Solicitar información</a></div>"}}]',
'Diplomatura en Dirección de Establecimientos de Salud - UCA/ADECRA', 'capacitacion', datetime('now'), datetime('now'), datetime('now')),

-- Curso Posgrado Enfermería
('page_cap_posgrado_enfermeria', 'org_adecra', 'usr_adecra_admin', 'Curso de Posgrado Gestión de Jefaturas en Áreas de Enfermería', 'capacitaciones/posgrado-jefaturas-enfermeria', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)", "title": "Gestión de Jefaturas en Áreas de Enfermería", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Implementación de sistemas de calidad y seguridad del paciente.</p><ul class=\"list-disc ml-6 mt-4\"><li>8 módulos</li><li>Modalidad Presencial</li></ul>"}}]',
'Curso de Posgrado en Gestión para Jefes de Enfermería', 'capacitacion', datetime('now'), datetime('now'), datetime('now')),

-- Diplomatura Gestión Digital
('page_cap_gestion_digital', 'org_adecra', 'usr_adecra_admin', 'Diplomatura Gestión Digital en Instituciones de Salud', 'capacitaciones/gestion-digital-salud', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "title": "Gestión Digital en Instituciones de Salud", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Transformación digital y gestión de sistemas de información en salud.</p><ul class=\"list-disc ml-6 mt-4\"><li>6 módulos</li><li>Modalidad Virtual</li></ul>"}}]',
'Diplomatura en Gestión Digital para Instituciones de Salud', 'capacitacion', datetime('now'), datetime('now'), datetime('now')),

-- Curso Facturación
('page_cap_facturacion', 'org_adecra', 'usr_adecra_admin', 'Curso de Facturación para Prestadores de Salud', 'capacitaciones/facturacion-prestadores', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #a855f7 0%, #9333ea 100%)", "title": "Facturación para Prestadores de Salud", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Actualización en facturación, nomencladores y gestión de cobros en el sector salud.</p><ul class=\"list-disc ml-6 mt-4\"><li>10 módulos</li><li>Modalidad Híbrida</li><li>En alianza con SADAM</li></ul>"}}]',
'Curso de Facturación para Prestadores de Salud', 'capacitacion', datetime('now'), datetime('now'), datetime('now')),

-- Curso Nivelación Matemática
('page_cap_nivelacion_matematica', 'org_adecra', 'usr_adecra_admin', 'Curso de Nivelación Matemática y Estadística para Gestión de Enfermería', 'capacitaciones/nivelacion-matematica-enfermeria', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f97316 0%, #ea580c 100%)", "title": "Nivelación Matemática y Estadística", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Desarrollo profesional y actualización en herramientas cuantitativas para enfermería.</p><ul class=\"list-disc ml-6 mt-4\"><li>9 módulos</li><li>Modalidad Presencial</li></ul>"}}]',
'Curso de Nivelación Matemática y Estadística para Enfermería', 'capacitacion', datetime('now'), datetime('now'), datetime('now')),

-- Especialidad Dirección Médica
('page_cap_direccion_medica', 'org_adecra', 'usr_adecra_admin', 'Especialidad en Dirección Médica', 'capacitaciones/especialidad-direccion-medica', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", "title": "Especialidad en Dirección Médica", "breadcrumbs": "Capacitaciones"}}, {"type": "intro", "data": {"text": "<p>Formación integral para médicos en roles de liderazgo y dirección de instituciones de salud.</p><ul class=\"list-disc ml-6 mt-4\"><li>Programa extenso</li><li>Certificación UADE</li></ul>"}}]',
'Especialidad en Dirección Médica - UADE/ADECRA', 'capacitacion', datetime('now'), datetime('now'), datetime('now'));
