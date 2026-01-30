# ADECRA + CEDIM - Sitio Web Renovado

## Descripción
Sitio web completamente renovado para ADECRA + CEDIM (Asociación de Clínicas, Sanatorios y Hospitales Privados de la República Argentina + Cámara de Entidades de Diagnóstico y Tratamiento Ambulatorio).

## Tecnologías utilizadas
- **HTML5**: Estructura semántica moderna
- **Tailwind CSS**: Framework CSS utilitario para diseño responsive
- **JavaScript**: Funcionalidades interactivas sin dependencias
- **Font Awesome**: Iconografía
- **Google Fonts**: Tipografía Montserrat

## Características principales
- ✅ **Diseño responsive**: Optimizado para móviles, tablets y escritorio
- ✅ **Componentes modulares**: Menú y footer independientes
- ✅ **Sistema de banners**: Integración con banners.omatic.com.ar
- ✅ **Animaciones suaves**: Efectos de scroll y transiciones
- ✅ **SEO optimizado**: Meta tags y estructura semántica
- ✅ **Accesibilidad**: Diseño inclusivo y navegable
- ✅ **Performance**: Carga rápida sin dependencias de Node.js

## Estructura del proyecto
```
adecra_new/
├── index.html                 # Página principal
├── adecra-cedim.html         # Página institucional
├── alianzas.html             # Alianzas estratégicas
├── capacitaciones.html       # Capacitaciones y congresos
├── contacto.html             # Página de contacto
├── asociados.html            # Información para asociados
├── components/
│   ├── menu.html             # Componente de navegación
│   └── footer.html           # Componente de pie de página
├── 
│   ├── css/
│   │   └── styles.css        # Estilos personalizados
│   ├── js/
│   │   └── main.js           # JavaScript principal
│   └── images/               # Imágenes del sitio
└── README.md                 # Este archivo
```

## Páginas implementadas
1. **Inicio** (`index.html`) - Página principal con banner, servicios y estadísticas
2. **Adecra+Cedim** (`adecra-cedim.html`) - Información institucional
3. **Alianzas Estratégicas** (`alianzas.html`) - Convenios y partnerships
4. **Capacitaciones** (`capacitaciones.html`) - Programas de formación
5. **Contacto** (`contacto.html`) - Formulario y datos de contacto
6. **Asociados** (`asociados.html`) - Beneficios y proceso de asociación

## Componentes modulares
- **Menú** (`components/menu.html`): Navegación responsive con dropdown
- **Footer** (`components/footer.html`): Pie de página con enlaces y contacto

## Sistema de banners
El sitio integra el sistema de banners personalizado:
```html
<link rel="preconnect" href="https://banners.omatic.com.ar" />
<div id="cfw-banner"></div>
<script defer src="https://banners.omatic.com.ar/adecra/banner.js?v=j%3A20240827-1%2Cb%3A1756066156990" data-target="#cfw-banner"></script>
```

## Paleta de colores
- **Primario**: #1BA3D8 (Celeste ADECRA)
- **Primario hover**: #1693C4
- **Primario claro**: #E6F7FF
- **Grises**: #374151, #6B7280, #F3F4F6

## Funcionalidades JavaScript
- Carga dinámica de componentes (menú y footer)
- Animaciones de scroll
- Contadores animados
- Menú móvil responsive
- Validación de formularios
- Smooth scrolling

## Responsive Design
El sitio está optimizado para:
- **Móviles**: 320px - 768px
- **Tablets**: 768px - 1024px
- **Escritorio**: 1024px+

## Despliegue
El sitio está preparado para ser desplegado directamente en:
- GitHub Pages
- Cloudflare Pages
- Netlify
- Cualquier hosting estático

No requiere proceso de build ni dependencias de Node.js.

## SEO y Performance
- Meta tags optimizados
- Imágenes con alt text
- Estructura semántica HTML5
- Carga asíncrona de recursos
- Preconnect para recursos externos
- Lazy loading implementado

## Contacto
Para consultas sobre el desarrollo:
- Desarrollado para ADECRA + CEDIM
- Basado en mockups del cliente
- Migración completa del sitio anterior

## Notas técnicas
- Compatible con todos los navegadores modernos
- Sin dependencias de frameworks pesados
- Código limpio y mantenible
- Documentación inline en el código
- Preparado para futuras expansiones
