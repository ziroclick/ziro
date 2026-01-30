// Vertical Demo Data - Version 2
// Generated: 2024-12-22
// Iteration: v2 - Rich content with testimonials, team, stats, social links

import type { VerticalId } from './verticals';

export const DEMO_VERSION = 'v2';

// ============================================================================
// CATEGORY COLOR SCHEMES
// ============================================================================
export const CATEGORY_COLORS: Record<string, { primary: string; accent: string; bg: string; gradient: string }> = {
    food: { primary: '#e85d04', accent: '#faa307', bg: '#fef3e2', gradient: 'linear-gradient(135deg, #e85d04, #faa307)' },
    hospitality: { primary: '#7209b7', accent: '#b5179e', bg: '#f8e8ff', gradient: 'linear-gradient(135deg, #7209b7, #b5179e)' },
    health: { primary: '#06d6a0', accent: '#1b9aaa', bg: '#e8fef6', gradient: 'linear-gradient(135deg, #06d6a0, #1b9aaa)' },
    professional: { primary: '#3a86ff', accent: '#4361ee', bg: '#e8f1ff', gradient: 'linear-gradient(135deg, #3a86ff, #4361ee)' },
    retail: { primary: '#f72585', accent: '#b5179e', bg: '#ffe8f3', gradient: 'linear-gradient(135deg, #f72585, #b5179e)' },
    education: { primary: '#7209b7', accent: '#560bad', bg: '#f0e5ff', gradient: 'linear-gradient(135deg, #7209b7, #560bad)' },
    realestate: { primary: '#118ab2', accent: '#06d6a0', bg: '#e5f6ff', gradient: 'linear-gradient(135deg, #118ab2, #06d6a0)' },
    events: { primary: '#ff006e', accent: '#fb5607', bg: '#ffe5f0', gradient: 'linear-gradient(135deg, #ff006e, #fb5607)' },
    automotive: { primary: '#2d3436', accent: '#636e72', bg: '#f5f5f5', gradient: 'linear-gradient(135deg, #2d3436, #636e72)' },
    pets: { primary: '#00b4d8', accent: '#0077b6', bg: '#e5faff', gradient: 'linear-gradient(135deg, #00b4d8, #0077b6)' },
    tech: { primary: '#3a0ca3', accent: '#7209b7', bg: '#f0e8ff', gradient: 'linear-gradient(135deg, #3a0ca3, #7209b7)' },
    nonprofit: { primary: '#06d6a0', accent: '#118ab2', bg: '#e8fff6', gradient: 'linear-gradient(135deg, #06d6a0, #118ab2)' },
    sports: { primary: '#ff6b6b', accent: '#4ecdc4', bg: '#fff0f0', gradient: 'linear-gradient(135deg, #ff6b6b, #4ecdc4)' },
    creative: { primary: '#9d4edd', accent: '#5a189a', bg: '#f8e8ff', gradient: 'linear-gradient(135deg, #9d4edd, #5a189a)' },
    homeservices: { primary: '#2d9cdb', accent: '#27ae60', bg: '#e8f4ff', gradient: 'linear-gradient(135deg, #2d9cdb, #27ae60)' },
    beauty: { primary: '#e91e63', accent: '#ff4081', bg: '#ffe8f0', gradient: 'linear-gradient(135deg, #e91e63, #ff4081)' },
    family: { primary: '#26a69a', accent: '#00897b', bg: '#e8f5f3', gradient: 'linear-gradient(135deg, #26a69a, #00897b)' },
    media: { primary: '#673ab7', accent: '#9c27b0', bg: '#f3e8ff', gradient: 'linear-gradient(135deg, #673ab7, #9c27b0)' },
    logistics: { primary: '#455a64', accent: '#607d8b', bg: '#f0f0f0', gradient: 'linear-gradient(135deg, #455a64, #607d8b)' },
    gaming: { primary: '#9c27b0', accent: '#e91e63', bg: '#f5e8ff', gradient: 'linear-gradient(135deg, #9c27b0, #e91e63)' },
    crafts: { primary: '#8d6e63', accent: '#795548', bg: '#f5f0eb', gradient: 'linear-gradient(135deg, #8d6e63, #795548)' },
    foodservice: { primary: '#d84315', accent: '#ff5722', bg: '#ffeee8', gradient: 'linear-gradient(135deg, #d84315, #ff5722)' },
    travel: { primary: '#0097a7', accent: '#00bcd4', bg: '#e0f7fa', gradient: 'linear-gradient(135deg, #0097a7, #00bcd4)' },
};

