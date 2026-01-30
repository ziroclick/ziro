-- Seed ADECRA Menus
-- Organization ID: organization-adecra-001

-- 1. Main Navigation (Header)
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
  'menu-adecra-header',
  'org-adecra',
  'Main Menu',
  'main-menu',
  'header',
  json('[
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
      "label": "Convenio Colectivo",
      "href": "#",
      "children": [
        { "label": "108/75 FATSA", "href": "/biblioteca?tag=convenio-108-75" },
        { "label": "122/75 FATSA", "href": "/biblioteca?tag=convenio-122-75" },
        { "label": "619/11 AMAP", "href": "/biblioteca?tag=convenio-619-11" },
        { "label": "809/25 AMRA", "href": "/biblioteca?tag=convenio-809-25" }
      ]
    },
    {
      "label": "Investigaciones económicas",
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
  ]'),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);

-- 2. Footer Main
INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items, created_at, updated_at)
VALUES (
  'menu-adecra-footer-main',
  'org-adecra',
  'Footer Main',
  'footer-main',
  'footer_main',
  json('[
    { "label": "Inicio", "href": "/" },
    { "label": "Adecra+Cedim", "href": "/institucional" },
    { "label": "Staff", "href": "/institucional/staff" },
    { "label": "Asociados", "href": "/asociados" },
    { "label": "Capacitaciones", "href": "/capacitaciones" },
    { "label": "Manual del asociado", "href": "#" },
    { "label": "Ingresar", "href": "#" },
    { "label": "Contacto", "href": "/contacto" }
  ]'),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);
