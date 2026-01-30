-- ADECRA Content - Comisiones y Alianzas
-- Migración de adecra-content.ts a base de datos
-- Generated: 2024-12-29

-- ============================================================
-- COMISIONES (10 páginas)
-- ============================================================

INSERT OR REPLACE INTO posts (
    id, organization_id, author_id, title, slug, type, status, content, 
    excerpt, featured_image, template, created_at, updated_at, published_at
) VALUES 
-- 1. Asuntos Legales
(
    'page_comision_asuntos_legales',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Asuntos Legales',
    'comisiones/asuntos-legales',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #a855f7 0%, #9333ea 100%)", "title": "Asuntos Legales", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Asuntos Legales</b> es un espacio de trabajo colaborativo donde profesionales del derecho y representantes de instituciones de salud se reúnen mensualmente para abordar temas jurídicos relevantes del sector. Su objetivo es generar consensos, compartir experiencias y desarrollar estrategias legales que fortalezcan la gestión institucional y protejan los derechos de los prestadores de salud privada.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área Legal", "email": "legal@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Asuntos Legales de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 2. Comunicación
(
    'page_comision_comunicacion',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Comunicación',
    'comisiones/comunicacion',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)", "title": "Comunicación", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Comunicación</b> es un espacio donde profesionales de comunicación institucional y marketing de salud se reúnen para compartir estrategias, herramientas y mejores prácticas en comunicación sanitaria. El objetivo es fortalecer la imagen institucional, mejorar la comunicación con pacientes y comunidad, y gestionar eficazmente la reputación de las organizaciones de salud.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de Comunicación", "email": "comunicacion@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Comunicación de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 3. Recursos Humanos
(
    'page_comision_recursos_humanos',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Recursos Humanos',
    'comisiones/recursos-humanos',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #eab308 0%, #ca8a04 100%)", "title": "Recursos Humanos", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Recursos Humanos</b> es un espacio donde profesionales de gestión de personas en salud se reúnen para abordar desafíos de atracción, retención y desarrollo de talento. Se trabaja en temas de compensaciones, beneficios, clima laboral, capacitación, convenios colectivos y estrategias para fortalecer el capital humano en las instituciones de salud.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de RRHH", "email": "rrhh@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Recursos Humanos de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 4. Prestadores PAMI
(
    'page_comision_prestadores_pami',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Prestadores PAMI',
    'comisiones/prestadores-pami',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", "title": "Prestadores PAMI", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Prestadores PAMI</b> es un espacio de trabajo colaborativo donde instituciones prestadoras de servicios al Instituto Nacional de Servicios Sociales para Jubilados y Pensionados se reúnen para abordar temas específicos de la relación contractual, facturación, auditoría y gestión de servicios para adultos mayores.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de Relaciones Institucionales", "email": "institucional@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Prestadores PAMI de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 5. Salud Mental
(
    'page_comision_salud_mental',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Salud Mental',
    'comisiones/salud-mental',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)", "title": "Salud Mental", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Salud Mental</b> reúne a profesionales y directivos de servicios de salud mental para abordar desafíos específicos del sector. Se trabaja en temas de modelos de atención, desinstitucionalización, integración comunitaria, marco regulatorio de la Ley Nacional de Salud Mental, y desarrollo de estrategias para mejorar el acceso y la calidad de los servicios.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de Salud Mental", "email": "saludmental@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Salud Mental de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 6. Calidad y Seguridad
(
    'page_comision_calidad_seguridad',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Calidad y Seguridad del Paciente',
    'comisiones/calidad-y-seguridad',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)", "title": "Calidad y Seguridad del Paciente", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Calidad y Seguridad del Paciente</b> promueve la implementación de estándares de calidad y prácticas seguras en las instituciones de salud.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área Médica", "email": "medica@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Calidad y Seguridad del Paciente',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 7. Directores Médicos
(
    'page_comision_directores_medicos',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Directores Médicos',
    'comisiones/directores-medicos',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #9c2a8c 0%, #9c2a8c 100%)", "title": "Directores Médicos", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>En 2009, se conformó la <b>Comisión de Directores Médicos</b>, un espacio en el que un grupo de profesionales, líderes de instituciones y comprometidos con la gestión, se reúnen mensualmente con la finalidad de trabajar sobre normativas y procedimientos relativos a la función del Director y la actividad en general del establecimiento de salud.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Chantal de la Bouillerie", "email": "chantal@adecra.org.ar", "image": "/images/23013.jpg"}]}},
        {"type": "coordinators", "data": {"title": "Coordinadores", "items": [{"name": "Dra. Andrea Perot", "institution": "CEMIC - CABA", "image": "/images/2148829324.jpg"}, {"name": "Dra. Viviana Romero", "institution": "Clínica del Valle - Comodoro Rivadavia", "image": "/images/2149152535.jpg"}, {"name": "Dr. José Luis Leone", "institution": "Clínica Bessone - Prov. Bs. As.", "image": "/images/2149281072.jpg"}, {"name": "Dr. Roberto Martínez", "institution": "Hospital Italiano de La Plata - Prov. Bs. As.", "image": "/images/2149611193.jpg"}]}}
    ]',
    'Comisión de Directores Médicos de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 8. Clínicas de Rehabilitación
(
    'page_comision_rehabilitacion',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Clínicas de Rehabilitación',
    'comisiones/clinicas-de-rehabilitacion',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)", "title": "Clínicas de Rehabilitación", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Clínicas de Rehabilitación</b> reúne a profesionales y directivos de instituciones especializadas en rehabilitación física, neurológica y funcional. Este espacio de trabajo colaborativo aborda desafíos específicos del sector, comparte mejores prácticas y desarrolla estrategias para optimizar la calidad de atención y la gestión de servicios de rehabilitación.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de Comisiones", "email": "info@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Clínicas de Rehabilitación de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 9. Medicina Nuclear
(
    'page_comision_medicina_nuclear',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Medicina Nuclear',
    'comisiones/medicina-nuclear',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #16a34a 0%, #15803d 100%)", "title": "Medicina Nuclear", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Medicina Nuclear</b> reúne a especialistas y directivos de servicios de medicina nuclear para abordar aspectos técnicos, regulatorios y de gestión específicos de esta especialidad. Se trabaja en temas de seguridad radiológica, actualización de nomencladores, acceso a radiofármacos y desarrollo de protocolos de calidad para diagnóstico y tratamiento.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área Técnica", "email": "tecnica@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Medicina Nuclear de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 10. Enfermeros de Gestión
(
    'page_comision_enfermeros',
    'org_adecra',
    'usr_adecra_admin',
    'Comisión de Enfermeros de Gestión',
    'comisiones/enfermeros-de-gestion',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "gradient", "gradient": "linear-gradient(135deg, #ec4899 0%, #db2777 100%)", "title": "Enfermeros de Gestión", "breadcrumbs": "Comisiones"}},
        {"type": "intro", "data": {"image": "/images/2149152536.jpg", "text": "<p>La <b>Comisión de Enfermeros de Gestión</b> es un espacio de encuentro para profesionales de enfermería que ocupan roles de liderazgo y gestión en instituciones de salud. Se reúnen mensualmente para abordar desafíos de gestión del cuidado, desarrollo profesional, calidad asistencial y fortalecimiento del rol de enfermería en la toma de decisiones institucionales.</p>"}},
        {"type": "contacts", "data": {"title": "Responsable por parte de ADECRA + CEDIM:", "items": [{"name": "Área de Enfermería", "email": "enfermeria@adecra.org.ar", "image": "/images/23013.jpg"}]}}
    ]',
    'Comisión de Enfermeros de Gestión de ADECRA + CEDIM',
    '/images/2149152536.jpg',
    'comision',
    datetime('now'),
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- ALIANZAS (12 páginas)
-- ============================================================

INSERT OR REPLACE INTO posts (
    id, organization_id, author_id, title, slug, type, status, content, 
    excerpt, featured_image, template, created_at, updated_at, published_at
) VALUES 
-- 1. SADAM (aagos)
(
    'page_alianza_sadam',
    'org_adecra',
    'usr_adecra_admin',
    'Alianza Estratégica - SADAM',
    'alianzas/aagos',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/sadam.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">SADAM</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Asociación Argentina de Auditoría y Gestión Sanitaria (SADAM)</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Con el compromiso de seguir fortaleciendo a las instituciones de salud en todo el país, en 2023 establecimos una alianza estratégica con la Asociación Argentina de Auditoría y Gestión Sanitaria (SADAM) para lanzar el Curso de Facturación para Prestadores de Salud</p><div class=\"mt-4\"><a href=\"http://www.sadamweb.com.ar\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar Sitio Web</a></div>"}}
    ]',
    'Alianza Estratégica para la Salud',
    '/images/sponsors/sadam.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 2. CATM