// ============================================================================
// CATEGORY IMAGES (Curated Unsplash)
// ============================================================================
export const CATEGORY_IMAGES: Record<string, string[]> = {
    food: [
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
        'https://images.unsplash.com/photo-1493770348161-369560ae357d?w=800&q=80',
        'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&q=80',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    ],
    hospitality: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
    ],
    health: [
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80',
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80',
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80',
        'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=80',
    ],
    professional: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80',
        'https://images.unsplash.com/photo-1553028826-f4804a6dba3b?w=800&q=80',
        'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
    ],
    retail: [
        'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80',
        'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&q=80',
        'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&q=80',
        'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&q=80',
    ],
    education: [
        'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
        'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80',
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80',
        'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80',
    ],
    realestate: [
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80',
        'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
        'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80',
    ],
    events: [
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
        'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=800&q=80',
        'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80',
    ],
    automotive: [
        'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=800&q=80',
        'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?w=800&q=80',
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80',
        'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&q=80',
    ],
    pets: [
        'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=800&q=80',
        'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80',
        'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=800&q=80',
        'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80',
    ],
    tech: [
        'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
        'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&q=80',
    ],
    nonprofit: [
        'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&q=80',
        'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80',
        'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&q=80',
        'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80',
    ],
    sports: [
        'https://images.unsplash.com/photo-1461896836934- voices?w=800&q=80',
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80',
        'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&q=80',
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80',
    ],
    creative: [
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80',
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80',
        'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&q=80',
        'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80',
    ],
    homeservices: [
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
        'https://images.unsplash.com/photo-1585704032915-c3400305c93c?w=800&q=80',
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80',
    ],
    beauty: [
        'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80',
        'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80',
        'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&q=80',
        'https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=800&q=80',
    ],
    family: [
        'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80',
        'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=800&q=80',
        'https://images.unsplash.com/photo-1544776193-352d25ca82cd?w=800&q=80',
        'https://images.unsplash.com/photo-1540479859555-17af45c78602?w=800&q=80',
    ],
    media: [
        'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&q=80',
        'https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=800&q=80',
        'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80',
        'https://images.unsplash.com/photo-1598387993441-a364f854c3e1?w=800&q=80',
    ],
    logistics: [
        'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
        'https://images.unsplash.com/photo-1553413077-190dd305871c?w=800&q=80',
        'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=80',
        'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80',
    ],
    gaming: [
        'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80',
        'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80',
        'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80',
        'https://images.unsplash.com/photo-1493711662062-fa541f7f3d24?w=800&q=80',
    ],
    crafts: [
        'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
        'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80',
        'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=800&q=80',
    ],
    foodservice: [
        'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80',
        'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
        'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&q=80',
        'https://images.unsplash.com/photo-1504753793650-d4a2b783c15e?w=800&q=80',
    ],
    travel: [
        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80',
        'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    ],
    default: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&q=80',
        'https://images.unsplash.com/photo-1553028826-f4804a6dba3b?w=800&q=80',
    ],
};

