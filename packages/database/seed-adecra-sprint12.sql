-- ADECRA Sprint 1.2: Congresos, Encuestas, Investigaciones, Jornadas
-- Production-ready seed

-- ============================================================
-- CONGRESOS (6 históricos)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- Congreso 2024
('page_congreso_2024', 'org_adecra', 'usr_adecra_admin', 'XXI Congreso Nacional ADECRA 2024', 'congresos/2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)", "title": "XXI Congreso Nacional ADECRA 2024", "subtitle": "Innovación y Sostenibilidad en Salud", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">El XXI Congreso Nacional ADECRA se realizó en Buenos Aires, reuniendo a más de 500 profesionales del sector salud.</p>"}}, {"type": "raw", "data": {"html": "<div class=\"grid md:grid-cols-2 gap-8 my-8\"><div class=\"bg-cyan-50 p-6 rounded-xl\"><h3 class=\"font-bold text-lg mb-2\">📅 Fecha</h3><p>15-17 de Octubre 2024</p></div><div class=\"bg-cyan-50 p-6 rounded-xl\"><h3 class=\"font-bold text-lg mb-2\">📍 Lugar</h3><p>Centro de Convenciones Buenos Aires</p></div></div>"}}]',
'XXI Congreso Nacional ADECRA 2024 - Innovación y Sostenibilidad', 'congreso', datetime('now'), datetime('now'), datetime('now')),

-- Congreso 2023
('page_congreso_2023', 'org_adecra', 'usr_adecra_admin', 'XX Congreso Nacional ADECRA 2023', 'congresos/2023', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #14b8a6 100%)", "title": "XX Congreso Nacional ADECRA 2023", "subtitle": "Transformación Digital en Salud", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>El XX Congreso conmemoró dos décadas de liderazgo en el sector salud privado argentino.</p>"}}]',
'XX Congreso Nacional ADECRA 2023', 'congreso', datetime('now'), datetime('now'), datetime('now')),

-- Congreso 2022
('page_congreso_2022', 'org_adecra', 'usr_adecra_admin', 'XIX Congreso Nacional ADECRA 2022', 'congresos/2022', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)", "title": "XIX Congreso Nacional ADECRA 2022", "subtitle": "Recuperación Post-Pandemia", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Primer congreso presencial tras la pandemia, enfocado en la recuperación del sector.</p>"}}]',
'XIX Congreso Nacional ADECRA 2022', 'congreso', datetime('now'), datetime('now'), datetime('now')),

-- Congreso 2021
('page_congreso_2021', 'org_adecra', 'usr_adecra_admin', 'XVIII Congreso Nacional ADECRA 2021 (Virtual)', 'congresos/2021', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)", "title": "XVIII Congreso Nacional ADECRA 2021", "subtitle": "Edición Virtual - Resiliencia en Tiempos de Crisis", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Primera edición 100% virtual del congreso, con más de 1000 participantes conectados.</p>"}}]',
'XVIII Congreso Nacional ADECRA 2021 Virtual', 'congreso', datetime('now'), datetime('now'), datetime('now')),

-- Congreso 2019
('page_congreso_2019', 'org_adecra', 'usr_adecra_admin', 'XVII Congreso Nacional ADECRA 2019', 'congresos/2019', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)", "title": "XVII Congreso Nacional ADECRA 2019", "subtitle": "Gestión de Calidad en Instituciones de Salud", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Congreso centrado en sistemas de gestión de calidad y acreditación hospitalaria.</p>"}}]',
'XVII Congreso Nacional ADECRA 2019', 'congreso', datetime('now'), datetime('now'), datetime('now')),

-- Congreso 2018
('page_congreso_2018', 'org_adecra', 'usr_adecra_admin', 'XVI Congreso Nacional ADECRA 2018', 'congresos/2018', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #dc2626 0%, #ea580c 100%)", "title": "XVI Congreso Nacional ADECRA 2018", "subtitle": "Economía de la Salud", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Análisis económico del sector y sustentabilidad de las instituciones de salud.</p>"}}]',
'XVI Congreso Nacional ADECRA 2018', 'congreso', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- ENCUESTAS (2)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- Encuesta Satisfacción
('page_encuesta_satisfaccion', 'org_adecra', 'usr_adecra_admin', 'Encuesta de Satisfacción de Afiliados 2024', 'encuestas/satisfaccion-afiliados-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)", "title": "Encuesta de Satisfacción de Afiliados 2024", "breadcrumbs": "Encuestas"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">Resultados del estudio anual de satisfacción de afiliados a instituciones asociadas a ADECRA.</p>"}}, {"type": "raw", "data": {"html": "<div class=\"bg-cyan-50 p-8 rounded-xl my-8\"><h3 class=\"font-bold text-2xl mb-4\">📊 Principales Resultados</h3><ul class=\"space-y-3\"><li>✅ 87% satisfacción general</li><li>✅ 92% calidad de atención médica</li><li>✅ 78% tiempos de espera</li><li>✅ 85% infraestructura</li></ul></div>"}}]',
'Encuesta de Satisfacción de Afiliados 2024', 'encuesta', datetime('now'), datetime('now'), datetime('now')),

-- Encuesta Recursos Humanos
('page_encuesta_rrhh', 'org_adecra', 'usr_adecra_admin', 'Encuesta de Recursos Humanos en Salud 2024', 'encuestas/recursos-humanos-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #10b981 100%)", "title": "Encuesta de Recursos Humanos en Salud 2024", "breadcrumbs": "Encuestas"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">Análisis del mercado laboral en el sector salud privado argentino.</p>"}}, {"type": "raw", "data": {"html": "<div class=\"bg-green-50 p-8 rounded-xl my-8\"><h3 class=\"font-bold text-2xl mb-4\">👥 Datos Clave</h3><ul class=\"space-y-3\"><li>📈 +12% demanda de enfermeros</li><li>📊 Salarios promedio por especialidad</li><li>🎓 Brechas de formación identificadas</li></ul></div>"}}]',
'Encuesta de Recursos Humanos en Salud 2024', 'encuesta', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- INVESTIGACIONES ECONÓMICAS (6)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- Informe Económico Mensual
('page_inv_informe_mensual', 'org_adecra', 'usr_adecra_admin', 'Informe Económico Mensual del Sector Salud', 'investigaciones/informe-economico-mensual', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", "title": "Informe Económico Mensual", "subtitle": "Análisis del Sector Salud Privado", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Publicación mensual con indicadores económicos clave del sector salud privado argentino.</p>"}}, {"type": "raw", "data": {"html": "<a href=\"/biblioteca\" class=\"inline-block px-6 py-3 bg-indigo-500 text-white rounded-full mt-4\">Ver informes en Biblioteca</a>"}}]',
'Informe Económico Mensual del Sector Salud', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

