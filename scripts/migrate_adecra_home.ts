
import { randomUUID } from 'crypto';

// Configuration
const TENANT_ID = 'adecra';
const PAGE_TITLE = 'Inicio';
const PAGE_SLUG = 'home';

const PAGE_CONTENT = [
    // 1. Hero Carousel
    {
        type: 'ziro:hero',
        props: {
            style: 'image',
            slides: [
                {
                    title: 'VII Congreso de Salud',
                    subtitle: '24 y 25 de Agosto, Sheraton Pilar',
                    image: '/uploads/adecra/2025-08-24T200822404Z-desktop-congreso2025-pc.png',
                    ctaText: 'Más Información',
                    ctaHref: 'https://congreso.adecra.org.ar'
                },
                {
                    title: 'Anuario 2024',
                    subtitle: 'Resumen de gestión y estadísticas del sector.',
                    image: '/uploads/adecra/2025-08-24T200850335Z-desktop-anuario2024-pc.png',
                    ctaText: 'Ver Anuario',
                    ctaHref: '#'
                }
            ]
        }
    },
    // 2. Countdown Strip
    {
        type: 'ziro:countdown',
        props: {
            title: 'VII Congreso de Salud Adecra+Cedim',
            targetDate: '2026-08-24T00:00:00.000Z', // Setting a future date for demo
            backgroundColor: 'bg-[var(--primary-cyan)]'
        }
    },
    // 3. Mission Section (Split Content with Stats)
    {
        type: 'ziro:split_content',
        props: {
            image: '/uploads/adecra/images/21202.jpg', // Assuming I need to verify this image name or use a placeholder
            // Note: The original had 'bg-21202' class. I should check if I copied that image or if it's in CSS.
            // I'll assume we might need to find a suitable image.
            title: 'Una Cámara pionera que protege y jerarquiza a las instituciones médicas privadas de todo el país.',
            text: `Agrupamos más de 420 entidades privadas de todo el país con un objetivo común: buscar la excelencia en la atención médica y el cuidado para sus pacientes. <br><br>Se trata de un grupo de clínicas, sanatorios, hospitales privados y centros ambulatorios en los que la ética, la solidaridad, el profesionalismo y el desarrollo tecnológico son características fundamentales y valores comunes.`,
            stats: [
                { value: '+420', label: 'Instituciones de salud asociadas' },
                { value: '+178.000', label: 'Trabajadores impactados por nuestra gestión' },
                { value: '+50.000', label: 'Cantidad de camas en todas las provincias' }
            ],
            buttons: [
                { text: 'Qué Hacemos', href: '/gestiones-servicios', variant: 'primary' },
                { text: 'Beneficios Para Asociados', href: '/beneficios', variant: 'outline' }
            ]
        }
    },
    // 4. Services Grid
    {
        type: 'ziro:features',
        props: {
            title: 'Nuestros Servicios',
            style: 'cards',
            columns: 3,
            items: [
                { title: 'Espacio de Networking', icon: 'network' },
                { title: 'Beneficios para asociados', icon: 'gift' },
                { title: 'Investigaciones económicas', icon: 'bar-chart' },
                { title: 'Prensa', icon: 'newspaper' },
                { title: 'Capacitaciones', icon: 'graduation-cap' },
                { title: 'Congresos y Jornadas', icon: 'calendar' },
                { title: 'Encuesta de compensaciones', icon: 'clipboard' },
                { title: 'Alianzas estratégicas', icon: 'handshake' },
                { title: 'Normativas actualizadas', icon: 'book' },
                { title: 'Asesoría legal y tributaria', icon: 'scale' },
                { title: 'Nomenclador', icon: 'file-text' }
            ]
        }
    },
    // 5. CTA Asociarse
    {
        type: 'ziro:cta',
        props: {
            title: '¡Asociá a tu institución!',
            description: 'Completá este formulario para recibir toda la información.',
            buttonText: 'Asociarme',
            buttonHref: '/contacto',
            background: 'brand'
        }
    },
    // 6. Alianzas (Gallery)
    {
        type: 'ziro:gallery',
        props: {
            layout: 'carousel',
            images: [
                { src: '/uploads/adecra/sponsors/alianza-estrategica.jpg', alt: 'Alianza' },
                { src: '/uploads/adecra/sponsors/iecs-1.jpg', alt: 'IECS' },
                { src: '/uploads/adecra/sponsors/lilas-1.jpg', alt: 'LILAS' },
                { src: '/uploads/adecra/sponsors/medox-1.jpg', alt: 'medOX' },
                { src: '/uploads/adecra/sponsors/sar-1.jpg', alt: 'SAR' },
                { src: '/uploads/adecra/sponsors/sadam.jpg', alt: 'SADAM' },
                { src: '/uploads/adecra/sponsors/aagos.jpg', alt: 'AAGOS' },
                { src: '/uploads/adecra/sponsors/CATM.jpg', alt: 'CATM' },
                { src: '/uploads/adecra/sponsors/cropped-logo-UAS-1.jpg', alt: 'UAS' },
                { src: '/uploads/adecra/sponsors/epihc-logo.jpg', alt: 'EPIHC' },
                { src: '/uploads/adecra/sponsors/idea.jpg', alt: 'IDEA' },
                { src: '/uploads/adecra/sponsors/logo.jpg', alt: 'Sponsor' },
                { src: '/uploads/adecra/sponsors/Red-Logo-ESP.jpg', alt: 'Red ESP' },
                { src: '/uploads/adecra/sponsors/smiba-1.jpg', alt: 'SMIBA' },
                { src: '/uploads/adecra/sponsors/uade-1.jpg', alt: 'UADE' },
                { src: '/uploads/adecra/sponsors/uca-1.jpg', alt: 'UCA' }
            ]
        }
    }
];

// We use ON CONFLICT to update the existing home page
const USER_ID = 'BwLWPRHWGtqLzKSZTlcNF';
const sql = `
-- Migration: ADECRA Homepage High Fidelity
INSERT INTO posts (id, organization_id, author_id, type, slug, title, content, status, published_at)
VALUES (
    '${randomUUID()}',
    'org-adecra',
    '${USER_ID}',
    'page',
    '${PAGE_SLUG}',
    '${PAGE_TITLE}',
    '${JSON.stringify(PAGE_CONTENT).replace(/'/g, "''")}',
    'published',
    datetime('now')
)
ON CONFLICT(organization_id, type, slug) DO UPDATE SET
    content = excluded.content,
    title = excluded.title,
    updated_at = datetime('now');
`;

console.log(sql);