// ============================================================================
// BUSINESS NAMES (Spanish)
// ============================================================================
const BUSINESS_NAMES: Record<string, string[]> = {
    food: ['La Cocina del Chef', 'Sabor & Tradición', 'Harvest Table', 'El Jardín Gourmet', 'Mesa Bonita'],
    hospitality: ['Hotel Aurora', 'Casa del Sol', 'Refugio Sereno', 'Villa Paraíso', 'Oasis Hotel'],
    health: ['Centro Vital', 'Clínica Bienestar', 'Equilibrio Total', 'Vida Sana', 'Salud Integral'],
    professional: ['Grupo Apex', 'Consultores Prime', 'Estrategia 360', 'Soluciones Elite', 'Asesores Pro'],
    retail: ['La Colección', 'Moda Urbana', 'Boutique Selecta', 'Estilo & Diseño', 'Tendencias'],
    education: ['Academia Lumina', 'Instituto Avanza', 'Centro Saber', 'Escuela Progreso', 'Aula Viva'],
    realestate: ['Inmobiliaria Premium', 'Propiedades Elite', 'Casa Ideal', 'Inversiones Sol', 'Hogares Pro'],
    events: ['Momentos Únicos', 'Grandes Eventos', 'Celebra Con Estilo', 'Eventos Premium', 'Fiesta Total'],
    automotive: ['Taller Experto', 'Centro Automotriz', 'Mecánica Pro', 'Auto Service', 'Motor Elite'],
    pets: ['Clínica Amigos', 'Vet Care Plus', 'Centro Mascota', 'Huellitas Sanas', 'Patitas Felices'],
    tech: ['Nexus Digital', 'Sistemas Nova', 'Tech Solutions', 'Innovación Tech', 'Digital Pro'],
    nonprofit: ['Fundación Esperanza', 'Manos Unidas', 'Causa Justa', 'Acción Solidaria', 'Juntos Podemos'],
    sports: ['Club Activo', 'Centro Deportivo', 'Arena Fitness', 'Team Pro', 'Atletas Unidos'],
    creative: ['Galería Artis', 'Espacio Creativo', 'Studio Visión', 'Arte Libre', 'Canvas Studio'],
    homeservices: ['Servicios Hogar Pro', 'Soluciones Casa', 'Manitas Express', 'Hogar Seguro', 'Casa Perfecta'],
    beauty: ['Belleza Única', 'Estilo & Glamour', 'Salón Elite', 'Studio Beauty', 'Glow Up'],
    family: ['Centro Familiar', 'Cuidado Integral', 'Niños Felices', 'Hogar Dulce', 'Familia Unida'],
    media: ['Producción Visual Pro', 'Media Studio', 'Creativa Films', 'Audio Pro', 'Vision Media'],
    logistics: ['Transporte Rápido', 'Logística Pro', 'Flota Express', 'Cargas Seguras', 'Envíos Plus'],
    gaming: ['Zona Gamer', 'Arcade Central', 'Play Zone', 'Gaming Hub', 'Level Up'],
    crafts: ['Artesanías del Sol', 'Manos Creativas', 'Taller Artesano', 'Arte Manual', 'Creaciones Únicas'],
    foodservice: ['Viñedos del Valle', 'Cervecería Artesanal', 'Café Origen', 'Bodega Premium', 'Sabores Selectos'],
    travel: ['Viajes Soñados', 'Destinos Únicos', 'Aventura Tours', 'Exploradores Plus', 'Mundo Viajes'],
    default: ['Tu Negocio Pro', 'Servicios Profesionales', 'Calidad Garantizada', 'Expertos Unidos', 'Soluciones Total'],
};

// ============================================================================
// TAGLINES (Non-transactional, catalog-focused)
// ============================================================================
const TAGLINES: Record<string, string[]> = {
    food: ['Sabores auténticos, momentos inolvidables', 'Donde cada plato cuenta una historia', 'Tradición y pasión en cada bocado'],
    hospitality: ['Tu hogar lejos de casa', 'Experiencias que perduran', 'Donde los sueños descansan'],
    health: ['Tu bienestar es nuestra prioridad', 'Cuidando de ti, cada día', 'Expertos comprometidos con tu salud'],
    professional: ['Excelencia en cada proyecto', 'Tu socio estratégico de confianza', 'Transformando desafíos en éxitos'],
    retail: ['Descubre nuestra nueva colección', 'Estilo que te define', 'Calidad que puedes sentir'],
    education: ['Aprende, crece, transforma', 'Tu futuro comienza hoy', 'Donde el conocimiento cobra vida'],
    realestate: ['Encuentra tu lugar ideal', 'Propiedades que inspiran', 'Hacemos realidad tu hogar soñado'],
    events: ['Creamos momentos mágicos', 'Memorias que duran toda la vida', 'Tu celebración, nuestra pasión'],
    automotive: ['Tu vehículo en las mejores manos', 'Expertos en lo que hacemos', 'Confianza sobre ruedas'],
    pets: ['Cuidamos a quien más quieres', 'Amor y cuidado para tu mascota', 'Bienestar animal garantizado'],
    tech: ['Innovación que impulsa tu negocio', 'Tecnología a tu alcance', 'Soluciones digitales del futuro'],
    nonprofit: ['Juntos hacemos la diferencia', 'Por un mundo más justo', 'Tu ayuda transforma vidas'],
    sports: ['Supera tus límites cada día', 'Donde los campeones se forjan', 'Pasión por el deporte'],
    creative: ['Arte que inspira y conecta', 'Creatividad sin fronteras', 'Donde nace la inspiración'],
    homeservices: ['Soluciones profesionales para tu hogar', 'Tu casa, nuestra prioridad', 'Confianza en cada servicio'],
    beauty: ['Realza tu belleza natural', 'Tu mejor versión te espera', 'Donde la belleza florece'],
    family: ['Cuidando lo que más importa', 'Tu familia, nuestra misión', 'Amor y dedicación en cada momento'],
    media: ['Historias que conectan y emocionan', 'Producción de clase mundial', 'Creatividad audiovisual'],
    logistics: ['Tu carga, nuestra responsabilidad', 'Eficiencia en cada entrega', 'Logística de confianza'],
    gaming: ['Donde la diversión nunca termina', 'Tu espacio gaming favorito', 'Juega, compite, gana'],
    crafts: ['Hecho a mano, hecho con amor', 'Piezas únicas para ti', 'Artesanía con alma'],
    foodservice: ['Tradición y calidad en cada sorbo', 'Experiencias gastronómicas únicas', 'Sabores que cautivan'],
    travel: ['Descubre el mundo con nosotros', 'Aventuras que transforman', 'Viaja, explora, vive'],
    default: ['Calidad y compromiso garantizados', 'Excelencia en todo lo que hacemos', 'Tu satisfacción es nuestra meta'],
};

