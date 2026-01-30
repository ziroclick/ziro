-- Patch ADECRA Missing Pages (Capacitaciones, Asociados, Contacto)
-- Replaces/Inserts pages with strict HTML content matching user/adecra/*.html

-- 1. Capacitaciones
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-capacitaciones', 'org-adecra', 'page', 'capacitaciones', 'Capacitaciones', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  json('[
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
  ]')
);

-- 2. Asociados
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-asociados', 'org-adecra', 'page', 'asociados', 'Asociados', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  json('[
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
  ]')
);

-- 3. Contacto
INSERT OR REPLACE INTO posts (
  id, organization_id, type, slug, title, status, author_id, published_at, created_at, content
) VALUES (
  'page-adecra-contacto', 'org-adecra', 'page', 'contacto', 'Contacto', 'published', 'user-adecra-admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
  json('[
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
  ]')
);