(
    'page_alianza_catm',
    'org_adecra',
    'usr_adecra_admin',
    'Cámara Argentina de Turismo Médico (CATM)',
    'alianzas/catm',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/CATM.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">Cámara Argentina de Turismo Médico (CATM)</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">En julio 2023 firmamos un convenio de colaboración con la Cámara Argentina de Turismo Médico. El mismo pretende fortalecer el vínculo entre ambas cámaras con el fin de potenciar el desarrollo de las organizaciones de salud asociadas.</p><a href=\"https://biblioteca.adecra.org.ar/wp-content/uploads/2024/01/Convenio-Marco-CATM-AdecraCedim.-pdf.pdf\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Ver convenio</a>"}}
    ]',
    'Alianza con la Cámara Argentina de Turismo Médico',
    '/images/sponsors/CATM.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 3. UCA
(
    'page_alianza_uca',
    'org_adecra',
    'usr_adecra_admin',
    'Universidad Católica Argentina (UCA)',
    'alianzas/uca',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/uca-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">UNIVERSIDAD CATÓLICA ARGENTINA (UCA)</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Desde hace más de 10 años, Adecra+Cedim y la Universidad Católica Argentina (UCA) trabajan juntas en la capacitación de los profesionales de la salud de la Argentina.</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Entre las actividades más destacadas se encuentran las jornadas de enfermería y la Diplomatura en Dirección en Establecimientos de Salud.</p><a href=\"https://www.uca.edu.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a>"}}
    ]',
    'Alianza con la UCA',
    '/images/sponsors/uca-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 4. UADE