// ============================================================================
// EXTENDED FEATURES (5 per category, non-transactional)
// ============================================================================
const FEATURES: Record<string, Array<{ title: string; description: string; icon: string }>> = {
    food: [
        { title: 'Menú Digital', description: 'Explora nuestra carta completa con fotos de cada plato.', icon: '📋' },
        { title: 'Reservaciones', description: 'Organiza tu visita contactándonos por WhatsApp.', icon: '📅' },
        { title: 'Delivery Apps', description: 'Encuéntranos en Uber Eats, Rappi y más.', icon: '🛵' },
        { title: 'Eventos Privados', description: 'Espacios disponibles para celebraciones especiales.', icon: '🎉' },
        { title: 'Chef de Temporada', description: 'Descubre nuestras creaciones de temporada.', icon: '👨‍🍳' },
    ],
    hospitality: [
        { title: 'Habitaciones', description: 'Conoce nuestras opciones de alojamiento.', icon: '🛏️' },
        { title: 'Ubicación Privilegiada', description: 'En el corazón de la ciudad, cerca de todo.', icon: '📍' },
        { title: 'Experiencias Locales', description: 'Tours y actividades recomendadas.', icon: '🗺️' },
        { title: 'Amenidades Premium', description: 'Spa, gimnasio, piscina y más.', icon: '✨' },
        { title: 'Concierge 24/7', description: 'Asistencia personalizada en todo momento.', icon: '🛎️' },
    ],
    health: [
        { title: 'Especialidades', description: 'Consulta nuestra lista completa de servicios.', icon: '⚕️' },
        { title: 'Agenda tu Cita', description: 'Contáctanos para programar tu visita.', icon: '📅' },
        { title: 'Protocolos de Seguridad', description: 'Higiene y seguridad garantizadas.', icon: '🛡️' },
        { title: 'Equipo Médico', description: 'Profesionales certificados y con experiencia.', icon: '👨‍⚕️' },
        { title: 'Tecnología Avanzada', description: 'Equipamiento de última generación.', icon: '🔬' },
    ],
    retail: [
        { title: 'Catálogo Virtual', description: 'Explora nuestros productos destacados.', icon: '🛍️' },
        { title: 'Nueva Temporada', description: 'Descubre las últimas tendencias.', icon: '✨' },
        { title: 'Tienda Física', description: 'Visítanos y pruébate lo que te gusta.', icon: '🏪' },
        { title: 'Asesoría de Estilo', description: 'Nuestros expertos te ayudan a elegir.', icon: '👗' },
        { title: 'Colecciones Exclusivas', description: 'Piezas únicas y limitadas.', icon: '💎' },
    ],
    professional: [
        { title: 'Servicios', description: 'Soluciones profesionales para tu empresa.', icon: '💼' },
        { title: 'Portfolio', description: 'Casos de éxito y proyectos realizados.', icon: '📂' },
        { title: 'Consulta Inicial', description: 'Agenda una reunión de diagnóstico.', icon: '🤝' },
        { title: 'Metodología Probada', description: 'Procesos eficientes y resultados medibles.', icon: '📊' },
        { title: 'Soporte Continuo', description: 'Acompañamiento post-proyecto.', icon: '🔄' },
    ],
    education: [
        { title: 'Programas', description: 'Cursos y certificaciones disponibles.', icon: '📚' },
        { title: 'Cuerpo Docente', description: 'Conoce a nuestros profesores expertos.', icon: '👨‍🏫' },
        { title: 'Inscripciones', description: 'Contáctanos para más información.', icon: '✏️' },
        { title: 'Modalidades', description: 'Presencial, online e híbrido.', icon: '💻' },
        { title: 'Certificaciones', description: 'Validez oficial y reconocimiento.', icon: '🎓' },
    ],
    realestate: [
        { title: 'Propiedades', description: 'Ver listado de inmuebles disponibles.', icon: '🏠' },
        { title: 'Asesores', description: 'Equipo de expertos inmobiliarios.', icon: '👤' },
        { title: 'Visitas', description: 'Agenda un recorrido personalizado.', icon: '📞' },
        { title: 'Financiamiento', description: 'Opciones de crédito disponibles.', icon: '💳' },
        { title: 'Inversión', description: 'Propiedades con alto potencial.', icon: '📈' },
    ],
    events: [
        { title: 'Calendario', description: 'Próximos eventos y espectáculos.', icon: '📅' },
        { title: 'Sedes', description: 'Espacios para cada tipo de evento.', icon: '🏛️' },
        { title: 'Cotización', description: 'Consulta disponibilidad por WhatsApp.', icon: '✨' },
        { title: 'Catering', description: 'Menús personalizados para tu evento.', icon: '🍽️' },
        { title: 'Producción', description: 'Audio, video e iluminación profesional.', icon: '🎤' },
    ],
    automotive: [
        { title: 'Servicios', description: 'Mantenimiento, reparación y diagnóstico.', icon: '🔧' },
        { title: 'Multimarca', description: 'Especialistas en todas las marcas.', icon: '🚗' },
        { title: 'Cotización', description: 'Presupuesto sin compromiso.', icon: '📋' },
        { title: 'Garantía', description: 'Respaldamos nuestro trabajo.', icon: '✅' },
        { title: 'Repuestos', description: 'Piezas originales y alternativas.', icon: '⚙️' },
    ],
    pets: [
        { title: 'Servicios', description: 'Consultas, vacunas y cuidado integral.', icon: '🐾' },
        { title: 'Especialidades', description: 'Atención especializada por especie.', icon: '⚕️' },
        { title: 'Emergencias', description: 'Servicio 24 horas disponible.', icon: '🚨' },
        { title: 'Peluquería', description: 'Grooming profesional para tu mascota.', icon: '✂️' },
        { title: 'Tienda', description: 'Alimentos y accesorios premium.', icon: '🦴' },
    ],
    tech: [
        { title: 'Plataforma', description: 'Conoce todas las funcionalidades.', icon: '💻' },
        { title: 'Demo', description: 'Solicita una demostración.', icon: '🎯' },
        { title: 'Integraciones', description: 'Conecta con tus herramientas.', icon: '🔗' },
        { title: 'Soporte', description: 'Ayuda técnica especializada.', icon: '🛠️' },
        { title: 'API', description: 'Documentación para desarrolladores.', icon: '📖' },
    ],
    nonprofit: [
        { title: 'Misión', description: 'Conoce nuestra causa y objetivos.', icon: '🎯' },
        { title: 'Programas', description: 'Iniciativas activas actualmente.', icon: '📋' },
        { title: 'Voluntariado', description: 'Únete a nuestro equipo.', icon: '🤝' },
        { title: 'Transparencia', description: 'Reportes e informes públicos.', icon: '📊' },
        { title: 'Impacto', description: 'Resultados y testimonios.', icon: '💚' },
    ],
    sports: [
        { title: 'Disciplinas', description: 'Deportes y actividades disponibles.', icon: '⚽' },
        { title: 'Horarios', description: 'Consulta nuestros horarios.', icon: '🕐' },
        { title: 'Inscripción', description: 'Únete al equipo.', icon: '📝' },
        { title: 'Instalaciones', description: 'Canchas y gimnasio equipado.', icon: '🏟️' },
        { title: 'Entrenadores', description: 'Profesionales certificados.', icon: '🏃' },
    ],
    creative: [
        { title: 'Galería', description: 'Explora nuestro portfolio.', icon: '🎨' },
        { title: 'Artistas', description: 'Conoce a los creadores.', icon: '👤' },
        { title: 'Exposiciones', description: 'Próximas exhibiciones.', icon: '🖼️' },
        { title: 'Talleres', description: 'Clases y workshops.', icon: '✏️' },
        { title: 'Encargos', description: 'Arte personalizado.', icon: '🎭' },
    ],
    homeservices: [
        { title: 'Servicios', description: 'Soluciones completas para tu hogar.', icon: '🏠' },
        { title: 'Cobertura', description: 'Áreas y zonas de servicio.', icon: '📍' },
        { title: 'Cotización', description: 'Presupuesto gratuito.', icon: '💬' },
        { title: 'Garantía', description: 'Trabajo garantizado.', icon: '✅' },
        { title: 'Emergencias', description: 'Atención urgente disponible.', icon: '🚨' },
    ],
    beauty: [
        { title: 'Servicios', description: 'Tratamientos y servicios de belleza.', icon: '💅' },
        { title: 'Galería', description: 'Mira nuestros trabajos.', icon: '📸' },
        { title: 'Citas', description: 'Reserva por WhatsApp.', icon: '📅' },
        { title: 'Productos', description: 'Líneas profesionales.', icon: '🧴' },
        { title: 'Especialistas', description: 'Equipo certificado.', icon: '💇' },
    ],
    family: [
        { title: 'Programas', description: 'Servicios para cada etapa.', icon: '👨‍👩‍👧' },
        { title: 'Instalaciones', description: 'Espacios seguros.', icon: '🏠' },
        { title: 'Inscripción', description: 'Agenda una visita.', icon: '📋' },
        { title: 'Personal', description: 'Equipo capacitado.', icon: '👩‍🏫' },
        { title: 'Actividades', description: 'Programa educativo completo.', icon: '🎨' },
    ],
    media: [
        { title: 'Portfolio', description: 'Proyectos realizados.', icon: '🎬' },
        { title: 'Servicios', description: 'Producción integral.', icon: '📹' },
        { title: 'Cotización', description: 'Solicita presupuesto.', icon: '📞' },
        { title: 'Equipo', description: 'Profesionales creativos.', icon: '👥' },
        { title: 'Tecnología', description: 'Equipamiento de punta.', icon: '🎥' },
    ],
    logistics: [
        { title: 'Servicios', description: 'Transporte y logística.', icon: '🚛' },
        { title: 'Flota', description: 'Capacidad operativa.', icon: '📦' },
        { title: 'Cotización', description: 'Presupuesto personalizado.', icon: '📋' },
        { title: 'Rastreo', description: 'Seguimiento en tiempo real.', icon: '📍' },
        { title: 'Seguro', description: 'Carga protegida.', icon: '🛡️' },
    ],
    gaming: [
        { title: 'Catálogo', description: 'Juegos y experiencias.', icon: '🎮' },
        { title: 'Torneos', description: 'Eventos competitivos.', icon: '🏆' },
        { title: 'Reservas', description: 'Reserva tu espacio.', icon: '🎉' },
        { title: 'Fiestas', description: 'Celebraciones gaming.', icon: '🎂' },
        { title: 'Membresías', description: 'Beneficios exclusivos.', icon: '⭐' },
    ],
    crafts: [
        { title: 'Productos', description: 'Artesanías únicas.', icon: '🎨' },
        { title: 'Personalizado', description: 'Diseños a medida.', icon: '✨' },
        { title: 'Talleres', description: 'Aprende con nosotros.', icon: '🛠️' },
        { title: 'Materiales', description: 'Calidad premium.', icon: '🧵' },
        { title: 'Historia', description: 'Tradición artesanal.', icon: '📜' },
    ],
    foodservice: [
        { title: 'Catálogo', description: 'Nuestra selección.', icon: '🍷' },
        { title: 'Experiencias', description: 'Tours y catas.', icon: '✨' },
        { title: 'Visitas', description: 'Agenda guiada.', icon: '🗓️' },
        { title: 'Eventos', description: 'Celebraciones especiales.', icon: '🎊' },
        { title: 'Tienda', description: 'Productos selectos.', icon: '🏪' },
    ],
    travel: [
        { title: 'Destinos', description: 'Paquetes turísticos.', icon: '✈️' },
        { title: 'Experiencias', description: 'Tours recomendados.', icon: '🌍' },
        { title: 'Asesoría', description: 'Planifica tu viaje.', icon: '💬' },
        { title: 'Grupos', description: 'Viajes corporativos.', icon: '👥' },
        { title: 'Seguros', description: 'Viaja protegido.', icon: '🛡️' },
    ],
};

