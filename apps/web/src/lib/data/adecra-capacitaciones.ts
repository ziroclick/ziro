// Capacitaciones data for ADECRA

export interface Capacitacion {
    slug: string;
    title: string;
    seoDescription: string;
    heroImage: string;
    videoUrl?: string;
    intro: string;
    info: {
        modalidad: string;
        dias: string;
        horarios: string;
        cargaHoraria: string;
        estrategia: string;
        requisitos: string;
    };
    directores: Array<{ name: string; institution: string }>;
    aranceles: {
        matricula: string;
        cuotas: string;
        descuento?: string;
    };
    temario: string;
    docentesPrincipales?: string[];
    coordinadores?: string[];
    contactEmail: string;
}

export const capacitaciones: Capacitacion[] = [
    {
        slug: 'diplomatura-en-direccion-de-establecimientos-de-salud',
        title: 'Diplomatura en Dirección de Establecimientos de Salud',
        seoDescription: 'Formación dirigida a profesionales con cargos de gestión en instituciones de salud',
        heroImage: '/images/2265.jpg',
        videoUrl: 'https://www.youtube.com/embed/hado9IxkUsE',
        intro: `La conducción de las empresas de salud ha quedado durante tiempo enclaustrada en un "limbo intuitivo" de alcances, competencias, responsabilidades y aspectos formativos.
        
La naturaleza de los servicios médicos complejos requiere, además de dotes naturales y formaciones voluntarias, definiciones y herramientas acordes a la forma de funcionamiento de los servicios de salud en esta primera parte del siglo XXI en la región.

Este programa brinda a los profesionales con cargos de gestión, y a quienes cuenten con interés potencial para la tarea, un programa formativo para la conducción basado en la experiencia de terreno y conocimiento de quienes integran la Comisión de Dirección Médica de Adecra+Cedim.`,
        info: {
            modalidad: 'Online',
            dias: 'Viernes - 16 encuentros',
            horarios: 'De 9 a 12.30 hs.',
            cargaHoraria: '400 hs.',
            estrategia: 'Método del caso',
            requisitos: 'Formulario de inscripción y CV'
        },
        directores: [
            { name: 'Ignacio Veltri', institution: 'Clínica Pasteur (Neuquén)' },
            { name: 'Alberto Alves de Lima', institution: 'Instituto Cardiovascular de Buenos Aires (CABA)' },
            { name: 'Alejandro Ciancio', institution: 'Clínica San Camilo (CABA)' }
        ],
        aranceles: {
            matricula: '$315.000 | u$s 300',
            cuotas: '7 cuotas de $175.000 | u$s 160 (abril a octubre)',
            descuento: 'Socios ADECRA+CEDIM y egresados UCA: 15% de descuento'
        },
        temario: 'Conducción hospitalaria, internación, desarrollo y gestión de la estrategia, innovación y transformación digital, calidad institucional, seguridad del paciente, aspectos legales, gestión del capital humano, conflicto y negociación, comunicación, cuadro de mando integral, servicios de diagnóstico y soporte, gestión económica financiera.',
        docentesPrincipales: [
            'Gerardo Bozovich (IADT, CABA)', 'Gustavo Petroni (Grupo Gamma, Rosario)',
            'Alfredo Vidal (I-Trials)', 'Demetrio Thalasselis (Leben Salud, Neuquén)',
            'María Cristina Ferrari (UCA)', 'Leonardo Garfi (Hospital Italiano de Buenos Aires)',
            'Fabián Vitolo (Noble Compañía de Seguros)', 'Ezequiel García Elorrio (IECS)',
            'Roberto Dupuy De Lôme (Sanatorio Mater Dei)', 'Andrés Toti (Adecra + Cedim)'
        ],
        coordinadores: [
            'Viviana Romero (Clínica Del Valle, Chubut)',
            'Daniel Pérez (Adecra + Cedim)',
            'Ricardo Salvador (Clínica Santa Isabel, CABA)'
        ],
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'curso-de-posgrado-gestion-de-jefaturas-en-areas-de-enfermeria',
        title: 'Curso de Posgrado: Gestión de Jefaturas en Áreas de Enfermería',
        seoDescription: 'Curso de posgrado para jefes y supervisores de enfermería',
        heroImage: '/images/2149152535.jpg',
        intro: 'Programa de formación especializado para profesionales de enfermería que ocupan o aspiran a ocupar cargos de jefatura y supervisión en instituciones de salud.',
        info: {
            modalidad: 'Presencial',
            dias: '8 encuentros',
            horarios: 'A confirmar',
            cargaHoraria: '120 hs.',
            estrategia: 'Clases teórico-prácticas',
            requisitos: 'Título de enfermería'
        },
        directores: [
            { name: 'Coordinador Académico', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Liderazgo en enfermería, gestión de equipos, indicadores de calidad, seguridad del paciente, administración de recursos, comunicación efectiva.',
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'diplomatura-gestion-digital-en-instituciones-de-salud',
        title: 'Diplomatura en Gestión Digital en Instituciones de Salud',
        seoDescription: 'Transformación digital para el sector salud',
        heroImage: '/images/2149281072.jpg',
        intro: 'Programa integral de transformación digital orientado a profesionales que buscan liderar la innovación tecnológica en instituciones de salud.',
        info: {
            modalidad: 'Virtual',
            dias: '6 módulos',
            horarios: 'Flexible',
            cargaHoraria: '80 hs.',
            estrategia: 'Casos prácticos y proyectos',
            requisitos: 'Profesionales del sector salud'
        },
        directores: [
            { name: 'Director Académico', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Historia clínica electrónica, telemedicina, ciberseguridad en salud, inteligencia artificial, interoperabilidad, gestión del cambio tecnológico.',
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'curso-de-facturacion-para-los-prestadores-de-salud',
        title: 'Curso de Facturación para Prestadores de Salud',
        seoDescription: 'Formación en facturación y gestión administrativa para el sector salud',
        heroImage: '/images/2148829324.jpg',
        intro: 'Curso práctico orientado a profesionales administrativos y de facturación de instituciones de salud, con enfoque en nomencladores, convenios y gestión de cobranzas.',
        info: {
            modalidad: 'Híbrida',
            dias: '10 módulos',
            horarios: 'A confirmar',
            cargaHoraria: '60 hs.',
            estrategia: 'Práctica intensiva',
            requisitos: 'Personal administrativo de salud'
        },
        directores: [
            { name: 'Coordinador', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Nomencladores, obras sociales y prepagas, PMO, facturación electrónica, débitos y rechazos, gestión de cobranzas.',
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'curso-de-nivelacion-matematica-y-estadistica-para-gestion-de-enfermeria',
        title: 'Curso de Nivelación: Matemática y Estadística para Gestión en Enfermería',
        seoDescription: 'Curso de nivelación en matemática y estadística para enfermería',
        heroImage: '/images/23013.jpg',
        intro: 'Curso de nivelación diseñado para profesionales de enfermería que necesitan fortalecer sus competencias en matemática y estadística aplicada a la gestión.',
        info: {
            modalidad: 'Presencial',
            dias: '9 módulos',
            horarios: 'A confirmar',
            cargaHoraria: '40 hs.',
            estrategia: 'Ejercicios prácticos',
            requisitos: 'Profesionales de enfermería'
        },
        directores: [
            { name: 'Coordinador', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Aritmética básica, proporciones, estadística descriptiva, indicadores, análisis de datos, interpretación de gráficos.',
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'especialidad-en-direccion-medica',
        title: 'Especialidad en Dirección Médica',
        seoDescription: 'Especialización para directores médicos de instituciones de salud',
        heroImage: '/images/2265.jpg',
        intro: 'Programa de especialización avanzada para médicos que ocupan o aspiran a posiciones de dirección en instituciones de salud.',
        info: {
            modalidad: 'Híbrida',
            dias: 'A confirmar',
            horarios: 'A confirmar',
            cargaHoraria: '200 hs.',
            estrategia: 'Método del caso',
            requisitos: 'Médicos en posiciones de gestión'
        },
        directores: [
            { name: 'Director Académico', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Liderazgo médico, gestión de servicios, calidad asistencial, acreditación, normativas, gestión de crisis.',
        contactEmail: 'catalina@adecra.org.ar'
    },
    {
        slug: 'gestion-del-capital-humano-en-instituciones-de-salud',
        title: 'Gestión del Capital Humano en Instituciones de Salud',
        seoDescription: 'Formación en recursos humanos para el sector salud',
        heroImage: '/images/2149281072.jpg',
        intro: 'Programa orientado a profesionales de recursos humanos y directivos que gestionan equipos en instituciones de salud.',
        info: {
            modalidad: 'Virtual',
            dias: 'A confirmar',
            horarios: 'Flexible',
            cargaHoraria: '80 hs.',
            estrategia: 'Casos prácticos',
            requisitos: 'Profesionales de RRHH o directivos'
        },
        directores: [
            { name: 'Coordinador', institution: 'ADECRA + CEDIM' }
        ],
        aranceles: {
            matricula: 'Consultar',
            cuotas: 'Plan de financiación disponible'
        },
        temario: 'Selección de personal, convenios colectivos, clima laboral, desarrollo de talento, evaluación de desempeño, negociación.',
        contactEmail: 'catalina@adecra.org.ar'
    }
];

export function getCapacitacion(slug: string): Capacitacion | undefined {
    return capacitaciones.find(c => c.slug === slug);
}