(
    'page_alianza_uade',
    'org_adecra',
    'usr_adecra_admin',
    'Universidad Argentina de la Empresa (UADE)',
    'alianzas/uade',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/uade-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">UNIVERSIDAD ARGENTINA DE LA EMPRESA (UADE)</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Convenio de colaboración académica para la realización de actividades de capacitación conjunta.</p><a href=\"https://www.uade.edu.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a>"}}
    ]',
    'Alianza con la UADE',
    '/images/sponsors/uade-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 5. UAS
(
    'page_alianza_uas',
    'org_adecra',
    'usr_adecra_admin',
    'Unión Argentina de Salud (UAS)',
    'alianzas/uas',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/cropped-logo-UAS-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">UNIÓN ARGENTINA DE SALUD (UAS)</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Confederación que nuclea a la mayoría de las organizaciones de medicina privada del país.</p><a href=\"https://www.uas.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a>"}}
    ]',
    'Alianza con la UAS',
    '/images/sponsors/cropped-logo-UAS-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 6. ITAES
(
    'page_alianza_itaes',
    'org_adecra',
    'usr_adecra_admin',
    'ITAES',
    'alianzas/itaes',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/itaes-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">ITAES</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Instituto Técnico para la Acreditación de Establecimientos de Salud.</p><a href=\"http://www.itaes.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a>"}}
    ]',
    'Alianza con ITAES',
    '/images/sponsors/itaes-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 7. LILAS
(
    'page_alianza_lilas',
    'org_adecra',
    'usr_adecra_admin',
    'Liga Ibero Latinoamericana de Salud (LILAS)',
    'alianzas/lilas',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/lilas-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">LILAS – LIGA IBERO LATINOAMERICANA DE SALUD</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">En 2016, la Asociación de Clínicas Sanatorios y Hospitales Privados de la República Argentina (ADECRA), la Asociación Colombiana de Hospitales y Clínicas (ACHC), la Asociación Nacional de Hospitales Privados de Brasil (ANAPH) y el Consorcio Mexicano de Hospitales (CMH) firmaron un acuerdo que tiene por objetivo promover la cooperación entre dichas organizaciones.</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\"><b>Organizaciones integrantes:</b><br>• ADECRA (Argentina)<br>• ACHC - achc.org.co (Colombia)<br>• ANAPH - anahp.com.br (Brasil)<br>• CMH - cmhac.com (México)</p>"}}
    ]',
    'Alianza internacional con LILAS',
    '/images/sponsors/lilas-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 8. MedOX
(
    'page_alianza_medox',
    'org_adecra',
    'usr_adecra_admin',
    'MedOX - Plataforma de Compras',
    'alianzas/medox',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/medox-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">MEDOX</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">MedOX es la más innovadora plataforma de compras para el sector salud. A través de soluciones avanzadas, facilita la transparencia y eficiencia en los procesos de adquisición de insumos.</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Es accesible para instituciones de cualquier tamaño y especialidad, garantizando una mejor gestión de suministros.</p><div class=\"mt-4\"><a href=\"https://www.medox.ai/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a></div>"}}
    ]',
    'Alianza con MedOX - Plataforma de compras para el sector salud',
    '/images/sponsors/medox-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 9. EPiHC