// ============================================================================
// TESTIMONIALS (Realistic, category-specific)
// ============================================================================
const TESTIMONIALS: Record<string, Array<{ name: string; role: string; content: string; rating: number }>> = {
    food: [
        { name: 'María García', role: 'Comensal frecuente', content: 'La mejor experiencia gastronómica de la ciudad. Los sabores son increíbles y el servicio impecable.', rating: 5 },
        { name: 'Carlos Rodríguez', role: 'Foodie local', content: 'Descubrí este lugar por recomendación y no me arrepiento. El menú de temporada es espectacular.', rating: 5 },
        { name: 'Ana Martínez', role: 'Cliente habitual', content: 'Siempre celebramos fechas especiales aquí. La atención y la comida nunca decepcionan.', rating: 5 },
    ],
    health: [
        { name: 'Roberto Sánchez', role: 'Paciente', content: 'Excelente atención médica. El equipo es muy profesional y las instalaciones son de primera.', rating: 5 },
        { name: 'Laura Pérez', role: 'Paciente regular', content: 'Me siento en buenas manos cada vez que vengo. Muy recomendado.', rating: 5 },
        { name: 'Diego Torres', role: 'Paciente', content: 'La tecnología y el trato humano hacen la diferencia. Gracias por cuidar de mi salud.', rating: 5 },
    ],
    default: [
        { name: 'Cliente Satisfecho', role: 'Cliente frecuente', content: 'Excelente servicio y atención al detalle. ¡Muy recomendado!', rating: 5 },
        { name: 'Usuario Feliz', role: 'Cliente', content: 'Un equipo profesional que realmente entiende nuestras necesidades.', rating: 5 },
        { name: 'Recomendador', role: 'Cliente habitual', content: 'Superaron mis expectativas. Definitivamente volveré.', rating: 5 },
    ],
};

