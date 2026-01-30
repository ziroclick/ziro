-- Update ADECRA header menu with full mega-menu navigation
-- This includes all 9 nav items with nested children, layout, and images

UPDATE menus 
SET items = '[
    {
        "label": "Institucional",
        "href": "#",
        "children": [
            { "label": "Adecra+Cedim", "href": "/institucional" },
            { "label": "Comisión Directiva", "href": "/institucional/staff#comision-adecra" },
            { "label": "Staff", "href": "/institucional/staff" },
            { "label": "Asociados", "href": "/asociados" },
            { "label": "Asociá a tu institución", "href": "/asocia-tu-institucion" },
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
            { "label": "Índice de costos", "href": "/investigaciones/indice-costos" },
            { "label": "Estudios Económicos Anuales", "href": "/investigaciones/estudios-anuales" },
            { "label": "Encuesta de satisfacción al paciente", "href": "/encuestas/satisfaccion-paciente" },
            { "label": "Encuesta de Compensaciones", "href": "/encuestas/compensaciones-beneficios" },
            { "label": "Panorama Económico mensual", "href": "/investigaciones/panorama-mensual" }
        ]
    },
    {
        "label": "Comisiones de trabajo",
        "href": "#",
        "children": [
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
                    { "label": "Diplomatura en Dirección en Salud", "href": "/capacitaciones/diplomatura-direccion-salud" },
                    { "label": "Gestión de Jefaturas en Enfermería", "href": "/capacitaciones/posgrado-jefaturas-enfermeria" }
                ]
            },
            {
                "label": "Congresos", "href": "#", "children": [
                    { "label": "Congreso de Salud 2025", "href": "/congresos/congreso-2025" },
                    { "label": "Congreso de Salud 2024", "href": "/congresos/congreso-2024" },
                    { "label": "Congreso de Salud 2023", "href": "/congresos/congreso-2023" }
                ]
            },
            { "label": "Jornadas de Enfermería", "href": "/biblioteca?tag=jornadas-enfermeria" }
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
            { "label": "SADAM", "href": "/alianzas/sadam", "image": "/images/sponsors/sadam.jpg" },
            { "label": "CATM", "href": "/alianzas/catm", "image": "/images/sponsors/CATM.jpg" },
            { "label": "UAS", "href": "/alianzas/uas", "image": "/images/sponsors/cropped-logo-UAS-1.jpg" },
            { "label": "EPiHC", "href": "/alianzas/epihc", "image": "/images/sponsors/epihc-logo.jpg" },
            { "label": "SMIBA", "href": "/alianzas/smiba", "image": "/images/sponsors/smiba-1.jpg" },
            { "label": "UADE", "href": "/alianzas/uade", "image": "/images/sponsors/uade-1.jpg" },
            { "label": "UCA", "href": "/alianzas/uca", "image": "/images/sponsors/uca-1.jpg" }
        ]
    },
    {
        "label": "Normativas",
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
            { "label": "Revista Adecra+Cedim", "href": "/biblioteca?tag=revista-adecra" },
            { "label": "Revista VEA para Enfermería", "href": "/biblioteca?tag=revista-vea" },
            { "label": "Anuario", "href": "/gestiones" },
            { "label": "Manuales", "href": "/biblioteca?categoria=manuales" }
        ]
    },
    {
        "label": "Contacto",
        "href": "/contacto"
    }
]',
updated_at = datetime('now')
WHERE organization_id = 'org_adecra' AND location = 'header';