(
    'page_alianza_epihc',
    'org_adecra',
    'usr_adecra_admin',
    'EPiHC - Principios Éticos de Atención de Salud',
    'alianzas/epihc',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/epihc-logo.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">EPiHC (Principios Éticos de la Atención de la Salud)</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">EPiHC es una iniciativa de la Corporación Financiera Internacional (IFC) y el Banco Mundial, establecida en 2019. Se trata de una campaña de acción colectiva que trabaja sobre la base de 10 principios compartidos.</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Adecra+Cedim es aliado en Argentina y, en este marco, EPiHC pone a disposición de sus miembros talleres frecuentes, boletines y una biblioteca abierta.</p><div class=\"mt-4\"><a href=\"https://www.epihc.org\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a></div>"}}
    ]',
    'Alianza con EPiHC - IFC y Banco Mundial',
    '/images/sponsors/epihc-logo.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 10. IECS
(
    'page_alianza_iecs',
    'org_adecra',
    'usr_adecra_admin',
    'Instituto de Efectividad Clínica y Sanitaria (IECS)',
    'alianzas/iecs',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/iecs-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">INSTITUTO DE EFECTIVIDAD CLÍNICA Y SANITARIA</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Desde 2017 Adecra+Cedim y el Instituto de Efectividad Clínica y Sanitaria (IECS) trabajan en conjunto con el objetivo de contribuir a la mejora del servicio de salud privada de la Argentina.</p><p class=\"text-lg text-gray-600 leading-relaxed mb-8\"><b>Colaborativas realizadas:</b><br>• Reducción de tiempos de internación (2017-2018)<br>• Lesiones por Presión Cero (2018-2019)</p>"}}
    ]',
    'Alianza con IECS para mejora colaborativa',
    '/images/sponsors/iecs-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 11. SMIBA
(
    'page_alianza_smiba',
    'org_adecra',
    'usr_adecra_admin',
    'Sociedad de Medicina Interna de Buenos Aires (SMIBA)',
    'alianzas/smiba',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/smiba-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">SOCIEDAD DE MEDICINA INTERNA DE BUENOS AIRES</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Desde 2018 Adecra y la Sociedad de Medicina Interna de Buenos Aires (SMIBA) llevan adelante un convenio de colaboración y participación de intercambio de conocimientos, experiencias y recursos en el campo de la docencia, formación e investigación.</p><div class=\"mt-4\"><a href=\"https://www.smiba.org.ar/\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Visitar sitio web</a></div>"}}
    ]',
    'Alianza con SMIBA',
    '/images/sponsors/smiba-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
),
-- 12. SAR
(
    'page_alianza_sar',
    'org_adecra',
    'usr_adecra_admin',
    'Sociedad Argentina de Radiología (SAR)',
    'alianzas/sar',
    'page',
    'published',
    '[
        {"type": "hero", "data": {"style": "image", "image": "/images/sponsors/sar-1.jpg", "title": "", "breadcrumbs": "Alianzas"}},
        {"type": "raw", "data": {"html": "<h2 class=\"text-3xl font-bold text-gray-800 mb-8\">SOCIEDAD ARGENTINA DE RADIOLOGÍA</h2><p class=\"text-lg text-gray-600 leading-relaxed mb-8\">Convenio Marco de Cooperación Institucional y Académico entre Adecra-Cedim y SAR para el fortalecimiento de la especialidad y la formación continua de profesionales.</p><div class=\"mt-4\"><a href=\"/archivos/Convenio-de-cooperacion-ADECRA-CEDIM-SAR-final.pdf\" target=\"_blank\" class=\"inline-block px-6 py-2 bg-cyan-500 text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors\">Descargar Convenio</a></div>"}}
    ]',
    'Alianza con SAR',
    '/images/sponsors/sar-1.jpg',
    'alianza',
    datetime('now'),
    datetime('now'),
    datetime('now')
);

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================
-- SELECT COUNT(*) as total_pages FROM posts WHERE organization_id = 'org_adecra' AND type = 'page';
-- SELECT slug, title FROM posts WHERE organization_id = 'org_adecra' AND type = 'page' ORDER BY slug;