// ============================================================================
// TEAM MEMBERS (Category-specific roles)
// ============================================================================
const TEAM_MEMBERS: Record<string, Array<{ name: string; role: string; image: string }>> = {
    food: [
        { name: 'Chef Marco', role: 'Chef Ejecutivo', image: 'https://i.pravatar.cc/200?img=33' },
        { name: 'Ana Torres', role: 'Sommelier', image: 'https://i.pravatar.cc/200?img=44' },
        { name: 'Luis Méndez', role: 'Gerente', image: 'https://i.pravatar.cc/200?img=52' },
    ],
    health: [
        { name: 'Dra. Patricia Ruiz', role: 'Directora Médica', image: 'https://i.pravatar.cc/200?img=48' },
        { name: 'Dr. Andrés López', role: 'Especialista', image: 'https://i.pravatar.cc/200?img=59' },
        { name: 'Lic. Carmen Vega', role: 'Coordinadora', image: 'https://i.pravatar.cc/200?img=23' },
    ],
    default: [
        { name: 'Director General', role: 'CEO', image: 'https://i.pravatar.cc/200?img=68' },
        { name: 'Coordinadora', role: 'Operations', image: 'https://i.pravatar.cc/200?img=47' },
        { name: 'Especialista', role: 'Expert', image: 'https://i.pravatar.cc/200?img=12' },
    ],
};

