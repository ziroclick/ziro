-- ZIRO Production Seed Data
-- Includes TechNexus (Demo) and ADECRA (Live)

-- ==========================================
-- 1. ORGANIZATIONS
-- ==========================================
INSERT OR REPLACE INTO organizations (id, name, slug, plan, created_at, updated_at) VALUES 
('org_tech', 'TechNexus Solutions', 'technexus', 'business', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('org-adecra', 'ADECRA + CEDIM', 'adecra', 'business', '2026-01-09T18:00:00.000Z', '2026-01-09T18:00:00.000Z');

-- ==========================================
-- 2. SITES
-- ==========================================
INSERT OR REPLACE INTO sites (id, organization_id, domain, created_at, updated_at) VALUES 
('site_tech', 'org_tech', 'tech.ziro.local', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('site_adecra', 'org-adecra', 'adecra.org.ar', '2026-01-09T18:00:00.000Z', '2026-01-09T18:00:00.000Z');

-- ==========================================
-- 3. USERS
-- ==========================================
-- Password is 'admin123' for both
INSERT OR REPLACE INTO users (id, email, password_hash, name, role, created_at, updated_at) VALUES 
('usr_cto', 'cto@technexus.local', '77d3dad61870495203e291a501fa1e84:b553551c31f6fd5c0eb890dd647873f369c55c6c77abe9f5485a19c10fffc689', 'Alex Chen', 'admin', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('user-adecra-admin', 'admin@adecra.org.ar', '77d3dad61870495203e291a501fa1e84:b553551c31f6fd5c0eb890dd647873f369c55c6c77abe9f5485a19c10fffc689', 'Admin ADECRA', 'admin', '2026-01-09T18:00:00.000Z', '2026-01-09T18:00:00.000Z');

-- ==========================================
-- 4. MEMBERSHIPS
-- ==========================================
INSERT OR REPLACE INTO organization_members (id, organization_id, user_id, role) VALUES 
('mem_cto', 'org_tech', 'usr_cto', 'owner'),
('mem_adecra_admin', 'org-adecra', 'user-adecra-admin', 'owner');

-- ==========================================
-- 5. OPTIONS (SETTINGS)
-- ==========================================
INSERT OR REPLACE INTO options (organization_id, key, value) VALUES 
('org_tech', 'site_settings', '{"siteName":"TechNexus Solutions","tagline":"Innovating for the Future","siteUrl":"http://tech.ziro.local","language":"en","primaryColor":"#0f172a","secondaryColor":"#3b82f6"}'),
('org-adecra', 'site_settings', '{"siteName":"ADECRA + CEDIM","siteUrl":"https://adecra.org.ar","language":"es","primaryColor":"#06b6d4","secondaryColor":"#0e7490","logo":"/images/logo.png","header":{"topBar":{"contacts":[{"icon":"phone","text":"(011) 2253-1655"},{"icon":"phone","text":"(011) 4379-4508"},{"icon":"mail","text":"info@adecra.org.ar","href":"mailto:info@adecra.org.ar"},{"icon":"map-pin","text":"Montevideo 459 Piso 10° - CABA"}],"actions":[{"label":"Podcast Bitácora Salud","href":"#","icon":"podcast","variant":"outline"},{"label":"Beneficios para asociados","href":"#","icon":"gift","variant":"outline"},{"label":"Acceso Socios","href":"#","icon":"user","variant":"primary"}]}},"social_links":[{"platform":"facebook","url":"https://facebook.com/adecra"},{"platform":"linkedin","url":"https://linkedin.com/company/adecra"}]}');

-- ==========================================
-- 6. MENUS (ADECRA)
-- ==========================================

-- 6.1 Main Navigation (Header)
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
  'menu-adecra-header',
  'org-adecra',
  'Main Menu',
  'main-menu',
  'header',
  '[
    {
      "label": "Institucional",
      "href": "#",
      "children": [
        { "label": "Adecra+Cedim", "href": "/institucional" },
        { "label": "Comisión Directiva", "href": "/institucional/staff#comision-adecra" },
        { "label": "Staff", "href": "/institucional/staff" },
        { "label": "Asociados", "href": "/asociados" },
        { "label": "Asociá a tu institución", "href": "/asocia-tu-institucion" },
        {
          "label": "Servicios", "href": "/gestiones", "children": [
            { "label": "Sector salud general", "href": "/gestiones" },
            { "label": "Exclusivos para asociados", "href": "/servicios-para-asociados" }
          ]
        },
        { "label": "Gestiones", "href": "/gestiones" },
        { "label": "Prensa", "href": "/prensa" },
        { "label": "RSE", "href": "/rse" }
      ]
    },
    {
      "label": "Convenio Colectivo<br>de Trabajo",
      "href": "#",
      "children": [
        { "label": "108/75 FATSA", "href": "/biblioteca?tag=convenio-108-75" },
        { "label": "122/75 FATSA", "href": "/biblioteca?tag=convenio-122-75" },
        { "label": "619/11 AMAP", "href": "/biblioteca?tag=convenio-619-11" },
        { "label": "809/25 AMRA", "href": "/biblioteca?tag=convenio-809-25" }
      ]
    },
    {
      "label": "Investigaciones<br>económicas",
      "href": "#",
      "children": [
        {
          "label": "Índice de costos", "href": "/biblioteca?categoria=indices", "children": [
            { "label": "Índice de costos para la atención médica", "href": "/biblioteca?tag=indice-atencion-medica" },
            { "label": "Índice de costos individual", "href": "/biblioteca?tag=indice-individual" },
            { "label": "Índice de Costos Covid-19", "href": "/biblioteca?tag=indice-covid" },
            { "label": "Informes Medicamentos UTI", "href": "/biblioteca?tag=medicamentos-uti" }
          ]
        },
        { "label": "Estudios Económicos Anuales", "href": "/biblioteca?tag=estudios-anuales" },
        { "label": "Encuesta de satisfacción al paciente", "href": "/biblioteca?tag=encuesta-satisfaccion" },
        { "label": "Encuesta de Compensaciones y Beneficios", "href": "/biblioteca?tag=encuesta-compensaciones" },
        { "label": "Panorama Económico mensual", "href": "/biblioteca?tag=panorama-economico" },
        { "label": "Encuesta de Prestaciones", "href": "/biblioteca?tag=encuesta-prestaciones" },
        { "label": "Informes de Coyuntura", "href": "/biblioteca?tag=informes-coyuntura" }
      ]
    },
    {
      "label": "Comisiones de trabajo",
      "href": "#",
      "children": [
        { "label": "Administración y Gestión", "href": "https://comunicacion.adecra.org.ar/comision-de-administracion-y-gestion/", "external": true },
        { "label": "Asuntos legales", "href": "/comisiones/asuntos-legales" },
        { "label": "Calidad y Seguridad", "href": "/comisiones/calidad-y-seguridad" },
        { "label": "Clínicas de Rehabilitación", "href": "/comisiones/clinicas-de-rehabilitacion" },
        { "label": "Comunicación", "href": "/comisiones/comunicacion" },
        { "label": "Directores Médicos", "href": "/comisiones/directores-medicos" },
        { "label": "Enfermeros de Gestión", "href": "/comisiones/enfermeros-de-gestion" },
        { "label": "Medicina Nuclear", "href": "/comisiones/medicina-nuclear" },
        { "label": "Prestadores PAMI", "href": "/comisiones/prestadores-pami" },
        { "label": "Recursos Humanos", "href": "/comisiones/recursos-humanos" },
        { "label": "Salud Mental", "href": "/comisiones/salud-mental" }
      ]
    },
    {
      "label": "Capacitaciones y congresos",
      "href": "#",
      "children": [
        {
          "label": "Capacitaciones", "href": "/capacitaciones", "children": [
            { "label": "Diplomatura en Dirección en Salud", "href": "/capacitaciones#diplomatura-direccion" },
            { "label": "Gestión de Jefaturas en Enfermería", "href": "/capacitaciones#gestion-enfermeria" },
            { "label": "Diplomatura Gestión Digital", "href": "/capacitaciones#gestion-digital" },
            { "label": "Curso de Facturación", "href": "/capacitaciones#facturacion" },
            { "label": "Especialidad en Dirección Médica", "href": "/capacitaciones#direccion-medica" },
            { "label": "Gestión del Capital Humano", "href": "/capacitaciones#capital-humano" }
          ]
        },
        {
          "label": "Congresos", "href": "/biblioteca?categoria=congresos", "children": [
            { "label": "Congreso de Salud VII 2025", "href": "/biblioteca?tag=congreso-2025" },
            { "label": "Congreso de Salud VI 2024", "href": "/biblioteca?tag=congreso-2024" },
            { "label": "Congreso de Salud V 2023", "href": "/biblioteca?tag=congreso-2023" },
            { "label": "Congresos Anteriores", "href": "/biblioteca?tag=congresos-anteriores" }
          ]
        },
        { "label": "Jornadas de Enfermería", "href": "/biblioteca?tag=jornadas-enfermeria" },
        { "label": "Eventos Pasados", "href": "/biblioteca?tag=eventos-pasados" }
      ]
    },
    {
      "label": "Alianzas estratégicas",
      "href": "/alianzas",
      "layout": "grid",
      "children": [
        { "label": "IECS", "href": "/alianzas/iecs", "image": "/images/sponsors/iecs-1.jpg" },
        { "label": "LILAS", "href": "/alianzas/lilas", "image": "/images/sponsors/lilas-1.jpg" },
        { "label": "MedOX", "href": "/alianzas/medox", "image": "/images/sponsors/medox-1.jpg" },
        { "label": "SAR", "href": "/alianzas/sar", "image": "/images/sponsors/sar-1.jpg" },
        { "label": "SADAM", "href": "/alianzas/aagos", "image": "/images/sponsors/sadam.jpg" },
        { "label": "CATM", "href": "/alianzas/catm", "image": "/images/sponsors/CATM.jpg" },
        { "label": "UAS", "href": "/alianzas/uas", "image": "/images/sponsors/cropped-logo-UAS-1.jpg" },
        { "label": "EPiHC", "href": "/alianzas/epihc", "image": "/images/sponsors/epihc-logo.jpg" },
        { "label": "ITAES", "href": "/alianzas/itaes", "image": "/images/sponsors/itaes-1.jpg" },
        { "label": "SMIBA", "href": "/alianzas/smiba", "image": "/images/sponsors/smiba-1.jpg" },
        { "label": "UADE", "href": "/alianzas/uade", "image": "/images/sponsors/uade-1.jpg" },
        { "label": "UCA", "href": "/alianzas/uca", "image": "/images/sponsors/uca-1.jpg" }
      ]
    },
    {
      "label": "Normativas y documentos",
      "href": "#",
      "children": [
        { "label": "Material Radiactivo - CABA y GBA", "href": "/biblioteca?tag=material-radiactivo-caba" },
        { "label": "Material Radiactivo - Interior", "href": "/biblioteca?tag=material-radiactivo-interior" }
      ]
    },
    {
      "label": "Editorial",
      "href": "#",
      "children": [
        { "label": "Libros", "href": "/biblioteca?categoria=libros" },
        { "label": "Ediciones Especiales", "href": "/biblioteca?categoria=ediciones-especiales" },
        { "label": "Revista Adecra+Cedim", "href": "/biblioteca?tag=revista-adecra" },
        { "label": "Revista VEA para Enfermería", "href": "/biblioteca?tag=revista-vea" },
        { "label": "Anuario", "href": "/gestiones" },
        { "label": "Manuales", "href": "/biblioteca?categoria=manuales" },
        { "label": "Cuadernillos", "href": "/biblioteca?categoria=cuadernillos" }
      ]
    }
  ]',
  '2026-01-09T18:00:00.000Z',
  '2026-01-09T18:00:00.000Z'
);

-- 6.2 Footer Main
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
  'menu-adecra-footer-main',
  'org-adecra',
  'Footer Main',
  'footer-main',
  'footer_main',
  '[
    { "label": "Inicio", "href": "/" },
    { "label": "Adecra+Cedim", "href": "/institucional" },
    { "label": "Staff", "href": "/institucional/staff" },
    { "label": "Asociados", "href": "/asociados" },
    { "label": "Capacitaciones", "href": "/capacitaciones" },
    { "label": "Manual del asociado", "href": "#" },
    { "label": "Ingresar", "href": "#" },
    { "label": "Contacto", "href": "/contacto" }
  ]',
  '2026-01-09T18:00:00.000Z',
  '2026-01-09T18:00:00.000Z'
);

