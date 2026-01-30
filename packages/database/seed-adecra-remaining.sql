-- ADECRA Content - Remaining Pages (6 Comisiones + 8 Alianzas)
-- Production-ready, no sites table
-- Generated: 2024-12-29

-- ============================================================
-- COMISIONES RESTANTES (6)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- 5. Prestadores PAMI
('page_comision_prestadores_pami', 'org_adecra', 'usr_adecra_admin', 'Comisión de Prestadores PAMI', 'comisiones/prestadores-pami', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "title": "Prestadores PAMI", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Prestadores PAMI</b> es un espacio de trabajo colaborativo donde instituciones prestadoras de servicios al Instituto Nacional de Servicios Sociales para Jubilados y Pensionados se reúnen para abordar temas específicos de la relación contractual, facturación, auditoría y gestión de servicios para adultos mayores.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área de Relaciones Institucionales", "email": "institucional@adecra.org.ar"}]}}]',
'Comisión de Prestadores PAMI de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now')),

-- 6. Salud Mental
('page_comision_salud_mental', 'org_adecra', 'usr_adecra_admin', 'Comisión de Salud Mental', 'comisiones/salud-mental', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)", "title": "Salud Mental", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Salud Mental</b> reúne a profesionales y directivos de servicios de salud mental para abordar desafíos específicos del sector. Se trabaja en temas de modelos de atención, desinstitucionalización, integración comunitaria y marco regulatorio de la Ley Nacional de Salud Mental.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área de Salud Mental", "email": "saludmental@adecra.org.ar"}]}}]',
'Comisión de Salud Mental de ADECRA + CEDIM', 'comision', datetime('now'), datetime('now'), datetime('now')),

-- 7. Calidad y Seguridad
('page_comision_calidad_seguridad', 'org_adecra', 'usr_adecra_admin', 'Comisión de Calidad y Seguridad del Paciente', 'comisiones/calidad-y-seguridad', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", "title": "Calidad y Seguridad del Paciente", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Calidad y Seguridad del Paciente</b> promueve la implementación de estándares de calidad y prácticas seguras en las instituciones de salud.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área Médica", "email": "medica@adecra.org.ar"}]}}]',
'Comisión de Calidad y Seguridad del Paciente', 'comision', datetime('now'), datetime('now'), datetime('now')),

-- 8. Clínicas de Rehabilitación
('page_comision_rehabilitacion', 'org_adecra', 'usr_adecra_admin', 'Comisión de Clínicas de Rehabilitación', 'comisiones/clinicas-de-rehabilitacion', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)", "title": "Clínicas de Rehabilitación", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Clínicas de Rehabilitación</b> reúne a profesionales y directivos de instituciones especializadas en rehabilitación física, neurológica y funcional.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área de Comisiones", "email": "info@adecra.org.ar"}]}}]',
'Comisión de Clínicas de Rehabilitación', 'comision', datetime('now'), datetime('now'), datetime('now')),

-- 9. Medicina Nuclear
('page_comision_medicina_nuclear', 'org_adecra', 'usr_adecra_admin', 'Comisión de Medicina Nuclear', 'comisiones/medicina-nuclear', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #16a34a 0%, #15803d 100%)", "title": "Medicina Nuclear", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Medicina Nuclear</b> reúne a especialistas y directivos de servicios de medicina nuclear para abordar aspectos técnicos, regulatorios y de gestión específicos de esta especialidad.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área Técnica", "email": "tecnica@adecra.org.ar"}]}}]',
'Comisión de Medicina Nuclear', 'comision', datetime('now'), datetime('now'), datetime('now')),

-- 10. Enfermeros de Gestión
('page_comision_enfermeros', 'org_adecra', 'usr_adecra_admin', 'Comisión de Enfermeros de Gestión', 'comisiones/enfermeros-de-gestion', 'page', 'published',
'[{"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ec4899 0%, #db2777 100%)", "title": "Enfermeros de Gestión", "breadcrumbs": "Comisiones"}}, {"type": "intro", "data": {"text": "<p>La <b>Comisión de Enfermeros de Gestión</b> es un espacio de encuentro para profesionales de enfermería que ocupan roles de liderazgo y gestión en instituciones de salud.</p>"}}, {"type": "contacts", "data": {"title": "Responsable", "items": [{"name": "Área de Enfermería", "email": "enfermeria@adecra.org.ar"}]}}]',
'Comisión de Enfermeros de Gestión', 'comision', datetime('now'), datetime('now'), datetime('now'));

