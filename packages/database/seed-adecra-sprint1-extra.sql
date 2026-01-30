-- ADECRA Sprint 1: Encuestas, Investigaciones, Congresos
-- Production-ready seed

-- ============================================================
-- ENCUESTAS (2)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
('page_encuesta_compensaciones', 'org_adecra', 'usr_adecra_admin', 'Encuesta de Compensaciones y Beneficios', 'encuestas/compensaciones-beneficios', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", "title": "Encuesta de Compensaciones y Beneficios", "breadcrumbs": "Investigaciones"}}, {"type": "intro", "data": {"text": "<p>Relevamiento de salarios, beneficios y estructura de compensaciones del sector salud privado.</p><p class=\"mt-4\">Esta encuesta anual permite a las instituciones asociadas:</p><ul class=\"list-disc ml-6 mt-2\"><li>Conocer los niveles salariales del mercado</li><li>Comparar beneficios entre instituciones</li><li>Planificar políticas de compensación</li></ul>"}}, {"type": "raw", "data": {"html": "<div class=\"mt-8 p-6 bg-gray-100 rounded-lg\"><h3 class=\"text-xl font-bold mb-4\">Participar de la encuesta</h3><a href=\"/contacto\" class=\"inline-block px-6 py-3 bg-cyan-500 text-white rounded-full\">Solicitar acceso</a></div>"}}]',
'Encuesta de Compensaciones y Beneficios del sector salud privado', 'encuesta', datetime('now'), datetime('now'), datetime('now')),

('page_encuesta_satisfaccion', 'org_adecra', 'usr_adecra_admin', 'Encuesta de Satisfacción al Paciente', 'encuestas/satisfaccion-paciente', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)", "title": "Encuesta de Satisfacción al Paciente", "breadcrumbs": "Investigaciones"}}, {"type": "intro", "data": {"text": "<p>Medición de la experiencia y satisfacción de pacientes en instituciones de salud privadas.</p><p class=\"mt-4\">Herramienta estandarizada para evaluar:</p><ul class=\"list-disc ml-6 mt-2\"><li>Calidad de atención percibida</li><li>Tiempos de espera</li><li>Comunicación médico-paciente</li><li>Infraestructura y comodidades</li></ul>"}}]',
'Encuesta de Satisfacción al Paciente', 'encuesta', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- INVESTIGACIONES ECONÓMICAS (4)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
('page_indice_costos', 'org_adecra', 'usr_adecra_admin', 'Índice de Costos para la Atención Médica', 'investigaciones/indice-costos', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)", "title": "Índice de Costos para la Atención Médica", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>El <b>Índice de Costos para la Atención Médica</b> que elabora Adecra+Cedim mide la variación de los precios de los principales insumos que las instituciones privadas de salud utilizan para producir atención médica.</p><p class=\"mt-4\">Publicación mensual con análisis detallado de:</p><ul class=\"list-disc ml-6 mt-2\"><li>Costos laborales</li><li>Insumos médicos</li><li>Medicamentos</li><li>Servicios y tarifas</li></ul>"}}]',
'Índice de Costos para la Atención Médica - ADECRA+CEDIM', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

('page_estudios_anuales', 'org_adecra', 'usr_adecra_admin', 'Estudios Económicos Anuales', 'investigaciones/estudios-anuales', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)", "title": "Estudios Económicos Anuales", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Análisis anual de la situación económica del sector salud privado con estadísticas y proyecciones.</p>"}}]',
'Estudios Económicos Anuales del sector salud', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

('page_panorama_mensual', 'org_adecra', 'usr_adecra_admin', 'Panorama Económico Mensual', 'investigaciones/panorama-mensual', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ec4899 0%, #db2777 100%)", "title": "Panorama Económico Mensual", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Informe mensual con las principales novedades económicas de Argentina y su impacto en el sector salud.</p>"}}]',
'Panorama Económico Mensual', 'investigacion', datetime('now'), datetime('now'), datetime('now')),

('page_coyuntura', 'org_adecra', 'usr_adecra_admin', 'Informes de Coyuntura', 'investigaciones/informes-coyuntura', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)", "title": "Informes de Coyuntura", "breadcrumbs": "Investigaciones Económicas"}}, {"type": "intro", "data": {"text": "<p>Análisis de la situación actual del sector salud con datos económicos y tendencias del mercado.</p>"}}]',
'Informes de Coyuntura económica del sector salud', 'investigacion', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- CONGRESOS (6 históricos)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
('page_congreso_2025', 'org_adecra', 'usr_adecra_admin', 'VII Congreso de Salud ADECRA+CEDIM 2025', 'congresos/congreso-2025', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", "title": "VII Congreso de Salud 2025", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p><b>28 de agosto de 2025</b></p><p class=\"mt-4\">El principal evento del sector de salud privada en Argentina. Más de 1000 profesionales se reúnen para debatir el futuro de la salud.</p>"}}, {"type": "raw", "data": {"html": "<div class=\"mt-8\"><a href=\"/contacto\" class=\"inline-block px-6 py-3 bg-cyan-500 text-white rounded-full text-lg font-semibold\">Inscribirme</a></div>"}}]',
'VII Congreso de Salud ADECRA+CEDIM 2025', 'congreso', datetime('now'), datetime('now'), datetime('now')),

('page_congreso_2024', 'org_adecra', 'usr_adecra_admin', 'VI Congreso de Salud 2024', 'congresos/congreso-2024', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)", "title": "VI Congreso de Salud 2024", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Edición 2024 del Congreso de Salud ADECRA+CEDIM. Más de 800 asistentes.</p>"}}]',
'VI Congreso de Salud ADECRA+CEDIM 2024', 'congreso', datetime('now'), datetime('now'), datetime('now')),

('page_congreso_2023', 'org_adecra', 'usr_adecra_admin', 'V Congreso de Salud 2023', 'congresos/congreso-2023', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)", "title": "V Congreso de Salud 2023", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Post-pandemia: el regreso a la presencialidad plena.</p>"}}]',
'V Congreso de Salud 2023', 'congreso', datetime('now'), datetime('now'), datetime('now')),

('page_congreso_2022', 'org_adecra', 'usr_adecra_admin', 'IV Congreso de Salud 2022', 'congresos/congreso-2022', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #f97316 0%, #ea580c 100%)", "title": "IV Congreso de Salud 2022", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Formato híbrido: presencial + virtual.</p>"}}]',
'IV Congreso de Salud 2022', 'congreso', datetime('now'), datetime('now'), datetime('now')),

('page_congreso_2019', 'org_adecra', 'usr_adecra_admin', 'III Congreso de Salud 2019', 'congresos/congreso-2019', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)", "title": "III Congreso de Salud 2019", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Último congreso pre-pandemia.</p>"}}]',
'III Congreso de Salud 2019', 'congreso', datetime('now'), datetime('now'), datetime('now')),

('page_congreso_2018', 'org_adecra', 'usr_adecra_admin', 'II Congreso de Salud 2018', 'congresos/congreso-2018', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "title": "II Congreso de Salud 2018", "breadcrumbs": "Congresos"}}, {"type": "intro", "data": {"text": "<p>Segunda edición del congreso.</p>"}}]',
'II Congreso de Salud 2018', 'congreso', datetime('now'), datetime('now'), datetime('now'));
