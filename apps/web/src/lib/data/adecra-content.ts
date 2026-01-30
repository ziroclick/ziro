
export interface Coordinator {
    name: string;
    institution?: string;
    image?: string;
}

export interface Video {
    title: string;
    url: string;
    thumbnail?: string;
}

export interface ExtraSection {
    type: 'tabs' | 'list' | 'whatsapp' | 'html';
    title?: string;
    data: any;
}

export interface PageContent {
    slug: string;
    type: 'comision' | 'alianza';
    title: string;
    seoDescription?: string;
    hero: {
        style: 'gradient' | 'image' | 'simple';
        gradient?: string; // css gradient
        image?: string;
        title?: string;
        breadcrumbs?: string;
    };
    intro?: {
        image?: string;
        text: string; // HTML
        responsible?: {
            title: string;
            name: string;
            email: string;
            image: string;
        }
    };
    coordinators?: Coordinator[];
    videos?: Video[];
    extraSections?: ExtraSection[];
}

export const adecraContent: PageContent[] = [
    // --- COMISIONES ---
    {
        slug: 'asuntos-legales',
        type: 'comision',
        title: 'Comisión de Asuntos Legales',
        seoDescription: 'Comisión de Asuntos Legales de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
            title: 'Asuntos Legales',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Asuntos Legales</b> es un espacio de trabajo colaborativo donde profesionales del derecho y representantes de instituciones de salud se reúnen mensualmente para abordar temas jurídicos relevantes del sector. Su objetivo es generar consensos, compartir experiencias y desarrollar estrategias legales que fortalezcan la gestión institucional y protejan los derechos de los prestadores de salud privada.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área Legal',
                email: 'legal@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'comunicacion',
        type: 'comision',
        title: 'Comisión de Comunicación',
        seoDescription: 'Comisión de Comunicación de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
            title: 'Comunicación',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Comunicación</b> es un espacio donde profesionales de comunicación institucional y marketing de salud se reúnen para compartir estrategias, herramientas y mejores prácticas en comunicación sanitaria. El objetivo es fortalecer la imagen institucional, mejorar la comunicación con pacientes y comunidad, y gestionar eficazmente la reputación de las organizaciones de salud.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de Comunicación',
                email: 'comunicacion@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'recursos-humanos',
        type: 'comision',
        title: 'Comisión de Recursos Humanos',
        seoDescription: 'Comisión de Recursos Humanos de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
            title: 'Recursos Humanos',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Recursos Humanos</b> es un espacio donde profesionales de gestión de personas en salud se reúnen para abordar desafíos de atracción, retención y desarrollo de talento. Se trabaja en temas de compensaciones, beneficios, clima laboral, capacitación, convenios colectivos y estrategias para fortalecer el capital humano en las instituciones de salud.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de RRHH',
                email: 'rrhh@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'prestadores-pami',
        type: 'comision',
        title: 'Comisión de Prestadores PAMI',
        seoDescription: 'Comisión de Prestadores PAMI de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            title: 'Prestadores PAMI',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Prestadores PAMI</b> es un espacio de trabajo colaborativo donde instituciones prestadoras de servicios al Instituto Nacional de Servicios Sociales para Jubilados y Pensionados se reúnen para abordar temas específicos de la relación contractual, facturación, auditoría y gestión de servicios para adultos mayores. El objetivo es mejorar la calidad de atención y optimizar la gestión administrativa.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de Relaciones Institucionales',
                email: 'institucional@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'salud-mental',
        type: 'comision',
        title: 'Comisión de Salud Mental',
        seoDescription: 'Comisión de Salud Mental de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
            title: 'Salud Mental',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Salud Mental</b> reúne a profesionales y directivos de servicios de salud mental para abordar desafíos específicos del sector. Se trabaja en temas de modelos de atención, desinstitucionalización, integración comunitaria, marco regulatorio de la Ley Nacional de Salud Mental, y desarrollo de estrategias para mejorar el acceso y la calidad de los servicios de salud mental.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de Salud Mental',
                email: 'saludmental@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'calidad-y-seguridad',
        type: 'comision',
        title: 'Comisión de Calidad y Seguridad del Paciente',
        seoDescription: 'Comisión de Calidad y Seguridad del Paciente',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
            title: 'Calidad y Seguridad del Paciente',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Calidad y Seguridad del Paciente</b> promueve la implementación de estándares de calidad y prácticas seguras en las instituciones de salud.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área Médica',
                email: 'medica@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'directores-medicos',
        type: 'comision',
        title: 'Comisión de Directores Médicos',
        seoDescription: 'Comisión de Directores Médicos de ADECRA + CEDIM',
        hero: {
            style: 'simple',
            gradient: 'linear-gradient(135deg, #9c2a8c 0%, #9c2a8c 100%)',
            title: 'Directores Médicos',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `En 2009, se conformó la <b>Comisión de Directores Médicos</b>, un espacio en el que un grupo de profesionales, líderes de instituciones y comprometidos con la gestión, se reúnen mensualmente con la finalidad de trabajar sobre normativas y procedimientos relativos a la función del Director y la actividad en general del establecimiento de salud.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Chantal de la Bouillerie',
                email: 'chantal@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: [
            { name: "Dra. Andrea Perot", institution: "CEMIC - CABA", image: "/images/2148829324.jpg" },
            { name: "Dra. Viviana Romero", institution: "Clínica del Valle - Comodoro Rivadavia", image: "/images/2149152535.jpg" },
            { name: "Dr. José Luis Leone", institution: "Clínica Bessone - Prov. Bs. As.", image: "/images/2149281072.jpg" },
            { name: "Dr. Roberto Martínez", institution: "Hospital Italiano de La Plata - Prov. Bs. As.", image: "/images/2149611193.jpg" }
        ],
        extraSections: [
            {
                type: 'whatsapp',
                title: 'Grupo WhatsApp',
                data: {
                    text: '136 directores médicos comparten alertas, protocolos, oportunidades y conectan con referentes nacionales en tiempo real.',
                    color: '#1ba3d8'
                }
            },
            {
                type: 'tabs',
                title: 'Actividades y reuniones',
                data: [
                    { id: '2025', label: '2025', content: ['• <b>Marzo:</b> taller estratégico...', '• <b>Abril:</b> conversatorio internacional...'] },
                    { id: '2024', label: '2024', content: ['• <b>Febrero:</b> actualización de protocolos...', '• <b>Abril:</b> mesa de trabajo...'] },
                ]
            }
        ]
    },
    {
        slug: 'clinicas-de-rehabilitacion',
        type: 'comision',
        title: 'Comisión de Clínicas de Rehabilitación',
        seoDescription: 'Comisión de Clínicas de Rehabilitación de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
            title: 'Clínicas de Rehabilitación',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Clínicas de Rehabilitación</b> reúne a profesionales y directivos de instituciones especializadas en rehabilitación física, neurológica y funcional. Este espacio de trabajo colaborativo aborda desafíos específicos del sector, comparte mejores prácticas y desarrolla estrategias para optimizar la calidad de atención y la gestión de servicios de rehabilitación.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de Comisiones',
                email: 'info@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'medicina-nuclear',
        type: 'comision',
        title: 'Comisión de Medicina Nuclear',
        seoDescription: 'Comisión de Medicina Nuclear de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
            title: 'Medicina Nuclear',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Medicina Nuclear</b> reúne a especialistas y directivos de servicios de medicina nuclear para abordar aspectos técnicos, regulatorios y de gestión específicos de esta especialidad. Se trabaja en temas de seguridad radiológica, actualización de nomencladores, acceso a radiofármacos y desarrollo de protocolos de calidad para diagnóstico y tratamiento.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área Técnica',
                email: 'tecnica@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },
    {
        slug: 'enfermeros-de-gestion',
        type: 'comision',
        title: 'Comisión de Enfermeros de Gestión',
        seoDescription: 'Comisión de Enfermeros de Gestión de ADECRA + CEDIM',
        hero: {
            style: 'gradient',
            gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
            title: 'Enfermeros de Gestión',
            breadcrumbs: 'Comisiones',
        },
        intro: {
            image: '/images/2149152536.jpg',
            text: `La <b>Comisión de Enfermeros de Gestión</b> es un espacio de encuentro para profesionales de enfermería que ocupan roles de liderazgo y gestión en instituciones de salud. Se reúnen mensualmente para abordar desafíos de gestión del cuidado, desarrollo profesional, calidad asistencial y fortalecimiento del rol de enfermería en la toma de decisiones institucionales.`,
            responsible: {
                title: 'Responsable por parte de ADECRA + CEDIM:',
                name: 'Área de Enfermería',
                email: 'enfermeria@adecra.org.ar',
                image: '/images/23013.jpg'
            }
        },
        coordinators: []
    },

    // --- ALIANZAS ---
    {
        slug: 'aagos',
        type: 'alianza',
        title: 'Alianza Estratégica para la Salud - SADAM',
        seoDescription: 'Alianza Estratégica para la Salud',
        hero: {
            style: 'image',
            image: '/images/sponsors/aagos.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">SADAM</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">Asociación Argentina de Auditoría y Gestión Sanitaria (SADAM)</p>
                 <p class="text-lg text-gray-600 leading-relaxed mb-8">Con el compromiso de seguir fortaleciendo a las instituciones de salud en todo el país, en 2023 establecimos una alianza estratégica con la Asociación Argentina de Auditoría y Gestión Sanitaria (SADAM) para lanzar el Curso de Facturación para Prestadores de Salud</p>
                <div class="mt-4">
                    <a href="http://www.sadamweb.com.ar" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar Sitio Web</a>
                </div>
            `,
        },
        videos: [
            { title: "Video de lanzamiento", url: "#", thumbnail: "" },
            { title: "Grabación del evento", url: "#", thumbnail: "" }
        ]
    },
    {
        slug: 'catm',
        type: 'alianza',
        title: 'Cámara Argentina de Turismo Médico (CATM)',
        seoDescription: 'Alianza con la Cámara Argentina de Turismo Médico',
        hero: {
            style: 'image',
            image: '/images/sponsors/cropped-logo-UAS-1.jpg', // Placeholder based on content, CATM image is inside body
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">Cámara Argentina de Turismo Médicos (CATM)</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    En julio 2023 firmamos un convenio de colaboración con la Cámara Argentina de Turismo Médico. El mismo pretende fortalecer el vínculo entre ambas cámaras con el fin de potenciar el desarrollo de las organizaciones de salud asociadas, la investigación, innovación, capacitación, evaluación y acreditación para la calidad de servicios.
                </p>
                <img src="/images/alianzas/catm.jpeg" alt="Firma CATM" class="w-[300px] mb-6 rounded shadow-sm">
                <a href="https://biblioteca.adecra.org.ar/wp-content/uploads/2024/01/Convenio-Marco-CATM-AdecraCedim.-pdf.pdf" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Ver convenio</a>
            `,
        },
        videos: []
    },
    {
        slug: 'uca',
        type: 'alianza',
        title: 'Universidad Católica Argentina (UCA)',
        seoDescription: 'Alianza con la UCA',
        hero: {
            style: 'image',
            image: '/images/sponsors/uca-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">UNIVERSIDAD CATÓLICA ARGENTINA (UCA)</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Desde hace más de 10 años, Adecra+Cedim y la Universidad Católica Argentina (UCA) trabajan juntas en la capacitación de los profesionales de la salud de la Argentina.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Entre las actividades más destacadas se encuentran las jornadas de enfermería y la Diplomatura en Dirección en Establecimientos de Salud.
                </p>
                <a href="https://www.uca.edu.ar/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
            `,
        },
        videos: []
    },
    {
        slug: 'uade',
        type: 'alianza',
        title: 'Universidad Argentina de la Empresa (UADE)',
        seoDescription: 'Alianza con la UADE',
        hero: {
            style: 'image',
            image: '/images/sponsors/uade-1.jpg', // Guessed path based on others
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">UNIVERSIDAD ARGENTINA DE LA EMPRESA (UADE)</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Convenio de colaboración académica para la realización de actividades de capacitación conjunta.
                </p>
                <a href="https://www.uade.edu.ar/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
            `,
        },
        videos: []
    },
    {
        slug: 'uas',
        type: 'alianza',
        title: 'Unión Argentina de Salud (UAS)',
        seoDescription: 'Alianza con la UAS',
        hero: {
            style: 'image',
            image: '/images/sponsors/cropped-logo-UAS-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">UNIÓN ARGENTINA DE SALUD (UAS)</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Confederación que nuclea a la mayoría de las organizaciones de medicina privada del país.
                </p>
                <a href="https://www.uas.org.ar/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
            `,
        },
        videos: []
    },
    {
        slug: 'itaes',
        type: 'alianza',
        title: 'ITAES',
        seoDescription: 'Alianza con ITAES',
        hero: {
            style: 'image',
            image: '/images/sponsors/itaes-1.jpg', // Guessed
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">ITAES</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Instituto Técnico para la Acreditación de Establecimientos de Salud.
                </p>
                <a href="http://www.itaes.org.ar/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
            `,
        },
        videos: []
    },
    {
        slug: 'lilas',
        type: 'alianza',
        title: 'Liga Ibero Latinoamericana de Salud (LILAS)',
        seoDescription: 'Alianza internacional con LILAS',
        hero: {
            style: 'image',
            image: '/images/sponsors/lilas-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">LILAS – LIGA IBERO LATINOAMERICANA DE SALUD</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    En 2016, la Asociación de Clínicas Sanatorios y Hospitales Privados de la República Argentina (ADECRA), la Asociación Colombiana de Hospitales y Clínicas (ACHC), la Asociación Nacional de Hospitales Privados de Brasil (ANAPH) y el Consorcio Mexicano de Hospitales (CMH) firmaron un acuerdo que tiene por objetivo promover la cooperación entre dichas organizaciones.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    El trabajo en conjunto permite brindar un mejor servicio a los profesionales y a las entidades públicas y privadas que integran el Sistema de Salud de sus respectivos países.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    <b>Organizaciones integrantes:</b><br>
                    • ADECRA (Argentina)<br>
                    • ACHC - achc.org.co (Colombia)<br>
                    • ANAPH - anahp.com.br (Brasil)<br>
                    • CMH - cmhac.com (México)
                </p>
            `,
        },
        videos: []
    },
    {
        slug: 'medox',
        type: 'alianza',
        title: 'MedOX - Plataforma de Compras',
        seoDescription: 'Alianza con MedOX - Plataforma innovadora de compras para el sector salud',
        hero: {
            style: 'image',
            image: '/images/sponsors/medox-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">MEDOX</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    MedOX es la más innovadora plataforma de compras para el sector salud. A través de soluciones avanzadas, facilita la transparencia y eficiencia en los procesos de adquisición de insumos. Con una interfaz intuitiva y herramientas basadas en inteligencia artificial, MedOX permite a las instituciones de salud optimizar sus recursos y asegurar un abastecimiento eficiente y seguro.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Es accesible para instituciones de cualquier tamaño y especialidad, garantizando una mejor gestión de suministros y apoyando la excelencia en la atención sanitaria.
                </p>
                <div class="mt-4">
                    <a href="https://www.medox.ai/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
                </div>
            `,
        },
        videos: []
    },
    {
        slug: 'epihc',
        type: 'alianza',
        title: 'EPiHC - Principios Éticos de Atención de Salud',
        seoDescription: 'Alianza con EPiHC - IFC y Banco Mundial',
        hero: {
            style: 'image',
            image: '/images/sponsors/epihc-logo.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">EPiHC (Principios Éticos de la Atención de la Salud)</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    EPiHC es una iniciativa de la Corporación Financiera Internacional (IFC) y el Banco Mundial, establecida en 2019. Se trata de una "campaña de acción colectiva, sin costo", que trabaja sobre la base de "10 principios compartidos", los cuales promueven la toma de decisiones y el comportamiento éticos para la construcción de sistemas de salud transparentes y resilientes.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Adecra+Cedim es aliado en Argentina y, en este marco, EPiHC pone a disposición de sus miembros talleres frecuentes, boletines y una biblioteca abierta con numerosas guías y documentos basados en evidencia.
                </p>
                <div class="mt-4">
                    <a href="https://www.epihc.org" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
                </div>
            `,
        },
        videos: []
    },
    {
        slug: 'iecs',
        type: 'alianza',
        title: 'Instituto de Efectividad Clínica y Sanitaria (IECS)',
        seoDescription: 'Alianza con IECS para mejora colaborativa',
        hero: {
            style: 'image',
            image: '/images/sponsors/iecs-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">INSTITUTO DE EFECTIVIDAD CLÍNICA Y SANITARIA</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Desde 2017 Adecra+Cedim y el Instituto de Efectividad Clínica y Sanitaria (IECS) trabajan en conjunto con el objetivo de contribuir a la mejora del servicio de salud privada de la Argentina.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Más allá de participar en eventos y cursos, el IECS y Adecra+Cedim tienen como principal recurso la experiencia colaborativa entre instituciones. Mediante un aprendizaje cruzado y espacios para compartir, se implementan mejoras en base a casos de éxito.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    <b>Colaborativas realizadas:</b><br>
                    • Reducción de tiempos de internación (2017-2018)<br>
                    • Lesiones por Presión Cero (2018-2019)
                </p>
            `,
        },
        videos: []
    },
    {
        slug: 'smiba',
        type: 'alianza',
        title: 'Sociedad de Medicina Interna de Buenos Aires (SMIBA)',
        seoDescription: 'Alianza con SMIBA',
        hero: {
            style: 'image',
            image: '/images/sponsors/smiba-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">SOCIEDAD DE MEDICINA INTERNA DE BUENOS AIRES</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Desde 2018 Adecra y la Sociedad de Medicina Interna de Buenos Aires (SMIBA) llevan adelante un convenio de colaboración y participación de intercambio de conocimientos, experiencias y recursos en el campo de la docencia, formación e investigación.
                </p>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    El objetivo es desarrollar el nivel académico de sus respectivos socios y profesionales, así como el nivel de vida de la comunidad.
                </p>
                <div class="mt-4">
                    <a href="https://www.smiba.org.ar/" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Visitar sitio web</a>
                </div>
            `,
        },
        videos: []
    },
    {
        slug: 'sar',
        type: 'alianza',
        title: 'Sociedad Argentina de Radiología (SAR)',
        seoDescription: 'Alianza con SAR',
        hero: {
            style: 'image',
            image: '/images/sponsors/sar-1.jpg',
            title: '',
            breadcrumbs: 'Alianzas'
        },
        intro: {
            text: `
                <h2 class="text-3xl font-bold text-gray-800 mb-8">SOCIEDAD ARGENTINA DE RADIOLOGÍA</h2>
                <p class="text-lg text-gray-600 leading-relaxed mb-8">
                    Convenio Marco de Cooperación Institucional y Académico entre Adecra-Cedim y SAR para el fortalecimiento de la especialidad y la formación continua de profesionales.
                </p>
                <div class="mt-4">
                    <a href="/archivos/Convenio-de-cooperacion-ADECRA-CEDIM-SAR-final.pdf" target="_blank" class="inline-block px-6 py-2 bg-[var(--primary-cyan)] text-white rounded-full font-semibold hover:bg-cyan-600 transition-colors">Descargar Convenio</a>
                </div>
            `,
        },
        videos: []
    }
];

export function getPageContent(slug: string): PageContent | undefined {
    return adecraContent.find(p => p.slug === slug);
}
