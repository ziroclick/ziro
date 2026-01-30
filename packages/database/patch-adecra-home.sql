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
  json('[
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
  ]')
);