-- ==========================================
-- 7. POSTS (Demo Content)
-- ==========================================
INSERT OR REPLACE INTO posts (id, organization_id, type, slug, title, excerpt, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES 
('post_t1', 'org_tech', 'post', 'edge-computing-2025', 'The Future of Edge Computing in 2025', 'Why moving logic closer to the user is the next big shift in architecture.', '[{"type":"paragraph","content":[{"type":"text","text":"Edge computing is transforming how we build apps..."}]}]', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('post_t2', 'org_tech', 'post', 'serverless-migration', 'Migrating to Serverless: A Case Study', 'How we reduced costs by 40% using Cloudflare Workers.', '[{"type":"paragraph","content":[{"type":"text","text":"Serverless allows us to scale to zero..."}]}]', 'https://images.unsplash.com/photo-1558494949-efdeb6bf8d71?w=1200', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('post_t3', 'org_tech', 'post', 'rust-vs-go', 'Rust vs Go: Performance Benchmark', 'An in-depth analysis of backend performance for high-throughput systems.', '[{"type":"paragraph","content":[{"type":"text","text":"We benchmarked Rust and Go on typical microservices tasks..."}]}]', 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=1200', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z');

INSERT OR REPLACE INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at) VALUES 
('page_s1', 'org_tech', 'page', 'cloud-architecture', 'Cloud Architecture', '[{"type":"paragraph","content":[{"type":"text","text":"We design scalable, resilient cloud infrastructures."}]}]', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('page_s2', 'org_tech', 'page', 'cybersecurity', 'Cybersecurity Audits', '[{"type":"paragraph","content":[{"type":"text","text":"Protect your assets with our comprehensive security vetting."}]}]', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('page_s3', 'org_tech', 'page', 'ai-integration', 'AI Integration', '[{"type":"paragraph","content":[{"type":"text","text":"Leverage LLMs to automate your business processes."}]}]', 'published', 'usr_cto', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z', '2025-12-21T20:24:19.484Z'),
('page-adecra-home', 'org-adecra', 'page', 'home', 'Inicio', '[{"type": "ziro:html", "props": {"content": "<!-- Hero Banner Section --> <section class=\"relative\"> <div class=\"w-full\"> <!-- Banner Container --> <div id=\"cfw-banner\" class=\"w-full relative overflow-hidden bg-gray-100\"> <div class=\"cfw-carousel w-full h-full\"> <!-- Slide 1: Congreso 2025 --> <div class=\"cfw-slide active relative block\"> <a href=\"https://www.google.com\" target=\"_blank\" rel=\"sponsored noopener noreferrer\" class=\"block h-full\"> <img src=\"images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990\" alt=\"Congreso ADECRA 2025\" class=\"w-full h-auto object-cover\"> </a> </div> </div> </div> </div> </section>"}}, {"type": "ziro:html", "props": {"content": "<!-- VII Congreso Strip with Countdown --> <section class=\"py-6\" style=\"background-color: var(--primary-cyan);\"> <div class=\"container mx-auto px-4\"> <div class=\"flex flex-col md:flex-row items-center justify-between text-white\"> <div class=\"flex items-center space-x-4 mb-4 md:mb-0\"> <div> <h2 class=\"text-2xl font-bold\">VII Congreso de Salud Adecra+Cedim</h2> </div> </div> <div class=\"flex space-x-4 md:space-x-8 text-center\"> <div> <div class=\"text-3xl md:text-4xl font-bold\">89</div> <div class=\"text-xs md:text-sm opacity-90\">DÍAS</div> </div> <div> <div class=\"text-3xl md:text-4xl font-bold\">20</div> <div class=\"text-xs md:text-sm opacity-90\">HORAS</div> </div> <div> <div class=\"text-3xl md:text-4xl font-bold\">16</div> <div class=\"text-xs md:text-sm opacity-90\">MINUTOS</div> </div> <div> <div class=\"text-3xl md:text-4xl font-bold\">35</div> <div class=\"text-xs md:text-sm opacity-90\">SEGUNDOS</div> </div> </div> </div> </div> </section>"}}, {"type": "ziro:html", "props": {"content": "<!-- Una Cámara pionera --> <section class=\"bg-white\"> <div class=\"container-fluid mx-auto\"> <div class=\"grid grid-cols-1 xl:grid-cols-6 gap-0 relative\"> <!-- Imagen izquierda using background image style --> <div class=\"xl:col-span-2 min-h-[500px]\" style=\"background-image: url(\"images/21202.jpg\"); background-size: cover; background-position: center;\"> </div> <!-- Contenido derecho --> <div class=\"xl:col-span-4\"> <div class=\"grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10\"> <div class=\"md:pr-[50px]\"> <h2 class=\"text-3xl lg:text-4xl font-bold text-gray-800 mb-6\">Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.</h2> <p class=\"text-base lg:text-lg text-gray-600 mb-8 leading-relaxed\"> Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes. Se trata de un grupo de clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la ética, la solidaridad, el profesionalismo y el desarrollo tecnológico son características fundamentales y valores comunes. </p> </div> <div> <!-- Estadísticas Pills flotantes --> <div class=\"space-y-4 mb-8\"> <div class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg\" style=\"background-color: var(--primary-cyan);\"> <span class=\"text-3xl font-bold\">+420</span> <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Instituciones de salud asociadas</span> </div> <div class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg\" style=\"background-color: var(--primary-cyan);\"> <span class=\"text-3xl font-bold\">+178.000</span> <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Trabajadores impactados por nuestra gestión</span> </div> <div class=\"flex flex-col justify-center md:flex-row w-full md:w-[80%] justify-around  items-center text-white p-6 rounded-full shadow-lg\" style=\"background-color: var(--primary-cyan);\"> <span class=\"text-3xl font-bold\">+50.000</span> <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Cantidad de camas en todas las provincias</span> </div> </div> <!-- Botones --> <div class=\"flex flex-col sm:flex-row gap-4\"> <a href=\"/gestiones\" class=\"px-6 py-3 rounded-full font-semibold text-white text-center transition-colors shadow-md hover:shadow-lg\" style=\"background-color: var(--secondary-cyan);\"> Qué Hacemos </a> <a href=\"/asociados\" class=\"px-6 py-3 rounded-full font-semibold text-center transition-colors border-2\" style=\"border-color: var(--secondary-cyan); color: var(--secondary-cyan);\"> Beneficios Para Asociados </a> </div> </div> </div> </div> </div> </div> </section>"}}, {"type": "ziro:html", "props": {"content": "<!-- Nuestros servicios --> <section class=\"pt-20 bg-gray-50\"> <div class=\"container mx-auto px-4\"> <div class=\"flex flex-col md:flex-row text-nowrap items-start md:items-center mb-16\"> <div> <h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Nuestros servicios</h2> </div> <div class=\"border-b-2 md:ml-4 md:w-full text-right\" style=\"border-color: var(--primary-cyan);\"> <a href=\"#\" class=\"font-semibold hover:text-blue-600 transition-colors\" style=\"color: var(--primary-cyan);\">Ver todos</a> </div> </div> <!-- Grid de servicios --> <div class=\"grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6 mb-16\"> <!-- Fila 1 --> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/networking.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Espacio de Networking</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/benefit.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Beneficios para asociados</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/business-and-finance.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Investigaciones económicas</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/news.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Prensa</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/mortarboard.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Capacitaciones</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/lecture.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Congresos y Jornadas</h3> </div> <!-- Fila 2 --> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/clipboard.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Encuesta de compensaciones</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/partnership.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Alianzas estratégicas</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/rules.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Normativas actualizadas</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/auction.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Asesoría legal y tributaria</h3> </div> <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\"> <div class=\"text-center mb-4\"> <img src=\"images/icons/nuclear-sign.png\" alt=\"\" class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\"> </div> <h3 class=\"text-sm font-semibold text-gray-800\">Nomenclador Mat. Radioactivo</h3> </div> <!-- Espacio vacío para mantener la grilla --> <div class=\"hidden lg:block\"></div> </div> </div> </section>"}}, {"type": "ziro:html", "props": {"content": "<section> <div class=\"container mx-auto px-4\"> <!-- CTA Asociarse --> <div class=\"rounded-3xl p-8 md:p-12 text-white shadow-2xl\" style=\"background-color: var(--primary-cyan);\"> <div class=\"flex flex-col md:flex-row items-center justify-between\"> <div class=\"flex flex-col md:flex-row items-center mb-6 md:mb-0\"> <div class=\"bg-white bg-opacity-20 rounded-full p-4 md:mr-6\"> <img src=\"images/icons/leadership.png\" alt=\"\" class=\"w-[80px] m-auto\"> </div> <h3 class=\"text-3xl md:text-3xl font-bold mt-4 md:mt-0 mb-2 text-center md:text-left\"> ¡Asociá a tu institución!</h3> </div> <div class=\"text-center md:text-left\"> <p class=\"text-xl mb-10\">Completá este formulario para recibir toda la información. </p> <a href=\"#\" class=\"bg-white px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg\" style=\"color: var(--primary-cyan);\"> Asociarme </a> </div> </div> </div> </div> </section>"}}, {"type": "ziro:html", "props": {"content": "<!-- Alianzas Estratégicas --> <section class=\"py-16 bg-white border-t border-gray-200\"> <div class=\"container mx-auto px-4\"> <div class=\"flex text-nowrap items-center mb-16\"> <div> <h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Alianzas estratégicas</h2> </div> <div class=\"border-b-2 ml-4 w-full text-right\" style=\"border-color: var(--primary-cyan);\"> </div> </div> <!-- Static Grid for Sponsors instead of complex js carousel for now --> <div class=\"grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8\"> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/alianza-estrategica.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/iecs-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/lilas-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/medox-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/sar-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/sadam.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/aagos.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/CATM.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/cropped-logo-UAS-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/epihc-logo.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/idea.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/smiba-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div> </div> </div> </section>"}}]', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');
    "props": {
      "content": "<!-- Hero Banner Section --> <section class=''relative''> <div class=''w-full''> <!-- Banner Container --> <div id=''cfw-banner'' class=''w-full relative overflow-hidden bg-gray-100''> <div class=''cfw-carousel w-full h-full''> <!-- Slide 1: Congreso 2025 --> <div class=''cfw-slide active relative block''> <a href=''https://www.google.com'' target=''_blank'' rel=''sponsored noopener noreferrer'' class=''block h-full''> <img src=''images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990'' alt=''Congreso ADECRA 2025'' class=''w-full h-auto object-cover''> </a> </div> </div> </div> </div> </section>"
    }
  },
  {
    "type": "ziro:html",
    "props": {
      "content": "<!-- VII Congreso Strip with Countdown --> <section class=''py-6'' style=''background-color: var(--primary-cyan);''> <div class=''container mx-auto px-4''> <div class=''flex flex-col md:flex-row items-center justify-between text-white''> <div class=''flex items-center space-x-4 mb-4 md:mb-0''> <div> <h2 class=''text-2xl font-bold''>VII Congreso de Salud Adecra+Cedim</h2> </div> </div> <div class=''flex space-x-4 md:space-x-8 text-center''> <div> <div class=''text-3xl md:text-4xl font-bold''>89</div> <div class=''text-xs md:text-sm opacity-90''>DÍAS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>20</div> <div class=''text-xs md:text-sm opacity-90''>HORAS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>16</div> <div class=''text-xs md:text-sm opacity-90''>MINUTOS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>35</div> <div class=''text-xs md:text-sm opacity-90''>SEGUNDOS</div> </div> </div> </div> </div> </section>"
    }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Una Cámara pionera --> <section class=''bg-white''> <div class=''container-fluid mx-auto''> <div class=''grid grid-cols-1 xl:grid-cols-6 gap-0 relative''> <!-- Imagen izquierda using background image style --> <div class=''xl:col-span-2 min-h-[500px]'' style=''background-image: url(\"images/21202.jpg\"); background-size: cover; background-position: center;''> </div> <!-- Contenido derecho --> <div class=''xl:col-span-4''> <div class=''grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10''> <div class=''md:pr-[50px]''> <h2 class=''text-3xl lg:text-4xl font-bold text-gray-800 mb-6''>Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.</h2> <p class=''text-base lg:text-lg text-gray-600 mb-8 leading-relaxed''> Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes. Se trata de un grupo de clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la ética, la solidaridad, el profesionalismo y el desarrollo tecnológico son características fundamentales y valores comunes. </p> </div> <div> <!-- Estadísticas Pills flotantes --> <div class=''space-y-4 mb-8''> <div class=''flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+420</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Instituciones de salud asociadas</span> </div> <div class=''flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+178.000</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Trabajadores impactados por nuestra gestión</span> </div> <div class=''flex flex-col justify-center md:flex-row w-full md:w-[80%] justify-around  items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+50.000</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Cantidad de camas en todas las provincias</span> </div> </div> <!-- Botones --> <div class=''flex flex-col sm:flex-row gap-4''> <a href=''/gestiones'' class=''px-6 py-3 rounded-full font-semibold text-white text-center transition-colors shadow-md hover:shadow-lg'' style=''background-color: var(--secondary-cyan);''> Qué Hacemos </a> <a href=''/asociados'' class=''px-6 py-3 rounded-full font-semibold text-center transition-colors border-2'' style=''border-color: var(--secondary-cyan); color: var(--secondary-cyan);''> Beneficios Para Asociados </a> </div> </div> </div> </div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Nuestros servicios --> <section class=''pt-20 bg-gray-50''> <div class=''container mx-auto px-4''> <div class=''flex flex-col md:flex-row text-nowrap items-start md:items-center mb-16''> <div> <h2 class=''text-2xl md:text-4xl font-bold text-gray-800''>Nuestros servicios</h2> </div> <div class=''border-b-2 md:ml-4 md:w-full text-right'' style=''border-color: var(--primary-cyan);''> <a href=''#'' class=''font-semibold hover:text-blue-600 transition-colors'' style=''color: var(--primary-cyan);''>Ver todos</a> </div> </div> <!-- Grid de servicios --> <div class=''grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6 mb-16''> <!-- Fila 1 --> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/networking.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Espacio de Networking</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/benefit.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Beneficios para asociados</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/business-and-finance.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Investigaciones económicas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/news.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Prensa</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/mortarboard.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Capacitaciones</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/lecture.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Congresos y Jornadas</h3> </div> <!-- Fila 2 --> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/clipboard.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Encuesta de compensaciones</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/partnership.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Alianzas estratégicas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/rules.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Normativas actualizadas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/auction.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Asesoría legal y tributaria</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/nuclear-sign.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Nomenclador Mat. Radioactivo</h3> </div> <!-- Espacio vacío para mantener la grilla --> <div class=''hidden lg:block''></div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<section> <div class=''container mx-auto px-4''> <!-- CTA Asociarse --> <div class=''rounded-3xl p-8 md:p-12 text-white shadow-2xl'' style=''background-color: var(--primary-cyan);''> <div class=''flex flex-col md:flex-row items-center justify-between''> <div class=''flex flex-col md:flex-row items-center mb-6 md:mb-0''> <div class=''bg-white bg-opacity-20 rounded-full p-4 md:mr-6''> <img src=''images/icons/leadership.png'' alt='''' class=''w-[80px] m-auto''> </div> <h3 class=''text-3xl md:text-3xl font-bold mt-4 md:mt-0 mb-2 text-center md:text-left''> ¡Asociá a tu institución!</h3> </div> <div class=''text-center md:text-left''> <p class=''text-xl mb-10''>Completá este formulario para recibir toda la información. </p> <a href=''#'' class=''bg-white px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg'' style=''color: var(--primary-cyan);''> Asociarme </a> </div> </div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Alianzas Estratégicas --> <section class=''py-16 bg-white border-t border-gray-200''> <div class=''container mx-auto px-4''> <div class=''flex text-nowrap items-center mb-16''> <div> <h2 class=''text-2xl md:text-4xl font-bold text-gray-800''>Alianzas estratégicas</h2> </div> <div class=''border-b-2 ml-4 w-full text-right'' style=''border-color: var(--primary-cyan);''> </div> </div> <!-- Static Grid for Sponsors instead of complex js carousel for now --> <div class=''grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8''> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/alianza-estrategica.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/iecs-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/lilas-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/medox-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/sar-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/sadam.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/aagos.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/CATM.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/cropped-logo-UAS-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/epihc-logo.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/idea.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/smiba-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> </div> </div> </section>"
      }
  }
]', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');
    "props": {
      "content": "<!-- Hero Banner Section --> <section class=''relative''> <div class=''w-full''> <!-- Banner Container --> <div id=''cfw-banner'' class=''w-full relative overflow-hidden bg-gray-100''> <div class=''cfw-carousel w-full h-full''> <!-- Slide 1: Congreso 2025 --> <div class=''cfw-slide active relative block''> <a href=''https://www.google.com'' target=''_blank'' rel=''sponsored noopener noreferrer'' class=''block h-full''> <img src=''images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990'' alt=''Congreso ADECRA 2025'' class=''w-full h-auto object-cover''> </a> </div> </div> </div> </div> </section>"
    }
  },
  {
    "type": "ziro:html",
    "props": {
      "content": "<!-- VII Congreso Strip with Countdown --> <section class=''py-6'' style=''background-color: var(--primary-cyan);''> <div class=''container mx-auto px-4''> <div class=''flex flex-col md:flex-row items-center justify-between text-white''> <div class=''flex items-center space-x-4 mb-4 md:mb-0''> <div> <h2 class=''text-2xl font-bold''>VII Congreso de Salud Adecra+Cedim</h2> </div> </div> <div class=''flex space-x-4 md:space-x-8 text-center''> <div> <div class=''text-3xl md:text-4xl font-bold''>89</div> <div class=''text-xs md:text-sm opacity-90''>DÍAS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>20</div> <div class=''text-xs md:text-sm opacity-90''>HORAS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>16</div> <div class=''text-xs md:text-sm opacity-90''>MINUTOS</div> </div> <div> <div class=''text-3xl md:text-4xl font-bold''>35</div> <div class=''text-xs md:text-sm opacity-90''>SEGUNDOS</div> </div> </div> </div> </div> </section>"
    }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Una Cámara pionera --> <section class=''bg-white''> <div class=''container-fluid mx-auto''> <div class=''grid grid-cols-1 xl:grid-cols-6 gap-0 relative''> <!-- Imagen izquierda using background image style --> <div class=''xl:col-span-2 min-h-[500px]'' style=''background-image: url(\"images/21202.jpg\"); background-size: cover; background-position: center;''> </div> <!-- Contenido derecho --> <div class=''xl:col-span-4''> <div class=''grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10''> <div class=''md:pr-[50px]''> <h2 class=''text-3xl lg:text-4xl font-bold text-gray-800 mb-6''>Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.</h2> <p class=''text-base lg:text-lg text-gray-600 mb-8 leading-relaxed''> Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes. Se trata de un grupo de clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la ética, la solidaridad, el profesionalismo y el desarrollo tecnológico son características fundamentales y valores comunes. </p> </div> <div> <!-- Estadísticas Pills flotantes --> <div class=''space-y-4 mb-8''> <div class=''flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+420</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Instituciones de salud asociadas</span> </div> <div class=''flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+178.000</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Trabajadores impactados por nuestra gestión</span> </div> <div class=''flex flex-col justify-center md:flex-row w-full md:w-[80%] justify-around  items-center text-white p-6 rounded-full shadow-lg'' style=''background-color: var(--primary-cyan);''> <span class=''text-3xl font-bold''>+50.000</span> <span class=''text-sm text-center md:text-left ml-2 md:w-[50%]''>Cantidad de camas en todas las provincias</span> </div> </div> <!-- Botones --> <div class=''flex flex-col sm:flex-row gap-4''> <a href=''/gestiones'' class=''px-6 py-3 rounded-full font-semibold text-white text-center transition-colors shadow-md hover:shadow-lg'' style=''background-color: var(--secondary-cyan);''> Qué Hacemos </a> <a href=''/asociados'' class=''px-6 py-3 rounded-full font-semibold text-center transition-colors border-2'' style=''border-color: var(--secondary-cyan); color: var(--secondary-cyan);''> Beneficios Para Asociados </a> </div> </div> </div> </div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Nuestros servicios --> <section class=''pt-20 bg-gray-50''> <div class=''container mx-auto px-4''> <div class=''flex flex-col md:flex-row text-nowrap items-start md:items-center mb-16''> <div> <h2 class=''text-2xl md:text-4xl font-bold text-gray-800''>Nuestros servicios</h2> </div> <div class=''border-b-2 md:ml-4 md:w-full text-right'' style=''border-color: var(--primary-cyan);''> <a href=''#'' class=''font-semibold hover:text-blue-600 transition-colors'' style=''color: var(--primary-cyan);''>Ver todos</a> </div> </div> <!-- Grid de servicios --> <div class=''grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6 mb-16''> <!-- Fila 1 --> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/networking.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Espacio de Networking</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/benefit.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Beneficios para asociados</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/business-and-finance.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Investigaciones económicas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/news.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Prensa</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/mortarboard.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Capacitaciones</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/lecture.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Congresos y Jornadas</h3> </div> <!-- Fila 2 --> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/clipboard.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Encuesta de compensaciones</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/partnership.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Alianzas estratégicas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/rules.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Normativas actualizadas</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/auction.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Asesoría legal y tributaria</h3> </div> <div class=''bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center''> <div class=''text-center mb-4''> <img src=''images/icons/nuclear-sign.png'' alt='''' class=''w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4''> </div> <h3 class=''text-sm font-semibold text-gray-800''>Nomenclador Mat. Radioactivo</h3> </div> <!-- Espacio vacío para mantener la grilla --> <div class=''hidden lg:block''></div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<section> <div class=''container mx-auto px-4''> <!-- CTA Asociarse --> <div class=''rounded-3xl p-8 md:p-12 text-white shadow-2xl'' style=''background-color: var(--primary-cyan);''> <div class=''flex flex-col md:flex-row items-center justify-between''> <div class=''flex flex-col md:flex-row items-center mb-6 md:mb-0''> <div class=''bg-white bg-opacity-20 rounded-full p-4 md:mr-6''> <img src=''images/icons/leadership.png'' alt='''' class=''w-[80px] m-auto''> </div> <h3 class=''text-3xl md:text-3xl font-bold mt-4 md:mt-0 mb-2 text-center md:text-left''> ¡Asociá a tu institución!</h3> </div> <div class=''text-center md:text-left''> <p class=''text-xl mb-10''>Completá este formulario para recibir toda la información. </p> <a href=''#'' class=''bg-white px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg'' style=''color: var(--primary-cyan);''> Asociarme </a> </div> </div> </div> </div> </section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Alianzas Estratégicas --> <section class=''py-16 bg-white border-t border-gray-200''> <div class=''container mx-auto px-4''> <div class=''flex text-nowrap items-center mb-16''> <div> <h2 class=''text-2xl md:text-4xl font-bold text-gray-800''>Alianzas estratégicas</h2> </div> <div class=''border-b-2 ml-4 w-full text-right'' style=''border-color: var(--primary-cyan);''> </div> </div> <!-- Static Grid for Sponsors instead of complex js carousel for now --> <div class=''grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8''> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/alianza-estrategica.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/iecs-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/lilas-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/medox-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/sar-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/sadam.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/aagos.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/CATM.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/cropped-logo-UAS-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/epihc-logo.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/idea.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> <div class=''flex h-32 items-center justify-center''><img src=''images/sponsors/smiba-1.jpg'' class=''max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70''></div> </div> </div> </section>"
      }
  }
]', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');
    "props": {
      "content": "<!-- Hero Banner Section -->\n<section class=\"relative\">\n    <div class=\"w-full\">\n        <!-- Banner Container -->\n        <div id=\"cfw-banner\" class=\"w-full relative overflow-hidden bg-gray-100\">\n            <div class=\"cfw-carousel w-full h-full\">\n                <!-- Slide 1: Congreso 2025 -->\n                <div class=\"cfw-slide active relative block\">\n                    <a href=\"https://www.google.com\" target=\"_blank\" rel=\"sponsored noopener noreferrer\"\n                        class=\"block h-full\">\n                        <img src=\"images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990\"\n                            alt=\"Congreso ADECRA 2025\" class=\"w-full h-auto object-cover\"\n                            >\n                    </a>\n                </div>\n            </div>\n        </div>\n    </div>\n</section>"
    }
  },
  {
    "type": "ziro:html",
    "props": {
      "content": "<!-- VII Congreso Strip with Countdown -->\n<section class=\"py-6\" style=\"background-color: var(--primary-cyan);\">\n    <div class=\"container mx-auto px-4\">\n        <div class=\"flex flex-col md:flex-row items-center justify-between text-white\">\n            <div class=\"flex items-center space-x-4 mb-4 md:mb-0\">\n                <div>\n                    <h2 class=\"text-2xl font-bold\">VII Congreso de Salud Adecra+Cedim</h2>\n                </div>\n            </div>\n            <div class=\"flex space-x-4 md:space-x-8 text-center\">\n                <div>\n                    <div class=\"text-3xl md:text-4xl font-bold\">89</div>\n                    <div class=\"text-xs md:text-sm opacity-90\">DÍAS</div>\n                </div>\n                <div>\n                    <div class=\"text-3xl md:text-4xl font-bold\">20</div>\n                    <div class=\"text-xs md:text-sm opacity-90\">HORAS</div>\n                </div>\n                <div>\n                    <div class=\"text-3xl md:text-4xl font-bold\">16</div>\n                    <div class=\"text-xs md:text-sm opacity-90\">MINUTOS</div>\n                </div>\n                <div>\n                    <div class=\"text-3xl md:text-4xl font-bold\">35</div>\n                    <div class=\"text-xs md:text-sm opacity-90\">SEGUNDOS</div>\n                </div>\n            </div>\n        </div>\n    </div>\n</section>"
    }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Una Cámara pionera -->\n<section class=\"bg-white\">\n    <div class=\"container-fluid mx-auto\">\n        <div class=\"grid grid-cols-1 xl:grid-cols-6 gap-0 relative\">\n            <!-- Imagen izquierda using background image style -->\n            <div class=\"xl:col-span-2 min-h-[500px]\" style=\"background-image: url('images/21202.jpg'); background-size: cover; background-position: center;\">\n            </div>\n\n            <!-- Contenido derecho -->\n            <div class=\"xl:col-span-4\">\n                <div class=\"grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10\">\n                    <div class=\"md:pr-[50px]\">\n                        <h2 class=\"text-3xl lg:text-4xl font-bold text-gray-800 mb-6\">Una Cámara pionera que\n                            protege y\n                            jerarquiza a las instituciones médicas privadas de todo el país.</h2>\n\n                        <p class=\"text-base lg:text-lg text-gray-600 mb-8 leading-relaxed\">\n                            Agrupamos más de 420 entidades privadas de todo el país con un objetivo común:\n                            buscar la\n                            excelencia en la atención médica y el cuidado para sus pacientes. Se trata de un\n                            grupo de\n                            clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la\n                            ética, la\n                            solidaridad, el profesionalismo y el desarrollo tecnológico son características\n                            fundamentales y valores comunes.\n                        </p>\n                    </div>\n\n                    <div>\n                        <!-- Estadísticas Pills flotantes -->\n                        <div class=\"space-y-4 mb-8\">\n                            <div\n                                class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg\"\n                                style=\"background-color: var(--primary-cyan);\">\n                                <span class=\"text-3xl font-bold\">+420</span>\n                                <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Instituciones de\n                                    salud asociadas</span>\n                            </div>\n                            <div\n                                class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center text-white p-6 rounded-full shadow-lg\"\n                                style=\"background-color: var(--primary-cyan);\">\n                                <span class=\"text-3xl font-bold\">+178.000</span>\n                                <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Trabajadores\n                                    impactados por nuestra\n                                    gestión</span>\n                            </div>\n                            <div\n                                class=\"flex flex-col justify-center md:flex-row w-full md:w-[80%] justify-around  items-center text-white p-6 rounded-full shadow-lg\"\n                                style=\"background-color: var(--primary-cyan);\">\n                                <span class=\"text-3xl font-bold\">+50.000</span>\n                                <span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Cantidad de camas\n                                    en todas las\n                                    provincias</span>\n                            </div>\n                        </div>\n\n                        <!-- Botones -->\n                        <div class=\"flex flex-col sm:flex-row gap-4\">\n                            <a href=\"/gestiones\"\n                                class=\"px-6 py-3 rounded-full font-semibold text-white text-center transition-colors shadow-md hover:shadow-lg\"\n                                style=\"background-color: var(--secondary-cyan);\">\n                                Qué Hacemos\n                            </a>\n                            <a href=\"/asociados\"\n                                class=\"px-6 py-3 rounded-full font-semibold text-center transition-colors border-2\"\n                                style=\"border-color: var(--secondary-cyan); color: var(--secondary-cyan);\">\n                                Beneficios Para Asociados\n                            </a>\n                        </div>\n                    </div>\n                </div>\n            </div>\n        </div>\n    </div>\n</section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Nuestros servicios -->\n<section class=\"pt-20 bg-gray-50\">\n    <div class=\"container mx-auto px-4\">\n        <div class=\"flex flex-col md:flex-row text-nowrap items-start md:items-center mb-16\">\n            <div>\n                <h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Nuestros servicios</h2>\n            </div>\n            <div class=\"border-b-2 md:ml-4 md:w-full text-right\" style=\"border-color: var(--primary-cyan);\">\n                <a href=\"#\" class=\"font-semibold hover:text-blue-600 transition-colors\" style=\"color: var(--primary-cyan);\">Ver\n                    todos</a>\n            </div>\n        </div>\n\n        <!-- Grid de servicios -->\n        <div class=\"grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6 mb-16\">\n            <!-- Fila 1 -->\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/networking.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Espacio de Networking</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/benefit.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Beneficios para asociados</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/business-and-finance.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Investigaciones económicas</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/news.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Prensa</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/mortarboard.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Capacitaciones</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/lecture.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Congresos y Jornadas</h3>\n            </div>\n\n            <!-- Fila 2 -->\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/clipboard.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Encuesta de compensaciones</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/partnership.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Alianzas estratégicas</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/rules.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Normativas actualizadas</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/auction.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Asesoría legal y tributaria</h3>\n            </div>\n\n            <div class=\"bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow text-center\">\n                <div class=\"text-center mb-4\">\n                    <img src=\"images/icons/nuclear-sign.png\" alt=\"\"\n                        class=\"w-[100px] m-auto bg-cyan-100 rounded-[15px] p-4 mb-4\">\n                </div>\n                <h3 class=\"text-sm font-semibold text-gray-800\">Nomenclador Mat. Radioactivo</h3>\n            </div>\n\n            <!-- Espacio vacío para mantener la grilla -->\n            <div class=\"hidden lg:block\"></div>\n        </div>\n    </div>\n</section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<section>\n    <div class=\"container mx-auto px-4\">\n        <!-- CTA Asociarse -->\n        <div class=\"rounded-3xl p-8 md:p-12 text-white shadow-2xl\" style=\"background-color: var(--primary-cyan);\">\n            <div class=\"flex flex-col md:flex-row items-center justify-between\">\n                <div class=\"flex flex-col md:flex-row items-center mb-6 md:mb-0\">\n                    <div class=\"bg-white bg-opacity-20 rounded-full p-4 md:mr-6\">\n                        <img src=\"images/icons/leadership.png\" alt=\"\" class=\"w-[80px] m-auto\">\n                    </div>\n                    <h3 class=\"text-3xl md:text-3xl font-bold mt-4 md:mt-0 mb-2 text-center md:text-left\">\n                        ¡Asociá a tu institución!</h3>\n                </div>\n                <div class=\"text-center md:text-left\">\n                    <p class=\"text-xl mb-10\">Completá este formulario para recibir toda la información.\n                    </p>\n                    <a href=\"#\"\n                        class=\"bg-white px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg\"\n                        style=\"color: var(--primary-cyan);\">\n                        Asociarme\n                    </a>\n                </div>\n            </div>\n        </div>\n    </div>\n</section>"
      }
  },
  {
      "type": "ziro:html",
      "props": {
          "content": "<!-- Alianzas Estratégicas -->\n<section class=\"py-16 bg-white border-t border-gray-200\">\n    <div class=\"container mx-auto px-4\">\n        <div class=\"flex text-nowrap items-center mb-16\">\n            <div>\n                <h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Alianzas estratégicas</h2>\n            </div>\n            <div class=\"border-b-2 ml-4 w-full text-right\" style=\"border-color: var(--primary-cyan);\">\n            </div>\n        </div>\n\n        <!-- Static Grid for Sponsors instead of complex js carousel for now -->\n        <div class=\"grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8\">\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/alianza-estrategica.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/iecs-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/lilas-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/medox-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/sar-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/sadam.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/aagos.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/CATM.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/cropped-logo-UAS-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/epihc-logo.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/idea.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n             <div class=\"flex h-32 items-center justify-center\"><img src=\"images/sponsors/smiba-1.jpg\" class=\"max-h-full max-w-full object-contain hover:opacity-100 transition-opacity opacity-70\"></div>\n        </div>\n    </div>\n</section>"
      }
  }
]' , 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');