// ============================================================================
// STATS (Category-specific metrics)
// ============================================================================
const STATS: Record<string, Array<{ value: string; label: string }>> = {
    food: [
        { value: '10+', label: 'Años de experiencia' },
        { value: '50k+', label: 'Clientes satisfechos' },
        { value: '4.9', label: 'Rating promedio' },
        { value: '150+', label: 'Platos en el menú' },
    ],
    health: [
        { value: '15+', label: 'Años de experiencia' },
        { value: '25k+', label: 'Pacientes atendidos' },
        { value: '20+', label: 'Especialidades' },
        { value: '98%', label: 'Satisfacción' },
    ],
    default: [
        { value: '10+', label: 'Años de experiencia' },
        { value: '5k+', label: 'Clientes satisfechos' },
        { value: '4.8', label: 'Rating promedio' },
        { value: '100%', label: 'Compromiso' },
    ],
};

// ============================================================================
// SOCIAL LINKS TEMPLATES
// ============================================================================
const SOCIAL_TEMPLATES: Record<string, { platforms: string[] }> = {
    food: { platforms: ['instagram', 'facebook', 'whatsapp', 'tripadvisor'] },
    retail: { platforms: ['instagram', 'facebook', 'pinterest', 'tiktok'] },
    tech: { platforms: ['linkedin', 'twitter', 'github', 'youtube'] },
    default: { platforms: ['facebook', 'instagram', 'whatsapp'] },
};

