# Ziro Design System

> **Philosophy**: A modern, depth-based interface that emphasizes content hierarchy through translucency and varied blur strengths. Inspired by macOS and visionOS.

## Core Concepts

### 1. Depth & Materials
Instead of solid colors, we use "materials" that allow background context to bleed through.

- **Surface**: The base layer (background).
- **Plate**: The main container for content (cards, panels).
- **High Plate**: For active states or floating elements.
- [x] **Update Global Styles**
    - [x] Set "Liquid Wallpaper" background (mesh gradient or vibrant blur).

### Phase 2: Core Components (The "Kit")
- [x] **Glass Card** (`<Card />`)
    - [x] `backdrop-filter: blur(20px)`
    - [x] Border: `1px solid rgba(255,255,255,0.1)` (inset)
    - [x] Shadow: Soft, diffuse.
- [x] **Liquid Button** (`<Button />`)
    - [x] Gradient border or background.
    - [x] Hover effect: Glow or scale.
- [x] **Inputs & Forms**
    - [x] Glass background inputs.
    - [x] Floating labels (optional, check current).

### Phase 3: Screen Migration (One by One)
- [x] **Home / Landing Page**
    - [x] Hero Section (Make it pop).
    - [x] Features Grid (Glass cards).
- [x] **Auth Pages** (Login/Register)
    - [x] Centered Glass Panel.
- [x] **Admin Dashboard** (apps/admin)
    - [x] Sidebar (Frosted glass).
    - [x] Topbar (Translucent).
    - [x] Tables (Clean, minimal borders).

### Phase 4: Polish & "Killer Features"
- [x] Micro-interactions (hover, click, transition).
- [x] Performance check (ensure filters don't kill FPS).