-- Generated Institucional Pages
INSERT OR REPLACE INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at) VALUES 
('page-adecra-institucional', 'org-adecra', 'page', 'institucional', 'Adecra+Cedim', '[{"type":"ziro:html","props":{"content":"<!-- Hero Section -->\n        <section class=\"relative py-24 text-white overflow-hidden\">\n            <div class=\"absolute inset-0 bg-cover bg-bottom\" style=\"background-image: url(&quot;images/2265.jpg&quot;)\">\n            </div>\n            <div class=\"absolute inset-0 bg-primary-cyan opacity-80\"></div>\n            <div class=\"relative container mx-auto px-4 text-center\">\n                <h1 class=\"text-4xl md:text-5xl font-bold mb-4\">\n                    Adecra+Cedim\n                </h1>\n                <nav class=\"text-white text-sm\">\n                    <span>Home</span> > <span>Institucional</span> >\n                    <span>Adecra+Cedim</span>\n                </nav>\n            </div>\n        </section>\n\n        <!-- Content Section -->\n        <section class=\"py-16\">\n            <div class=\"container mx-auto px-4\">\n                <div class=\"grid grid-cols-1 lg:grid-cols-2 gap-12 items-center\">\n                    <!-- Left Column - Image -->\n                    <div class=\"fade-in\">\n                        <img src=\"images/21202.jpg\" alt=\"Equipo médico\" class=\"w-full rounded-lg shadow-lg\">\n                    </div>\n\n                    <!-- Right Column - Content -->\n                    <div class=\"fade-in\">\n                        <h2 class=\"text-2xl font-bold text-gray-800 mb-6\">\n                            Asociación de Clínicas, Sanatorios y Hospitales Privados de la Rep Argentina (Adecra) +\n                            Cámara de Entidades de Diagnóstico y Tratamiento Ambulatorio (Cedim)\n                        </h2>\n\n                        <div class=\"space-y-4 text-gray-600 leading-relaxed\">\n                            <p>\n                                Juntos, desde 2011, agrupamos a más de 420 entidades de salud privada (clínicas,\n                                sanatorios, hospitales, centros de diagnóstico y tratamiento ambulatorio) de distintos\n                                puntos de la Argentina.\n                            </p>\n                            <p>\n                                Representamos y potenciamos al sector de la salud privada de la Argentina. promoviendo\n                                políticas que aseguren su sostenibilidad y desarrollando herramientas para optimizar\n                                tanto la gestión diaria de las instituciones como las negociaciones con actores públicos\n                                y privados. Asimismo, trabajamos en colaboración con distintos organismos y destacados\n                                referentes de cada área para promover la innovación, fortalecer al sector y garantizar\n                                la mejora continua, con el propósito de construir juntos un sistema de salud más sólidom\n                                eficiente y sostenible para nuestro país.\n                            </p>\n                        </div>\n                    </div>\n                </div>\n\n                <div class=\"mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white\">\n                    <div class=\"fade-in\">\n                        <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n                            <div class=\"stat-number text-white\" data-count=\"420\">+0</div>\n                            <div class=\"stat-label text-white ml-4 text-left\">Instituciones de salud asociadas</div>\n                        </div>\n                    </div>\n                    <div class=\"fade-in\">\n                        <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n                            <div class=\"stat-number text-white\" data-count=\"178000\">+0</div>\n                            <div class=\"stat-label text-white ml-4 text-left\">Trabajadores impactados por nuetra región\n                            </div>\n                        </div>\n                    </div>\n                    <div class=\"fade-in\">\n                        <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n                            <div class=\"stat-number text-white\" data-count=\"50000\">+0</div>\n                            <div class=\"stat-label text-white ml-4 text-left\">Cantidad de camas en todas las provincias\n                            </div>\n                        </div>\n                    </div>\n                </div>\n            </div>\n        </section>\n\n        <!-- Mission Section -->\n        <section class=\"py-16 bg-white\">\n            <div class=\"container mx-auto px-4\">\n                <div class=\"max-w-6xl mx-auto text-center\">\n                    <h2 class=\"text-2xl font-bold text-gray-800 mb-8\">\n                        Con el propósito de seguir apoyando a los asociados a la cámara, formamos parte de distintas\n                        organizaciones\n                    </h2>\n\n                    <div class=\"flex flex-col gap-6\">\n                        <!-- Organization 1 -->\n                        <div class=\"bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center\">\n                            <div class=\"w-full md:w-1/4\">\n                                <img src=\"images/sponsors/cropped-logo-UAS-1.jpg\" alt=\"\" class=\"w-[300px] mx-auto\">\n                            </div>\n                            <div class=\"w-full md:w-3/4\">\n                                <p class=\"text-gray-600 text-sm leading-relaxed text-left\">\n                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor\n                                    incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud\n                                    exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n                                </p>\n                            </div>\n                        </div>\n\n                        <!-- Organization 2 -->\n                        <div class=\"bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center\">\n                            <div class=\"w-full md:w-1/4\">\n                                <img src=\"images/sponsors/medox-1.jpg\" alt=\"\" class=\"w-[300px] mx-auto\">\n                            </div>\n                            <div class=\"w-full md:w-3/4\">\n                                <p class=\"text-gray-600 text-sm leading-relaxed text-left\">\n                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor\n                                    incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud\n                                    exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n                                </p>\n                            </div>\n                        </div>\n\n                        <!-- Organization 3 -->\n                        <div class=\"bg-white rounded-2xl p-6 shadow-lg fade-in flex flex-col md:flex-row items-center\">\n                            <div class=\"w-full md:w-1/4\">\n                                <img src=\"images/sponsors/lilas-1.jpg\" alt=\"\" class=\"w-[300px] mx-auto\">\n                            </div>\n                            <div class=\"w-full md:w-3/4\">\n                                <p class=\"text-gray-600 text-sm leading-relaxed text-left\">\n                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor\n                                    incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud\n                                    exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n                                </p>\n                            </div>\n                        </div>\n                    </div>\n                </div>\n            </div>\n        </section>\n\n        <!-- Downloads Section -->\n        <section class=\"bg-primary-cyan py-16\">\n            <div class=\"container mx-auto px-4\">\n                <div class=\"max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12\">\n                    <!-- Download Item 1 -->\n                    <div class=\"bg-white rounded-2xl p-6 text-center shadow-lg fade-in\">\n                        <div\n                            class=\"bg-primary-cyan-light rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4\">\n                            <i class=\"fas fa-file-pdf text-primary-cyan text-2xl\"></i>\n                        </div>\n                        <h3 class=\"font-semibold text-gray-800 mb-2\">Balance Adecra 2024</h3>\n                        <p class=\"text-gray-600 text-sm mb-4\">Descargá el balance</p>\n                        <a href=\"#\" class=\"btn-primary text-sm\">Descargar</a>\n                    </div>\n\n                    <!-- Download Item 2 -->\n                    <div class=\"bg-white rounded-2xl p-6 text-center shadow-lg fade-in\">\n                        <div\n                            class=\"bg-primary-cyan-light rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4\">\n                            <i class=\"fas fa-file-pdf text-primary-cyan text-2xl\"></i>\n                        </div>\n                        <h3 class=\"font-semibold text-gray-800 mb-2\">Balance Cedim 2024</h3>\n                        <p class=\"text-gray-600 text-sm mb-4\">Descargá el balance</p>\n                        <a href=\"#\" class=\"btn-primary text-sm\">Descargar</a>\n                    </div>\n\n                    <!-- Download Item 3 -->\n                    <div class=\"bg-white rounded-2xl p-6 text-center shadow-lg fade-in\">\n                        <div\n                            class=\"bg-primary-cyan-light rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4\">\n                            <i class=\"fas fa-qrcode text-primary-cyan text-2xl\"></i>\n                        </div>\n                        <h3 class=\"font-semibold text-gray-800 mb-2\">Impuestos</h3>\n                        <p class=\"text-gray-600 text-sm mb-4\">Accedé al QR</p>\n                        <a href=\"#\" class=\"btn-primary text-sm\">Ver QR</a>\n                    </div>\n\n                    <!-- Download Item 4 -->\n                    <div class=\"bg-white rounded-2xl p-6 text-center shadow-lg fade-in\">\n                        <div\n                            class=\"bg-primary-cyan-light rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4\">\n                            <i class=\"fas fa-hashtag text-primary-cyan text-2xl\"></i>\n                        </div>\n                        <h3 class=\"font-semibold text-gray-800 mb-2\">Nueva Inscripción</h3>\n                        <p class=\"text-gray-600 text-sm mb-4\">Formulario</p>\n                        <a href=\"#\" class=\"btn-primary text-sm\">Inscribirse</a>\n                    </div>\n                </div>\n            </div>\n        </section>"}}]', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z'),
('page-adecra-staff', 'org-adecra', 'page', 'institucional/staff', 'Staff y Autoridades', '[{"type":"ziro:html","props":{"content":"<!-- Hero Section -->\n    <section class=\"relative py-24 text-white overflow-hidden\">\n      <div class=\"absolute inset-0 bg-cover bg-bottom\" style=\"background-image: url(''images/2265.jpg'')\"></div>\n      <div class=\"absolute inset-0 bg-primary-cyan opacity-80\"></div>\n      <div class=\"relative container mx-auto px-4 text-center\">\n        <h1 class=\"text-4xl md:text-5xl font-bold mb-4\">\n          Staff\n        </h1>\n        <nav class=\"text-white text-sm\">\n          <span>Home</span> > <span>Institucional</span> >\n          <span>Staff</span>\n        </nav>\n      </div>\n    </section>\n\n    <!-- Institutional Section -->\n    <section id=\"institucional\" class=\"py-16\">\n      <div class=\"container mx-auto px-4\">\n        <div class=\"grid grid-cols-1 lg:grid-cols-2 gap-12 items-center\">\n          <!-- Left Column - Image -->\n          <div class=\"fade-in\">\n            <img src=\"images/21202.jpg\" alt=\"Equipo médico\" class=\"w-full rounded-lg shadow-lg\">\n          </div>\n\n          <!-- Right Column - Content -->\n          <div class=\"fade-in\">\n            <h2 class=\"text-2xl font-bold text-gray-800 mb-6\">\n              Asociación de Clínicas, Sanatorios y Hospitales Privados de la Rep Argentina (Adecra) +\n              Cámara de Entidades de Diagnóstico y Tratamiento Ambulatorio (Cedim)\n            </h2>\n\n            <div class=\"space-y-4 text-gray-600 leading-relaxed\">\n              <p>\n                Juntos, desde 2011, agrupamos a más de 420 entidades de salud privada (clínicas, sanatorios, hospitales\n                privados, centros de diagnóstico y tratamiento ambulatorio) de distintos puntos de la Argentina.\n              </p>\n              <p>\n                Representamos y potenciamos al sector de la salud privada de la Argentina, promoviendo políticas que\n                aseguren su sostenibilidad y desarrollando herramientas para optimizar tanto la gestión diaria de las\n                instituciones como las negociaciones con actores públicos y privados. Asimismo, trabajamos en\n                colaboración con distintos organismos y destacados referentes de cada área para promover la innovación,\n                fortalecer al sector y garantizar la mejora continua, con el propósito de construir juntos un sistema de\n                salud más sólido, eficiente y sostenible para nuestro país.\n              </p>\n            </div>\n          </div>\n        </div>\n\n        <div class=\"mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center text-white\">\n          <div class=\"fade-in\">\n            <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n              <div class=\"stat-number text-white\" data-count=\"420\">+0</div>\n              <div class=\"stat-label text-white ml-4 text-left\">Instituciones de salud asociadas</div>\n            </div>\n          </div>\n          <div class=\"fade-in\">\n            <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n              <div class=\"stat-number text-white\" data-count=\"178000\">+0</div>\n              <div class=\"stat-label text-white ml-4 text-left\">Trabajadores impactados</div>\n            </div>\n          </div>\n          <div class=\"fade-in\">\n            <div class=\"bg-primary-cyan flex justify-around items-center bg-opacity-20 rounded-full p-8\">\n              <div class=\"stat-number text-white\" data-count=\"50000\">+0</div>\n              <div class=\"stat-label text-white ml-4 text-left\">Cantidad de camas</div>\n            </div>\n          </div>\n        </div>\n      </div>\n    </section>\n\n    <!-- Staff Section -->\n    <section id=\"staff\" class=\"bg-white py-16\">\n      <div class=\"container mx-auto px-4\">\n        <div class=\"flex text-nowrap items-center mb-12\">\n          <div>\n            <h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Staff</h2>\n          </div>\n          <div class=\"border-b-2 border-primary-cyan ml-4 w-full\"></div>\n        </div>\n\n        <div class=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-8 py-10\">\n          <!-- Staff Member -->\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">María Silvia Monet</h3>\n            <p class=\"text-sm text-primary-cyan\">Gestión General</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Erika Perri</h3>\n            <p class=\"text-sm text-primary-cyan\">Departamento Económico</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Jorge Colina</h3>\n            <p class=\"text-sm text-primary-cyan\">Observatorio Económico</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Chantal de la Bouillerie</h3>\n            <p class=\"text-sm text-primary-cyan\">Relaciones institucionales nacionales e internacionales y capacitación\n            </p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Michelle Kowalewski</h3>\n            <p class=\"text-sm text-primary-cyan\">Comunicación institucional</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Agustina Menéndez Behety</h3>\n            <p class=\"text-sm text-primary-cyan\">Comunicación institucional</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Sofía Cavalli</h3>\n            <p class=\"text-sm text-primary-cyan\">Prensa</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Diego Rodríguez Donnelly</h3>\n            <p class=\"text-sm text-primary-cyan\">Departamento Legal</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Alejandra Fuente</h3>\n            <p class=\"text-sm text-primary-cyan\">Departamento de Capacitación</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Catalina Sartori</h3>\n            <p class=\"text-sm text-primary-cyan\">Departamento de Capacitación</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Noemí Fernández</h3>\n            <p class=\"text-sm text-primary-cyan\">Administración</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Leonardo Romano</h3>\n            <p class=\"text-sm text-primary-cyan\">Administración</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Horacio Castilla</h3>\n            <p class=\"text-sm text-primary-cyan\">Administración</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Paula Heredia</h3>\n            <p class=\"text-sm text-primary-cyan\">Secretaria</p>\n          </article>\n        </div>\n      </div>\n    </section>\n\n    <!-- ADECRA Board Section -->\n    <section id=\"comision-adecra\" class=\"bg-gray-50 py-16\">\n      <div class=\"container mx-auto px-4\">\n        <div class=\"flex text-nowrap items-center mb-12\">\n          <div>\n            <h2 class=\"text-2xl text-wrap md:text-nowrap md:text-4xl font-bold text-gray-800\">Comisión Directiva de\n              ADECRA</h2>\n          </div>\n          <div class=\"border-b-2 border-primary-cyan ml-4 w-full\"></div>\n        </div>\n\n        <div class=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-8 py-10\">\n          <!-- Board Member -->\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">CHERRO Jorge Pedro</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">PRESIDENTE</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO CONCEPCIÓN MÉDICA</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"font-bold text-gray-800 mb-1\">PESA Carlos</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VICEPRESIDENTE</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO 9 DE JULIO S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">DEGROSSI Verónica</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">SECRETARIO</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO MODELO DE QUILMES S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">PALTRINIERI Pablo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">PROSECRETARIO</p>\n            <p class=\"text-xs text-gray-600\">HOSPITAL PRIVADO UNIVERSITARIO DE CÓRDOBA</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">RODRÍGUEZ CÁCERES Bibiana</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">TESORERO</p>\n            <p class=\"text-xs text-gray-600\">CLÍNICA BESSONE - CAMPO BELLO S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">ARIENTI Alfredo Antonio</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">PROTESORERO</p>\n            <p class=\"text-xs text-gray-600\">CLÍNICA BAZTERRICA - JUNCAL S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">ZIMMERMAN Edgardo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL TITULAR 1º</p>\n            <p class=\"text-xs text-gray-600\">INSTITUTO MÉDICO RÍO CUARTO - SANATORIO PRIVADO S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">LOZADA Marcos</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL TITULAR 2º</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO ALLENDE S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">MATTERA Eduardo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL TITULAR 3º</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO FINOCHIETTO S.R.L.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">TOURN Mario</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL SUPLENTE 1º</p>\n            <p class=\"text-xs text-gray-600\">INSTITUTO GAMMA - GRUPO GAMMA RED DE SALUD</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">SELEME Juan</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL SUPLENTE 2º</p>\n            <p class=\"text-xs text-gray-600\">CLÍNICA DEL VALLE - DEL GRUPO AMADOS</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">GOITISOLO Antonio</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL SUPLENTE 3º</p>\n            <p class=\"text-xs text-gray-600\">INSTITUTO ARGENTINO DE DIAGNÓSTICO Y TRATAMIENTO - IAF</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">VALLEGA Diego</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">VOCAL SUPLENTE 4º</p>\n            <p class=\"text-xs text-gray-600\">ALICIA E. CLÍNICA DE REHABILITACIÓN INTEGRAL</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">NEGRO Ricardo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">REV.TITULAR 1º</p>\n            <p class=\"text-xs text-gray-600\">CLÍNICA SANTA CATALINA - PSC S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">LEZAMA Martín I.</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">REV.TITULAR 2º</p>\n            <p class=\"text-xs text-gray-600\">CLÍNICA Y MATERNIDAD SUIZO ARGENTINA - SWISS MEDICAL S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">ARAUZ Mónica</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">REV.TITULAR 3º</p>\n            <p class=\"text-xs text-gray-600\">CMIC INSTITUTO OTORRINOLARINGOLÓGICO ARAUZ S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">JALIL Silvia</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">REV. SUPLENTE</p>\n            <p class=\"text-xs text-gray-600\">SANATORIO PASTEUR S.A.</p>\n          </article>\n        </div>\n      </div>\n    </section>\n\n    <!-- CEDIM Board Section -->\n    <section id=\"comision-cedim\" class=\"bg-white py-16\">\n      <div class=\"container mx-auto px-4\">\n        <div class=\"flex text-nowrap items-center mb-12\">\n          <div>\n            <h2 class=\"text-2xl text-wrap md:text-nowrap md:text-4xl font-bold text-gray-800\">Comisión Directiva de\n              CEDIM</h2>\n          </div>\n          <div class=\"border-b-2 border-primary-cyan ml-4 w-full\"></div>\n        </div>\n\n        <div class=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-8 py-10\">\n          <!-- Board Member -->\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"font-bold text-gray-800 mb-1\">Dr. Marcelo L. Kaufman</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Presidente</p>\n            <p class=\"text-xs text-gray-600\">Emergencias S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dra. Eva Ávila Montequin</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vicepresidente</p>\n            <p class=\"text-xs text-gray-600\">CEMIC</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dr. Rolando Depagoyan</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Secretario</p>\n            <p class=\"text-xs text-gray-600\">DEYM - Depagoyan</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Hernán Rojas</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Tesorero</p>\n            <p class=\"text-xs text-gray-600\">Diag. Oeste S.R.L.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">CP María Silvia Monet</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Director Ejecutivo</p>\n            <p class=\"text-xs text-gray-600\">CEDIM</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Enrique Machado</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Titular 1º</p>\n            <p class=\"text-xs text-gray-600\">Centro Médico Dr. CAMPA</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Fernando Gigena</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Titular 2º</p>\n            <p class=\"text-xs text-gray-600\">FUESMEN</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dr. Alberto San Miguel</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Titular 3º</p>\n            <p class=\"text-xs text-gray-600\">FUCA S.A. - FUCA</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dra. Graciela Moledo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Titular 4º</p>\n            <p class=\"text-xs text-gray-600\">ENERI - Inst de Rivas</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dr. Luis Garca</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Titular 5º</p>\n            <p class=\"text-xs text-gray-600\">Laboratorio Lagiglia - Catamarca</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Laura Álvarez</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Suplente 1º</p>\n            <p class=\"text-xs text-gray-600\">Diagnóstico San Martín (Urgencias)</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Juan Manuel Paz</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Suplente 2º</p>\n            <p class=\"text-xs text-gray-600\">CEGYR S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Ing. Marcelo Lascano</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Suplente 3º</p>\n            <p class=\"text-xs text-gray-600\">Medihome S.A.</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dr. Daniel Bernardo Schare</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Suplente 4º</p>\n            <p class=\"text-xs text-gray-600\">Sanatorio de Niños</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Juan Francisco Carranza</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Vocal Suplente 5º</p>\n            <p class=\"text-xs text-gray-600\">Centro Médico Deragopyan</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Sra. Lucía Turco</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Revisor titular de cuentas 1º</p>\n            <p class=\"text-xs text-gray-600\">Fundación Médica de Río Cuarto y la Región (FMRC)</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Patricia Vázquez Soria</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Revisor titular de cuentas 2º</p>\n            <p class=\"text-xs text-gray-600\">IFC Omar Carena S.R.L. - CORO</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Diego Di Fonzo</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Revisor suplente de cuentas 1º</p>\n            <p class=\"text-xs text-gray-600\">Diagnóstico Médico OROÑO</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Lic. Esteban Louge</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Revisor suplente de cuentas 2º</p>\n            <p class=\"text-xs text-gray-600\">Diagnóstico Médico Oroño</p>\n          </article>\n\n          <article class=\"rounded-[2rem] border border-gray-100 bg-gray-50 p-6 text-center shadow-sm\">\n            <h3 class=\"text-lg font-semibold text-gray-900 mb-2\">Dra. Natalia Ferraro</h3>\n            <p class=\"text-sm font-semibold text-gray-700 mb-1\">Revisor suplente de cuentas 3º</p>\n            <p class=\"text-xs text-gray-600\">IMAT S.A.</p>\n          </article>\n        </div>\n      </div>\n    </section>"}}]', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');


-- ==========================================
-- CONSOLIDATED DATA (ADDED 2026-01-12)
-- ==========================================

INSERT INTO posts (id, organization_id, type, slug, title, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('post_e1', 'org_tech', 'event', 'technexus-summit-2025', 'TechNexus Summit 2025', '[{"type":"paragraph","content":[{"type":"text","text":"The premier conference for cloud architects and engineering leaders."}]}]', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200', 'published', 'usr_cto', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');
INSERT INTO event_data (id, post_id, start_date, end_date, all_day, timezone, location_type, location_name, is_paid, created_at, updated_at) VALUES ('evt_1', 'post_e1', '2025-09-15T09:00:00Z', '2025-09-17T17:00:00Z', 0, 'UTC', 'physical', 'Moscone Center, San Francisco', 1, '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');
INSERT INTO posts (id, organization_id, type, slug, title, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('post_e2', 'org_tech', 'event', 'serverless-hackathon', 'Global Serverless Hackathon', '[{"type":"paragraph","content":[{"type":"text","text":"Build the next generation of edge apps in 48 hours."}]}]', 'https://images.unsplash.com/photo-1504384308090-c54be3855833?w=1200', 'published', 'usr_cto', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');
INSERT INTO event_data (id, post_id, start_date, end_date, all_day, timezone, location_type, location_name, is_paid, created_at, updated_at) VALUES ('evt_2', 'post_e2', '2025-10-10T18:00:00Z', '2025-10-12T18:00:00Z', 0, 'UTC', 'virtual', 'Discord / Twitch', 0, '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');
INSERT INTO posts (id, organization_id, type, slug, title, content, featured_image, status, author_id, created_at, updated_at, published_at) VALUES ('post_e3', 'org_tech', 'event', 'rust-workshop', 'Rust for Enterprise Workshop', '[{"type":"paragraph","content":[{"type":"text","text":"Hands-on training for migrating legacy systems to Rust."}]}]', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200', 'published', 'usr_cto', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');
INSERT INTO event_data (id, post_id, start_date, end_date, all_day, timezone, location_type, location_name, is_paid, created_at, updated_at) VALUES ('evt_3', 'post_e3', '2025-11-05T13:00:00Z', '2025-11-05T16:00:00Z', 0, 'UTC', 'hybrid', 'TechNexus HQ + Zoom', 1, '2025-12-22T00:41:34.030Z', '2025-12-22T00:41:34.030Z');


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


-- ==========================================
-- HOME PAGE PATCH (ADDED 2026-01-12)
-- ==========================================

-- Patch ADECRA Home Page for 1:1 Parity
-- Replaces 'page-adecra-home' with strict HTML content matching user/adecra/index.html

INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, updated_at, content
) VALUES (
  'page-adecra-home',
  'org-adecra',
  'page',
  'home',
  'Inicio',
  'published',
  'user-adecra-admin',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP,
  '[
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"relative\"><div class=\"w-full\"><div id=\"cfw-banner\" class=\"w-full relative overflow-hidden bg-gray-100 h-[500px]\"><div class=\"cfw-carousel w-full h-full\"><!-- Slide 1: Congreso 2025 --><div class=\"cfw-slide active absolute inset-0\"><a href=\"https://www.google.com\" target=\"_blank\" class=\"block h-full\"><img src=\"images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990\" alt=\"Congreso ADECRA 2025\" class=\"w-full h-full object-cover\"></a></div><!-- Slide 2: Anuario 2024 --><div class=\"cfw-slide absolute inset-0\"><a href=\"#\" class=\"block h-full\"><img src=\"images/2025-08-24T200850335Z-desktop-anuario2024-pc.png?v=1756066156990\" alt=\"Anuario 2024\" class=\"w-full h-full object-cover\"></a></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"bg-primary-cyan py-6\"><div class=\"container mx-auto px-4\"><div class=\"flex flex-col md:flex-row items-center justify-between text-white\"><div class=\"flex items-center space-x-4 mb-4 md:mb-0\"><div><h2 class=\"text-2xl font-bold\">VII Congreso de Salud Adecra+Cedim</h2></div></div><div class=\"flex space-x-4 md:space-x-8 text-center\"><div><div class=\"text-3xl md:text-4xl font-bold\">89</div><div class=\"text-xs md:text-sm opacity-90\">DÍAS</div></div><div><div class=\"text-3xl md:text-4xl font-bold\">20</div><div class=\"text-xs md:text-sm opacity-90\">HORAS</div></div><div><div class=\"text-3xl md:text-4xl font-bold\">16</div><div class=\"text-xs md:text-sm opacity-90\">MINUTOS</div></div><div><div class=\"text-3xl md:text-4xl font-bold\">35</div><div class=\"text-xs md:text-sm opacity-90\">SEGUNDOS</div></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"bg-white pt-10\"><div class=\"container-fluid mx-auto\"><div class=\"grid grid-cols-1 xl:grid-cols-6 gap-12 relative\"><!-- Imagen izquierda --><div class=\"xl:w-full xl:col-span-2\"><div class=\"w-full min-h-[540px] bg-cover bg-center\" style=\"background-image: url(''/images/21202.jpg'')\"></div></div><!-- Contenido derecho --><div class=\"xl:w-full xl:col-span-4\"><div class=\"grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10\"><div class=\"md:pr-[50px]\"><h2 class=\"text-3xl lg:text-4xl font-bold text-gray-800 mb-6\">Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.</h2><p class=\"text-base lg:text-lg text-gray-600 mb-8 leading-relaxed\">Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes. Se trata de un grupo de clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la ética, la solidaridad, el profesionalismo y el desarrollo tecnológico son características fundamentales y valores comunes.</p></div><div><!-- Estadísticas Pills flotantes --><div class=\"space-y-4 mb-8\"><div class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center bg-primary-cyan text-white p-6 rounded-full shadow-lg\"><span class=\"text-3xl font-bold\">+420</span><span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Instituciones de salud asociadas</span></div><br><div class=\"flex flex-col md:flex-row w-full md:w-[80%] justify-around items-center bg-primary-cyan text-white p-6 rounded-full shadow-lg\"><span class=\"text-3xl font-bold\">+178.000</span><span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Trabajadores impactados por nuestra gestión</span></div><br><div class=\"flex flex-col justify-center md:flex-row w-full md:w-[80%] justify-around items-center bg-primary-cyan text-white p-6 rounded-full shadow-lg\"><span class=\"text-3xl font-bold\">+50.000</span><span class=\"text-sm text-center md:text-left ml-2 md:w-[50%]\">Cantidad de camas en todas las provincias</span></div></div><!-- Botones --><div class=\"flex flex-col sm:flex-row gap-4\"><a href=\"/gestiones\" class=\"btn-secondary bg-gray-200 text-gray-800 hover:bg-gray-300 px-6 py-3 rounded-full font-semibold text-center transition-colors\">Qué Hacemos</a><a href=\"/asociados\" class=\"btn-outline-secondary border-2 border-gray-300 text-gray-600 hover:text-gray-800 px-6 py-3 rounded-full font-semibold text-center transition-colors\">Beneficios Para Asociados</a></div></div></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:features",
      "props": {
        "title": "Nuestros servicios",
        "columns": 6,
        "style": "cards",
        "items": [
          { "title": "Espacio de Networking", "icon": "Users", "link": "/gestiones" },
          { "title": "Beneficios para asociados", "icon": "Gift", "link": "/servicios-para-asociados" },
          { "title": "Investigaciones económicas", "icon": "TrendingUp", "link": "/biblioteca?categoria=indices" },
          { "title": "Prensa", "icon": "Newspaper", "link": "/prensa" },
          { "title": "Capacitaciones", "icon": "GraduationCap", "link": "/capacitaciones" },
          { "title": "Congresos y Jornadas", "icon": "Calendar", "link": "/biblioteca?categoria=congresos" },
          { "title": "Encuesta de compensaciones", "icon": "ClipboardList", "link": "/biblioteca?tag=encuesta-compensaciones" },
          { "title": "Alianzas estratégicas", "icon": "Handshake", "link": "/alianzas" },
          { "title": "Normativas actualizadas", "icon": "FileText", "link": "/biblioteca?tag=normativas" },
          { "title": "Asesoría legal y tributaria", "icon": "Scale", "link": "/gestiones" },
          { "title": "Nomenclador Mat. Radioactivo", "icon": "Radio", "link": "/biblioteca?tag=material-radiactivo" }
        ]
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-10\"><div class=\"container mx-auto px-4\"><!-- CTA Asociarse --><div class=\"bg-primary-cyan rounded-3xl p-8 md:p-12 text-white shadow-2xl\"><div class=\"flex flex-col md:flex-row items-center justify-between\"><div class=\"flex flex-col md:flex-row items-center mb-6 md:mb-0\"><div class=\"bg-white bg-opacity-20 rounded-full p-4 md:mr-6\"><img src=\"images/icons/leadership.png\" alt=\"\" class=\"w-[80px] m-auto\"></div><h3 class=\"text-3xl md:text-3xl font-bold mt-4 md:mt-0 mb-2 text-center md:text-left\">¡Asociá a tu institución!</h3></div><div class=\"text-center md:text-left\"><p class=\"text-xl mb-10\">Completá este formulario para recibir toda la información.</p><a href=\"/asocia-tu-institucion\" class=\"bg-white text-primary-cyan px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg\">Asociarme</a></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:features",
      "props": {
        "title": "Capacitaciones",
        "columns": 3,
        "style": "cards",
        "items": [
          { "title": "Diplomatura en dirección", "desc": "12 módulos Virtual", "link": "/capacitaciones#diplomatura-direccion" },
          { "title": "Gestión para jefes de enfermería", "desc": "8 módulos Presencial", "link": "/capacitaciones#gestion-enfermeria" },
          { "title": "Curso de facturación", "desc": "10 módulos Híbrida", "link": "/capacitaciones#facturacion" },
          { "title": "Diplomatura gestión digital", "desc": "6 módulos Virtual", "link": "/capacitaciones#gestion-digital" },
          { "title": "Nivelación matemática y estadística", "desc": "9 módulos Presencial", "link": "/capacitaciones#matematica" }
        ]
      }
    },
    {
      "type": "ziro:features",
      "props": {
        "title": "Comisiones de trabajo",
        "columns": 4,
        "style": "minimal",
        "items": [
           { "title": "Administración y gestión", "link": "https://comunicacion.adecra.org.ar/comision-de-administracion-y-gestion/", "external": true },
           { "title": "Asuntos Legales", "link": "/comisiones/asuntos-legales" },
           { "title": "Clínicas de Rehabilitación", "link": "/comisiones/clinicas-de-rehabilitacion" },
           { "title": "Comunicación", "link": "/comisiones/comunicacion" },
           { "title": "Directores Médicos", "link": "/comisiones/directores-medicos" },
           { "title": "Enfermeros de Gestión", "link": "/comisiones/enfermeros-de-gestion" },
           { "title": "Medicina Nuclear", "link": "/comisiones/medicina-nuclear" },
           { "title": "Prestadores PAMI", "link": "/comisiones/prestadores-pami" },
           { "title": "Calidad y Seguridad", "link": "/comisiones/calidad-y-seguridad" },
           { "title": "Recursos Humanos", "link": "/comisiones/recursos-humanos" },
           { "title": "Salud Mental", "link": "/comisiones/salud-mental" }
        ]
      }
    },
    {
      "type": "ziro:gallery",
      "props": {
          "title": "Alianzas estratégicas",
          "columns": 6,
          "layout": "carousel",
          "images": [
              { "src": "/images/sponsors/alianza-estrategica.jpg", "alt": "Alianza Estratégica" },
              { "src": "/images/sponsors/iecs-1.jpg", "alt": "IECS" },
              { "src": "/images/sponsors/lilas-1.jpg", "alt": "LILAS" },
              { "src": "/images/sponsors/medox-1.jpg", "alt": "medOX" },
              { "src": "/images/sponsors/sar-1.jpg", "alt": "SAR" },
              { "src": "/images/sponsors/sadam.jpg", "alt": "SADAM" },
              { "src": "/images/sponsors/aagos.jpg", "alt": "AAGOS" },
              { "src": "/images/sponsors/CATM.jpg", "alt": "CATM" },
              { "src": "/images/sponsors/cropped-logo-UAS-1.jpg", "alt": "UAS" }
          ]
      }
    }
  ]'
);


-- ==========================================
-- MISSING PAGES PATCH (ADDED 2026-01-12)
-- ==========================================

-- Patch ADECRA Missing Pages (Capacitaciones, Asociados, Contacto)
-- Replaces/Inserts pages with strict HTML content matching user/adecra/*.html

-- 1. Capacitaciones
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-capacitaciones', 'org-adecra', 'page', 'capacitaciones', 'Capacitaciones', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  '[
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"relative py-24 text-white overflow-hidden\"><div class=\"absolute inset-0 bg-cover bg-center\" style=\"background-image: url(''/images/2265.jpg'')\"></div><div class=\"absolute inset-0 bg-black opacity-50\"></div><div class=\"relative container mx-auto px-4 text-center\"><h1 class=\"text-4xl md:text-5xl font-bold mb-4\">Capacitaciones</h1><nav class=\"text-white text-sm\"><span>Home</span> > <span>Capacitaciones y congresos</span> > <span class=\"text-primary-cyan\">Capacitaciones</span></nav></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-20 bg-white\"><div class=\"container mx-auto px-4\"><div class=\"flex text-nowrap items-center mb-16\"><div><h2 class=\"text-2xl md:text-4xl font-bold text-gray-800\">Capacitaciones 2025</h2></div><div class=\"border-b-2 border-primary ml-4 w-full text-right\"></div></div><!-- Grid de capacitaciones --><div class=\"grid grid-cols-1 md:grid-cols-3 gap-6 mb-6\"><!-- Item 1 --><div class=\"bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row\"><img src=\"images/3785.jpg\" class=\"w-full md:w-1/3 h-[65%] md:h-full object-cover flex-shrink-0\"><div class=\"p-4 flex flex-col justify-between flex-1\"><div><h3 class=\"font-bold text-gray-800 mb-2 text-sm\">Diplomatura en dirección de establecimientos de salud</h3><p class=\"text-gray-600 mb-2 text-xs leading-relaxed\">Curso integral de administración y gestión de instituciones de salud privada</p><div class=\"flex items-center justify-between mb-3 text-xs text-gray-500\"><span>12 módulos</span><span>Virtual</span></div></div><a href=\"/diplomatura-en-direccion-de-establecimientos-de-salud\" class=\"bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-blue-600 transition-colors text-center\">Ver más</a></div></div><!-- Item 2 --><div class=\"bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row\"><img src=\"images/2149152535.jpg\" class=\"w-full md:w-1/3 h-[65%] md:h-full object-cover flex-shrink-0\"><div class=\"p-4 flex flex-col justify-between flex-1\"><div><h3 class=\"font-bold text-gray-800 mb-2 text-sm\">Curso de posgrado de gestión para jefes de enfermería</h3><p class=\"text-gray-600 mb-2 text-xs leading-relaxed\">Implementación de sistemas de calidad y seguridad del paciente</p><div class=\"flex items-center justify-between mb-3 text-xs text-gray-500\"><span>8 módulos</span><span>Presencial</span></div></div><a href=\"/curso-de-posgrado-gestion-de-jefaturas-en-areas-de-enfermeria\" class=\"bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-green-600 transition-colors text-center\">Ver más</a></div></div><!-- Item 3 --><div class=\"bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row\"><img src=\"images/2148829324.jpg\" class=\"w-full md:w-1/3 h-[65%] md:h-full object-cover flex-shrink-0\"><div class=\"p-4 flex flex-col justify-between flex-1\"><div><h3 class=\"font-bold text-gray-800 mb-2 text-sm\">Curso de facturación para los prestadores de salud</h3><p class=\"text-gray-600 mb-2 text-xs leading-relaxed\">Actualización en equipamiento y nuevas tecnologías sanitarias</p><div class=\"flex items-center justify-between mb-3 text-xs text-gray-500\"><span>10 módulos</span><span>Híbrida</span></div></div><a href=\"/curso-de-facturacion-para-los-prestadores-de-salud\" class=\"bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-purple-600 transition-colors text-center\">Ver más</a></div></div></div><!-- Row 2 --><div class=\"grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto\"><!-- Item 4 --><div class=\"bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row\"><img src=\"images/2149281072.jpg\" class=\"w-full md:w-1/3 h-[65%] md:h-full object-cover flex-shrink-0\"><div class=\"p-4 flex flex-col justify-between flex-1\"><div><h3 class=\"font-bold text-gray-800 mb-2 text-sm\">Diplomatura gestión digital en instituciones de salud</h3><p class=\"text-gray-600 mb-2 text-xs leading-relaxed\">Gestión farmacéutica y control de medicamentos en instituciones</p><div class=\"flex items-center justify-between mb-3 text-xs text-gray-500\"><span>6 módulos</span><span>Virtual</span></div></div><a href=\"/diplomatura-gestion-digital-en-instituciones-de-salud\" class=\"bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-red-600 transition-colors text-center\">Ver más</a></div></div><!-- Item 5 --><div class=\"bg-gray-50 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col md:flex-row\"><img src=\"images/23013.jpg\" class=\"w-full md:w-1/3 h-[65%] md:h-full object-cover flex-shrink-0\"><div class=\"p-4 flex flex-col justify-between flex-1\"><div><h3 class=\"font-bold text-gray-800 mb-2 text-sm\">Curso de nivelación de matemática y estadística para gestión en enfermería</h3><p class=\"text-gray-600 mb-2 text-xs leading-relaxed\">Desarrollo profesional y actualización en cuidados de enfermería</p><div class=\"flex items-center justify-between mb-3 text-xs text-gray-500\"><span>9 módulos</span><span>Presencial</span></div></div><a href=\"/curso-de-nivelacion-matematica-y-estadistica-para-gestion-de-enfermeria\" class=\"bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold hover:bg-orange-600 transition-colors text-center\">Ver más</a></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-16 bg-gray-50\"><div class=\"container mx-auto px-4\"><div class=\"max-w-4xl mx-auto text-center\"><div class=\"bg-white rounded-3xl p-12 shadow-lg border-4 border-dashed border-primary-cyan\"><h2 class=\"text-3xl font-bold text-gray-800 mb-6\">Descuentos Especiales para <span class=\"text-primary-cyan\">Adecra+Cedim</span></h2><p class=\"text-lg text-gray-600 mb-8\">Los asociados de ADECRA + CEDIM acceden a descuentos exclusivos en todas nuestras capacitaciones y programas de formación.</p><a href=\"/asociados\" class=\"flex btn-primary text-lg px-8 py-4 justify-center\">Conocé los beneficios</a></div></div></div></section>"
      }
    }
  ]'
);

-- 2. Asociados
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-asociados', 'org-adecra', 'page', 'asociados', 'Asociados', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  '[
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"relative py-24 text-white overflow-hidden\"><div class=\"absolute inset-0 bg-cover bg-center\" style=\"background-image: url(''/images/21202.jpg'')\"></div><div class=\"absolute inset-0 bg-primary-cyan opacity-85\"></div><div class=\"relative container mx-auto px-4 text-center\"><h1 class=\"text-4xl md:text-5xl font-bold mb-4\">Asociados</h1><p class=\"max-w-2xl mx-auto text-sm md:text-base text-white/90\">Explorá las instituciones asociadas a ADECRA + CEDIM en todo el país y descubrí la red federal que acompaña al sector de la salud privada argentina.</p></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-16\"><div class=\"container mx-auto px-4\"><div class=\"max-w-3xl mx-auto text-center mb-16\"><h2 class=\"text-3xl md:text-4xl font-bold text-gray-800 mb-4\">Instituciones en todo el país</h2><p class=\"text-gray-600\">Seleccioná una provincia para ver el detalle de instituciones asociadas y consultá el mapa interactivo para identificar su ubicación. Podés alternar entre la cámara ADECRA y la cámara CEDIM.</p></div><!-- ADECRA --><div class=\"space-y-10 associates-section\" data-associados-root data-associados-type=\"adecra\"><header class=\"flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between\"><div><h3 class=\"text-2xl font-bold text-gray-800\">Instituciones Asociadas: Adecra</h3><p class=\"text-gray-500 text-sm md:text-base max-w-2xl\">Acompañamos a clínicas, sanatorios, hospitales y centros ambulatorios privados en cada provincia. Utilizá el selector para conocer los asociados de la cámara Adecra.</p></div></header><div class=\"associates-layout\"><div class=\"associates-left\"><div class=\"associates-map-card\"><figure class=\"associates-map\" data-associados-map><img src=\"svg/ar.svg\" alt=\"Mapa de Argentina\" loading=\"lazy\"></figure></div></div><div class=\"associates-right\"><div class=\"associates-accordion\"><!-- Accordion items placeholder - logic handled by JS --> <div class=\"p-4 bg-gray-100 rounded text-center text-gray-500\">El mapa interactivo se cargará aquí.</div></div></div></div></div></div></section>"
      }
    }
  ]'
);

-- 3. Contacto
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-contacto', 'org-adecra', 'page', 'contacto', 'Contacto', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  '[
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"hero-gradient py-16 text-white\"><div class=\"container mx-auto px-4 text-center\"><h1 class=\"text-4xl md:text-5xl font-bold mb-4\">Contacto</h1><p class=\"text-xl mb-8\">Estamos aquí para ayudarte</p></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-16 bg-white\"><div class=\"container mx-auto px-4\"><div class=\"grid grid-cols-1 lg:grid-cols-2 gap-12\"><!-- Contact Form --><div class=\"fade-in\"><h2 class=\"text-3xl font-bold text-gray-800 mb-8\">Envianos tu consulta</h2><form id=\"contact-form\" class=\"space-y-6\"><div class=\"grid grid-cols-1 md:grid-cols-2 gap-6\"><div><label class=\"block text-sm font-medium text-gray-700 mb-2\">Nombre *</label><input type=\"text\" required class=\"w-full px-4 py-3 border border-gray-300 rounded-lg\"></div><div><label class=\"block text-sm font-medium text-gray-700 mb-2\">Apellido *</label><input type=\"text\" required class=\"w-full px-4 py-3 border border-gray-300 rounded-lg\"></div></div><div><label class=\"block text-sm font-medium text-gray-700 mb-2\">Email *</label><input type=\"email\" required class=\"w-full px-4 py-3 border border-gray-300 rounded-lg\"></div><div><label class=\"block text-sm font-medium text-gray-700 mb-2\">Asunto *</label><select required class=\"w-full px-4 py-3 border border-gray-300 rounded-lg\"><option value=\"\">Seleccionar asunto</option><option value=\"asociacion\">Información sobre asociación</option><option value=\"capacitaciones\">Capacitaciones</option><option value=\"otros\">Otros</option></select></div><div><label class=\"block text-sm font-medium text-gray-700 mb-2\">Mensaje *</label><textarea rows=\"5\" required class=\"w-full px-4 py-3 border border-gray-300 rounded-lg\"></textarea></div><button type=\"submit\" class=\"btn-primary w-full md:w-auto px-8 py-3\">Enviar mensaje</button></form></div><!-- Contact Info --><div class=\"fade-in\"><h2 class=\"text-3xl font-bold text-gray-800 mb-8\">Información de contacto</h2><div class=\"space-y-8\"><div><h3 class=\"font-semibold text-gray-800 mb-2\">Dirección</h3><p class=\"text-gray-600\">Montevideo 459 Piso 10°<br>C1019ABK, Buenos Aires</p></div><div><h3 class=\"font-semibold text-gray-800 mb-2\">Email</h3><p class=\"text-gray-600\"><a href=\"mailto:info@adecra.org.ar\" class=\"hover:text-primary-cyan\">info@adecra.org.ar</a></p></div></div></div></div></div></section>"
      }
    },
    {
      "type": "ziro:html",
      "props": {
        "content": "<section class=\"py-16 bg-gray-50\"><div class=\"container mx-auto px-4\"><div class=\"text-center mb-12\"><h2 class=\"text-3xl font-bold text-gray-800 mb-4\">Cómo llegar</h2><p class=\"text-gray-600\">Encontranos en el corazón de Buenos Aires</p></div><div class=\"bg-white rounded-2xl shadow-lg overflow-hidden\"><div class=\"aspect-video bg-gray-200 flex items-center justify-center\"><div class=\"text-center\"><i class=\"fas fa-map-marked-alt text-6xl text-gray-400 mb-4\"></i><p class=\"text-gray-600\">Mapa interactivo</p></div></div></div></div></section>"
      }
    }
  ]'
);