// ============================================================================
// CONTACT HOURS (Category-specific)
// ============================================================================
const CONTACT_HOURS: Record<string, string> = {
    food: 'Mar-Dom: 12:00 PM - 11:00 PM',
    health: 'Lun-Vie: 8:00 AM - 8:00 PM | Sáb: 9:00 AM - 2:00 PM',
    retail: 'Lun-Sáb: 10:00 AM - 8:00 PM | Dom: 11:00 AM - 6:00 PM',
    hospitality: '24 horas, los 7 días de la semana',
    automotive: 'Lun-Vie: 8:00 AM - 6:00 PM | Sáb: 9:00 AM - 1:00 PM',
    pets: 'Lun-Sáb: 9:00 AM - 7:00 PM | Emergencias 24h',
    default: 'Lun-Vie: 9:00 AM - 6:00 PM',
};

// ============================================================================
// DEMO DATA INTERFACE (Extended)
// ============================================================================
export interface DemoData {
    version: string;
    businessName: string;
    tagline: string;
    description: string;
    heroImage: string;
    galleryImages: string[];
    features: Array<{ title: string; description: string; icon: string }>;
    testimonials: Array<{ name: string; role: string; content: string; rating: number; avatar: string }>;
    team: Array<{ name: string; role: string; image: string }>;
    stats: Array<{ value: string; label: string }>;
    contact: {
        phone: string;
        email: string;
        address: string;
        hours: string;
        whatsapp?: string;
    };
    social: { platforms: string[] };
    colors: { primary: string; accent: string; bg: string; gradient: string };
}

// ============================================================================
// DEMO DATA GENERATOR
// ============================================================================
export function generateDemoData(
    verticalId: VerticalId,
    vertical: { category: string; context: string; name: string }
): DemoData {
    const category = vertical.category;

    // Deterministic selection based on verticalId hash
    const hash = verticalId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Get category data with fallbacks
    const names = BUSINESS_NAMES[category] || BUSINESS_NAMES.default;
    const taglines = TAGLINES[category] || TAGLINES.default;
    const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS.professional;
    const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.default;
    const features = FEATURES[category] || FEATURES.professional;
    const rawTestimonials = TESTIMONIALS[category] || TESTIMONIALS.default;
    const team = TEAM_MEMBERS[category] || TEAM_MEMBERS.default;
    const stats = STATS[category] || STATS.default;
    const social = SOCIAL_TEMPLATES[category] || SOCIAL_TEMPLATES.default;
    const hours = CONTACT_HOURS[category] || CONTACT_HOURS.default;

    const businessName = names[hash % names.length];

    // Add avatar URLs to testimonials
    const testimonials = rawTestimonials.map((t, i) => ({
        ...t,
        avatar: `https://i.pravatar.cc/100?img=${(hash + i * 7) % 70 + 1}`,
    }));

    return {
        version: DEMO_VERSION,
        businessName,
        tagline: taglines[hash % taglines.length],
        description: `Bienvenido a ${businessName}. Especialistas en ${vertical.name.toLowerCase()}. ${vertical.context.split(',')[0].trim()}.`,
        heroImage: images[0],
        galleryImages: images,
        features,
        testimonials,
        team,
        stats,
        contact: {
            phone: '+1 (555) 000-0000',
            email: `contacto@${businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
            address: 'Av. Principal 123, Ciudad',
            hours,
            whatsapp: '+1 555 000 0000',
        },
        social,
        colors,
    };
}