-- ============================================================
-- ALIANZAS RESTANTES (8)
-- ============================================================
INSERT OR REPLACE INTO posts (id, organization_id, author_id, title, slug, type, status, content, excerpt, template, created_at, updated_at, published_at)
VALUES 
-- 5. UAS
('page_alianza_uas', 'org_adecra', 'usr_adecra_admin', 'Unión Argentina de Salud (UAS)', 'alianzas/uas', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/cropped-logo-UAS-1.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">UNIÓN ARGENTINA DE SALUD (UAS)</h2><p class=\"text-lg mb-8\">Confederación que nuclea a la mayoría de las organizaciones de medicina privada del país.</p><a href=\"https://www.uas.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con la UAS', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 6. SADAM (aagos)
('page_alianza_sadam', 'org_adecra', 'usr_adecra_admin', 'Alianza Estratégica - SADAM', 'alianzas/aagos', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/sadam.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">SADAM</h2><p class=\"text-lg mb-8\">Asociación Argentina de Auditoría y Gestión Sanitaria. En 2023 establecimos una alianza estratégica para lanzar el Curso de Facturación para Prestadores de Salud.</p><a href=\"http://www.sadamweb.com.ar\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar Sitio Web</a>"}}]',
'Alianza con SADAM', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 7. CATM
('page_alianza_catm', 'org_adecra', 'usr_adecra_admin', 'Cámara Argentina de Turismo Médico (CATM)', 'alianzas/catm', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/CATM.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">CATM</h2><p class=\"text-lg mb-8\">En julio 2023 firmamos un convenio de colaboración con la Cámara Argentina de Turismo Médico para potenciar el desarrollo de las organizaciones de salud asociadas.</p><a href=\"https://biblioteca.adecra.org.ar/wp-content/uploads/2024/01/Convenio-Marco-CATM-AdecraCedim.-pdf.pdf\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Ver convenio</a>"}}]',
'Alianza con CATM', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 8. MedOX
('page_alianza_medox', 'org_adecra', 'usr_adecra_admin', 'MedOX - Plataforma de Compras', 'alianzas/medox', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/medox-1.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">MEDOX</h2><p class=\"text-lg mb-8\">MedOX es la más innovadora plataforma de compras para el sector salud. Facilita la transparencia y eficiencia en los procesos de adquisición de insumos.</p><a href=\"https://www.medox.ai/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con MedOX', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 9. EPiHC
('page_alianza_epihc', 'org_adecra', 'usr_adecra_admin', 'EPiHC - Principios Éticos', 'alianzas/epihc', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/epihc-logo.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">EPiHC</h2><p class=\"text-lg mb-8\">Iniciativa de la Corporación Financiera Internacional (IFC) y el Banco Mundial. Adecra+Cedim es aliado en Argentina para promover principios éticos en la atención de salud.</p><a href=\"https://www.epihc.org\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con EPiHC', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 10. IECS
('page_alianza_iecs', 'org_adecra', 'usr_adecra_admin', 'Instituto de Efectividad Clínica y Sanitaria (IECS)', 'alianzas/iecs', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/iecs-1.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">IECS</h2><p class=\"text-lg mb-8\">Desde 2017 Adecra+Cedim y el IECS trabajan en conjunto para contribuir a la mejora del servicio de salud privada. Colaborativas realizadas: Reducción de tiempos de internación y Lesiones por Presión Cero.</p>"}}]',
'Alianza con IECS', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 11. SMIBA
('page_alianza_smiba', 'org_adecra', 'usr_adecra_admin', 'Sociedad de Medicina Interna de Buenos Aires (SMIBA)', 'alianzas/smiba', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/smiba-1.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">SMIBA</h2><p class=\"text-lg mb-8\">Desde 2018 llevamos adelante un convenio de colaboración para intercambio de conocimientos y recursos en docencia, formación e investigación.</p><a href=\"https://www.smiba.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Visitar sitio web</a>"}}]',
'Alianza con SMIBA', 'alianza', datetime('now'), datetime('now'), datetime('now')),

-- 12. SAR
('page_alianza_sar', 'org_adecra', 'usr_adecra_admin', 'Sociedad Argentina de Radiología (SAR)', 'alianzas/sar', 'page', 'published',
'[{"type": "hero", "data": {"style": "image", "image": "/images/sponsors/sar-1.jpg", "breadcrumbs": "Alianzas"}}, {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold mb-8\">SAR</h2><p class=\"text-lg mb-8\">Convenio Marco de Cooperación Institucional y Académico para el fortalecimiento de la especialidad y la formación continua de profesionales.</p><a href=\"/archivos/Convenio-de-cooperacion-ADECRA-CEDIM-SAR-final.pdf\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full\">Descargar Convenio</a>"}}]',
'Alianza con SAR', 'alianza', datetime('now'), datetime('now'), datetime('now'));
