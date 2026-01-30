# ZIRO Content Generation - Sistema de Generación AI

## Concepto: "Tu negocio listo para publicar en 5 minutos"

Al registrarse, el usuario recibe contenido pre-generado basado en su vertical/industria.
Puede editar, reordenar, y publicar cuando quiera.

## Flujo de Onboarding

```
┌─────────────────────────────────────────────────────────────┐
│  1. SIGNUP                                                   │
│  ─────────────────────────────────────────────────────────  │
│  Email: _______________                                      │
│  Nombre del negocio: _______________                         │
│  ¿Qué hace tu negocio? [Dropdown con verticales]            │
│                                                              │
│  Verticales:                                                 │
│  ├── Restaurante / Cafetería                                │
│  ├── Gimnasio / Fitness                                     │
│  ├── Salón de belleza                                       │
│  ├── Consultora / Agencia                                   │
│  ├── E-commerce / Tienda                                    │
│  ├── Educación / Cursos                                     │
│  ├── Salud / Clínica                                        │
│  ├── Inmobiliaria                                           │
│  ├── Eventos / Entretenimiento                              │
│  └── Otro: _______________                                  │
│                                                              │
│  [Continuar →]                                               │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  2. GENERATING (Pantalla de espera con progreso)            │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  🎨 Creando tu sitio...                                     │
│  ████████████░░░░░░░░ 60%                                   │
│                                                              │
│  ✓ Página principal creada                                  │
│  ✓ Página de contacto lista                                 │
│  ⏳ Generando posts para redes sociales...                  │
│  ○ Creando calendario de contenido                          │
│                                                              │
│  Tip: Esto puede tomar 1-2 minutos. ☕                       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  3. READY! (Dashboard con contenido pre-generado)           │
│  ─────────────────────────────────────────────────────────  │
│                                                              │
│  🎉 ¡Tu negocio está listo!                                 │
│                                                              │
│  Tienes 12 posts listos para publicar:                      │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │ 📸 IG   │ │ 🐦 TW   │ │ 💼 LI   │ │ 📘 FB   │           │
│  │ 3 posts │ │ 3 posts │ │ 3 posts │ │ 3 posts │           │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
│                                                              │
│  [Ver calendario] [Editar posts] [Conectar redes]           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Estructura de Verticales

```typescript
interface BusinessVertical {
  id: string;
  name: string;
  icon: string;
  
  // Templates de páginas
  pageTemplates: string[];
  
  // Contenido pre-generado
  samplePosts: PostTemplate[];
  sampleEvents?: EventTemplate[];
  sampleProducts?: ProductTemplate[];
  
  // Tono y estilo
  tone: 'professional' | 'casual' | 'friendly' | 'luxury';
  colorPalette: string[];
  
  // Keywords para AI
  keywords: string[];
  
  // OpenCrawl category match
  openCrawlCategory: string;
}

interface PostTemplate {
  platform: 'instagram' | 'twitter' | 'linkedin' | 'facebook';
  type: 'text' | 'image' | 'video' | 'carousel';
  template: string;  // Con placeholders: {{business_name}}, {{service}}, etc.
  suggestedImage?: string;  // Prompt para generar imagen
  hashtags: string[];
  bestTime: string;  // "tuesday_10am", etc.
}
```

## Verticales Pre-configuradas

### Restaurante / Cafetería
```typescript
{
  id: 'restaurant',
  name: 'Restaurante / Cafetería',
  icon: '🍽️',
  pageTemplates: ['home-restaurant', 'menu', 'reservations', 'contact'],
  tone: 'friendly',
  samplePosts: [
    {
      platform: 'instagram',
      type: 'image',
      template: '¡Nuevo en el menú! 🍝 Prueba nuestro {{dish_name}} - el favorito de la casa. Reserva tu mesa: {{link}}',
      suggestedImage: 'delicious pasta dish, professional food photography, warm lighting',
      hashtags: ['#foodie', '#restaurant', '#newmenu'],
      bestTime: 'friday_12pm'
    },
    // ... más posts
  ],
  keywords: ['menú', 'reservas', 'chef', 'gastronomía'],
  openCrawlCategory: 'food-beverage'
}
```

### Gimnasio / Fitness
```typescript
{
  id: 'gym',
  name: 'Gimnasio / Fitness',
  icon: '💪',
  pageTemplates: ['home-gym', 'classes', 'trainers', 'membership', 'contact'],
  tone: 'energetic',
  samplePosts: [
    {
      platform: 'instagram',
      type: 'video',
      template: '💪 ¡Nuevo reto de 30 días! ¿Te animas? Inscríbete en {{class_name}} y transforma tu cuerpo. Link en bio 🔥',
      suggestedImage: 'fitness class in modern gym, energetic atmosphere, people exercising',
      hashtags: ['#fitness', '#gym', '#workout', '#motivation'],
      bestTime: 'monday_7am'
    },
  ],
  sampleEvents: [
    {
      title: 'Clase de Yoga al Aire Libre',
      description: 'Únete a nuestra clase especial de yoga...',
      recurring: 'weekly_saturday_9am'
    }
  ],
  keywords: ['entrenamiento', 'clases', 'membresía', 'salud'],
  openCrawlCategory: 'health-fitness'
}
```

## Sistema de Cola (Estilo Ogame)

```typescript
interface GenerationQueue {
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'paused';
  tasks: GenerationTask[];
  creditsUsed: number;
  creditsLimit: number;  // Free tier limit
  pausedUntil?: Date;    // Si se acabaron créditos
}

