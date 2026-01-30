-- Seed ADECRA Home Page
-- Organization ID: org-adecra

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
  json('[
    {
      "type": "ziro:hero",
      "props": {
        "slides": [
          {
            "image": "/images/2025-08-24T200822404Z-desktop-congreso2025-pc.png?v=1756066156990",
            "ctaHref": "https://www.google.com"
          }
        ],
        "style": "image"
      }
    },
    {
      "type": "ziro:cta",
      "props": {
        "title": "VII Congreso de Salud Adecra+Cedim",
        "description": "24 de Agosto 2025 - Buenos Aires",
        "buttonText": "Más información",
        "buttonHref": "#",
        "background": "brand"
      }
    },
    {
      "type": "ziro:content",
      "props": {
        "content": "<div class=\"grid grid-cols-1 xl:grid-cols-6 gap-12 relative\">\n  <div class=\"xl:w-full xl:col-span-2 relative min-h-[300px] xl:min-h-full\">\n    <div class=\"absolute inset-0 bg-cover bg-center\" style=\"background-image: url(\u0027/images/21202.jpg\u0027);\"></div>\n  </div>\n  <div class=\"xl:w-full xl:col-span-4\">\n    <div class=\"grid grid-cols-1 md:grid-cols-2 px-4 md:px-[50px] py-10\">\n      <div class=\"md:pr-[50px]\">\n        <h2 class=\"text-3xl lg:text-4xl font-bold text-gray-800 mb-6\">Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.</h2>\n        <p class=\"text-base lg:text-lg text-gray-600 mb-8 leading-relaxed\">Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes.</p>\n      </div>\n      <div></div>\n    </div>\n  </div>\n</div>"
      }
    },
    {
      "type": "ziro:stats",
      "props": {
          "columns": 3,
          "items": [
              { "value": "+420", "label": "Instituciones de salud asociadas" },
              { "value": "+178.000", "label": "Trabajadores impactados por nuestra gestión" },
              { "value": "+50.000", "label": "Cantidad de camas en todas las provincias" }
          ]
      }
    },
    {
      "type": "ziro:features",
      "props": {
        "title": "Nuestros servicios",
        "columns": 6,
        "style": "cards",
        "items": [
          { "title": "Espacio de Networking", "icon": "Users" },
          { "title": "Beneficios para asociados", "icon": "Gift" },
          { "title": "Investigaciones económicas", "icon": "TrendingUp" },
          { "title": "Prensa", "icon": "Newspaper" },
          { "title": "Capacitaciones", "icon": "GraduationCap" },
          { "title": "Congresos y Jornadas", "icon": "Calendar" },
          { "title": "Encuesta de compensaciones", "icon": "ClipboardList" },
          { "title": "Alianzas estratégicas", "icon": "Handshake" },
          { "title": "Normativas actualizadas", "icon": "FileText" },
          { "title": "Asesoría legal y tributaria", "icon": "Scale" },
          { "title": "Nomenclador Mat. Radioactivo", "icon": "Radio" }
        ]
      }
    },
    {
      "type": "ziro:features",
      "props": {
        "title": "Capacitaciones",
        "columns": 3,
        "style": "cards",
        "items": [
          { "title": "Diplomatura en Dirección", "desc": "Virtual - 12 módulos", "link": "/capacitaciones/diplomatura-direccion" },
          { "title": "Gestión para Jefes de Enfermería", "desc": "Presencial - 8 módulos", "link": "/capacitaciones/posgrado-enfermeria" },
          { "title": "Curso de Facturación", "desc": "Híbrida - 10 módulos", "link": "/capacitaciones/facturacion" }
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
           { "title": "Administración y gestión", "icon": "Briefcase" },
           { "title": "Asuntos Legales", "icon": "Scale" },
           { "title": "Clínicas de Rehabilitación", "icon": "Activity" },
           { "title": "Comunicación", "icon": "MessageSquare" },
           { "title": "Directores Médicos", "icon": "Stethoscope" },
           { "title": "Enfermeros de Gestión", "icon": "Heart" },
           { "title": "Medicina Nuclear", "icon": "Zap" },
           { "title": "Prestadores PAMI", "icon": "UserPlus" },
           { "title": "Calidad y Seguridad", "icon": "ShieldCheck" },
           { "title": "Recursos Humanos", "icon": "Users" },
           { "title": "Salud Mental", "icon": "Brain" }
        ]
      }
    },
    {
      "type": "ziro:gallery",
      "props": {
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
  ]')
);