-- Costos Hospitalarios
('page_inv_costos', 'org_adecra', 'usr_adecra_admin', 'Estudio de Costos Hospitalarios', 'investigaciones/costos-hospitalarios', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", "title": "Estudio de Costos Hospitalarios", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Análisis detallado de la estructura de costos en instituciones de salud privada.</p>"}}]',
'Estudio de Costos Hospitalarios', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

-- Análisis Aranceles
('page_inv_aranceles', 'org_adecra', 'usr_adecra_admin', 'Análisis de Aranceles y Prestaciones', 'investigaciones/aranceles-prestaciones', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ec4899 0%, #be185d 100%)", "title": "Análisis de Aranceles y Prestaciones", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Comparativo de aranceles de prestaciones médicas entre obras sociales y prepagas.</p>"}}]',
'Análisis de Aranceles y Prestaciones Médicas', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

-- Impacto Inflación
('page_inv_inflacion', 'org_adecra', 'usr_adecra_admin', 'Impacto de la Inflación en el Sector Salud', 'investigaciones/impacto-inflacion', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "title": "Impacto de la Inflación en el Sector Salud", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Estudio sobre los efectos de la inflación en costos operativos y sustentabilidad.</p>"}}]',
'Impacto de la Inflación en el Sector Salud', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

-- Inversiones en Salud
('page_inv_inversiones', 'org_adecra', 'usr_adecra_admin', 'Inversiones y Tecnología en Salud', 'investigaciones/inversiones-tecnologia', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0891b2 100%)", "title": "Inversiones y Tecnología en Salud", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Análisis de inversiones en equipamiento médico y tecnología hospitalaria.</p>"}}]',
'Inversiones y Tecnología en el Sector Salud', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

-- Mercado Salud
('page_inv_mercado', 'org_adecra', 'usr_adecra_admin', 'Análisis del Mercado de Salud Argentino', 'investigaciones/mercado-salud-argentina', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #15803d 100%)", "title": "Análisis del Mercado de Salud Argentino", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Panorama general del mercado de salud en Argentina: público, obras sociales y privado.</p>"}}]',
'Análisis del Mercado de Salud Argentino', 'investigacion', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- JORNADAS (3)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- Jornada Enfermería
('page_jornada_enfermeria', 'org_adecra', 'usr_adecra_admin', 'Jornada Nacional de Enfermería 2024', 'jornadas/enfermeria-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)", "title": "Jornada Nacional de Enfermería 2024", "subtitle": "Liderazgo y Gestión en Enfermería", "breadcrumbs": "Jornadas"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">Encuentro anual de profesionales y líderes de enfermería de instituciones asociadas.</p>"}}, {"type": "raw", "data": {"html": "<div class=\"grid md:grid-cols-3 gap-6 my-8\"><div class=\"bg-cyan-50 p-6 rounded-xl text-center\"><div class=\"text-3xl mb-2\">📅</div><h4 class=\"font-bold\">12 Mayo 2024</h4></div><div class=\"bg-cyan-50 p-6 rounded-xl text-center\"><div class=\"text-3xl mb-2\">📍</div><h4 class=\"font-bold\">Buenos Aires</h4></div><div class=\"bg-cyan-50 p-6 rounded-xl text-center\"><div class=\"text-3xl mb-2\">👥</div><h4 class=\"font-bold\">+300 asistentes</h4></div></div>"}}]',
'Jornada Nacional de Enfermería 2024', 'jornada', datetime('now'), datetime('now'), datetime('now')),

-- Jornada Directores Médicos
('page_jornada_directores', 'org_adecra', 'usr_adecra_admin', 'Jornada de Directores Médicos 2024', 'jornadas/directores-medicos-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", "title": "Jornada de Directores Médicos 2024", "subtitle": "Desafíos de la Dirección Médica Moderna", "breadcrumbs": "Jornadas"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">Espacio de intercambio para directores médicos de instituciones de salud.</p>"}}]',
'Jornada de Directores Médicos 2024', 'jornada', datetime('now'), datetime('now'), datetime('now')),

-- Jornada Administración
('page_jornada_administracion', 'org_adecra', 'usr_adecra_admin', 'Jornada de Administración Hospitalaria 2024', 'jornadas/administracion-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f97316 0%, #ea580c 100%)", "title": "Jornada de Administración Hospitalaria 2024", "subtitle": "Eficiencia y Gestión Financiera", "breadcrumbs": "Jornadas"}}, {"type": "intro", "data": {"text": "<p class=\"text-xl\">Encuentro de administradores y gerentes de instituciones de salud.</p>"}}]',
'Jornada de Administración Hospitalaria 2024', 'jornada', datetime('now'), datetime('now'), datetime('now'));
