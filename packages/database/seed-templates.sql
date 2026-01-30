-- Seed: seed-templates.sql
-- Description: Initial templates for different verticals and page types.

-- ============================================================
-- 1. ASSOCIATION (ADECRA-like)
-- ============================================================

-- Home Page Template
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_assoc_home', NULL, 'association', 'Home Page Asociación', 'Landing page ideal para cámaras y asociaciones.', '/images/templates/assoc-home.jpg', 
'[
  {"type": "hero", "data": {"title": "Liderando con Excelencia", "subtitle": "Protegemos y potenciamos a las instituciones del sector.", "style": "gradient"}},
  {"type": "features", "data": {"items": [
    {"icon": "Activity", "title": "Gestión Eficiente", "desc": "Optimizamos procesos operativos."},
    {"icon": "Briefcase", "title": "Asesoría Legal", "desc": "Soporte jurídico especializado."},
    {"icon": "Users", "title": "Comunidad", "desc": "Red de contactos estratégicos."}
  ]}},
  {"type": "cta", "data": {"title": "¿Listo para asociarte?", "button": "Ver Requisitos", "href": "/asociarte"}}
]', 'landing', false);

-- Services Page Template
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_assoc_services', NULL, 'association', 'Nuestros Servicios', 'Página para listar servicios y beneficios para socios.', NULL,
'[
  {"type": "hero", "data": {"title": "Servicios para Asociados", "style": "image", "image": "/images/headers/services.jpg"}},
  {"type": "features", "data": {"items": [
    {"title": "Capacitación Continua", "desc": "Cursos y seminarios de actualización."},
    {"title": "Representación Gremial", "desc": "Defensa de los intereses del sector."},
    {"title": "Informes Económicos", "desc": "Acceso a datos clave del mercado."}
  ]}}
]', 'services', false);

-- ============================================================
-- 2. RESTAURANT
-- ============================================================

-- Restaurant Home
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_rest_home', NULL, 'restaurant', 'Home Restaurant Premium', 'Diseño visual enfocado en gastronomía.', NULL,
'[
  {"type": "hero", "data": {"title": "Experiencia Gurmet", "subtitle": "Sabores que cuentan historias.", "style": "image", "image": "/images/restaurant/hero.jpg"}},
  {"type": "raw", "data": {"html": "<div class=\"text-center py-10\"><h2>Nuestro Menú</h2><p>Explora nuestras especialidades</p></div>"}},
  {"type": "cta", "data": {"title": "Reserva tu Mesa", "button": "Reservar Ahora", "href": "/contacto"}}
]', 'landing', false);

-- Restaurant Menu
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_rest_menu', NULL, 'restaurant', 'Carta / Menú Digital', 'Ideal para mostrar platos y precios.', NULL,
'[
  {"type": "hero", "data": {"title": "Nuestra Carta", "style": "gradient"}},
  {"type": "raw", "data": {"html": "<div class=\"grid md:grid-cols-2 gap-4 p-6\"><div><h3>Entradas</h3><ul><li>Empanadas - $100</li><li>Provoleta - $150</li></ul></div><div><h3>Platos Principales</h3><ul><li>Bife de Chorizo - $500</li><li>Pasta del día - $400</li></ul></div></div>"}}
]', 'services', false);

-- ============================================================
-- 3. MEDICAL / CLINIC
-- ============================================================

-- Clinic Home
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_med_home', NULL, 'clinic', 'Clínica / Centro Médico', 'Diseño limpio y profesional para salud.', NULL,
'[
  {"type": "hero", "data": {"title": "Cuidamos tu Salud", "subtitle": "Compromiso médico y tecnología de avanzada.", "style": "gradient"}},
  {"type": "features", "data": {"items": [
    {"icon": "Heart", "title": "Cardiología", "desc": "Expertos en cuidado cardiovascular."},
    {"icon": "Stethoscope", "title": "Clínica Médica", "desc": "Atención integral del adulto."},
    {"icon": "Calendar", "title": "Turnos Online", "desc": "Reserva fácil y rápida."}
  ]}},
  {"type": "cta", "data": {"title": "¿Necesitas un turno?", "button": "Sacar Turno", "href": "/turnos"}}
]', 'landing', false);

-- ============================================================
-- 4. GENERAL / CORPORATE
-- ============================================================

-- Contact Page
INSERT INTO templates (id, organization_id, vertical, name, description, thumbnail_url, content, category, is_premium)
VALUES ('tpl_gen_contact', NULL, 'general', 'Página de Contacto', 'Template estándar con info de contacto.', NULL,
'[
  {"type": "hero", "data": {"title": "Contactanos", "style": "gradient"}},
  {"type": "raw", "data": {"html": "<div class=\"p-10 text-center\"><p>Montevideo 459 - CABA</p><p>info@ziro.app</p></div>"}}
]', 'contact', false);