interface GenerationTask {
  id: string;
  type: 'page' | 'post' | 'image' | 'video';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  result?: any;
  error?: string;
}

// Lógica de cola
async function processGenerationQueue(queue: GenerationQueue) {
  for (const task of queue.tasks) {
    // Verificar créditos
    if (queue.creditsUsed >= queue.creditsLimit) {
      queue.status = 'paused';
      queue.pausedUntil = addHours(new Date(), 1); // Esperar 1 hora
      await notifyUser(queue.userId, 'credits_exhausted', {
        resumeAt: queue.pausedUntil,
        message: 'Tus créditos se recargan en 1 hora. ¡Vuelve pronto!'
      });
      break;
    }
    
    // Procesar tarea
    try {
      task.status = 'processing';
      task.result = await executeTask(task);
      task.status = 'completed';
      queue.creditsUsed += getTaskCost(task);
    } catch (error) {
      task.status = 'failed';
      task.error = error.message;
    }
  }
}

// Costos de tareas
function getTaskCost(task: GenerationTask): number {
  switch (task.type) {
    case 'page': return 0;      // Gratis (template)
    case 'post': return 1;      // 1 crédito
    case 'image': return 5;     // 5 créditos
    case 'video': return 20;    // 20 créditos
  }
}
```

## Créditos por Plan

| Plan | Créditos/mes | Regeneración |
|------|--------------|--------------|
| Starter ($19) | 100 | +10/hora |
| Pro ($49) | 500 | +25/hora |
| Business ($69) | 1000 | +50/hora |
| Agency ($108) | 5000 | +100/hora |

## Interfaz de Edición de Posts

```
┌─────────────────────────────────────────────────────────────┐
│  Calendario de Contenido                    [+ Nuevo Post]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Diciembre 2024                                             │
│  ┌─────┬─────┬─────┬─────┬─────┬─────┬─────┐              │
│  │ Lun │ Mar │ Mié │ Jue │ Vie │ Sáb │ Dom │              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤              │
│  │     │     │     │  5  │  6  │  7  │  8  │              │
│  │     │     │     │ 📸  │     │ 📸🐦│     │              │
│  ├─────┼─────┼─────┼─────┼─────┼─────┼─────┤              │
│  │  9  │ 10  │ 11  │ 12  │ 13  │ 14  │ 15  │              │
│  │ 💼  │     │ 📸  │     │ 🐦  │ 📸💼│     │              │
│  └─────┴─────┴─────┴─────┴─────┴─────┴─────┘              │
│                                                              │
│  📸 = Instagram  🐦 = Twitter  💼 = LinkedIn  📘 = Facebook │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Post para Instagram - 5 Dic 10:00 AM         [Borrador ▾]  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────┐  ┌────────────────────────────────┐   │
│  │                 │  │ ¡Nuevo en el menú! 🍝          │   │
│  │   [Imagen AI]   │  │                                │   │
│  │                 │  │ Prueba nuestro Risotto de      │   │
│  │  🔄 Regenerar   │  │ Champiñones - el favorito de   │   │
│  │                 │  │ la casa.                       │   │
│  └─────────────────┘  │                                │   │
│                       │ Reserva tu mesa: link.bio     │   │
│  [📷 Subir propia]    │                                │   │
│                       │ #foodie #restaurant #risotto   │   │
│                       └────────────────────────────────┘   │
│                                                              │
│  [Guardar borrador]  [Vista previa]  [Programar publicación]│
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## API Endpoints

```
POST /api/onboarding/generate
  Body: { businessName, vertical, email }
  Response: { queueId, estimatedTime }

GET /api/onboarding/status/:queueId
  Response: { status, progress, tasksCompleted, tasksPending }

GET /api/content/drafts
  Response: { posts: [], events: [], products: [] }

PUT /api/content/drafts/:id
  Body: { content, scheduledAt, platforms }

POST /api/content/publish/:id
  Body: { platforms: ['instagram', 'twitter'] }
```
