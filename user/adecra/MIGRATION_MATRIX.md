# Reality vs. Expectation: ADECRA Migration Matrix
> Status as of 2026-01-13

## 1. Core Pages (Tier 1)
| Reference File | Expected Route | Production Status | Notes |
| :--- | :--- | :--- | :--- |
| `index.html` | `/` | ✅ **Live** | 1:1 Parity (Patched) |
| `adecra-cedim.html` | `/institucional` | ✅ **Live** | Seeded |
| `staff.html` | `/institucional/staff` | ✅ **Live** | Seeded |
| `asociados.html` | `/asociados` | ✅ **Live** | Seeded |
| `capacitaciones.html` | `/capacitaciones` | ✅ **Live** | Seeded |
| `contacto.html` | `/contacto` | ✅ **Live** | Seeded |

## 2. Contextual Pages (Tier 2)
These files were missing but have now been extracted and seeded to the D1 database.
| Reference File | Expected Route | Status |
| :--- | :--- | :--- |
| `prensa.html` | `/prensa` | ✅ **Live** |
| `gestiones.html` | `/gestiones` | ✅ **Live** |
| `rse.html` | `/rse` | ✅ **Live** |
| `asocia-tu-institucion.html` | `/asocia-tu-institucion` | ✅ **Live** |
| `alianza-estrategica-para-la-salud.html` | `/alianza-estrategica-para-la-salud` | ✅ **Live** |
| `diplomatura-en-direccion-de-establecimientos-de-salud.html` | `/capacitaciones/diplomatura-direccion` | ✅ **Live** |
| `gestiones-servicios.html` | `/gestiones/servicios` | ✅ **Live** |
| `red.html` | `/red` | ✅ **Live** |
| `servicios-para-asociados.html` | `/asociados/servicios` | ✅ **Live** |
| `sadam.html` | `/alianzas/sadam` | ✅ **Live** |

## 3. Dynamic Sections (Tier 3)
These were discovered and fully seeded.
| Section | Slugs found in DB | Status |
| :--- | :--- | :--- |
| **Biblioteca** | `1570 documents`, `35 categories` | ✅ **Live** |
| **Alianzas** | `aagos`, `catm`, `epihc`, `idea`, `iecs`, `itaes`, `lilas`, `medox`, `sar`, `smiba`, `uade`, `uas`, `uca` | ✅ **Live** |
| **Comisiones** | `asuntos-legales`, `calidad-y-seguridad`, `clinicas-de-rehabilitacion`, `comunicacion`, `directores-medicos`, `enfermeros-de-gestion`, `medicina-nuclear`, `prestadores-pami`, `recursos-humanos`, `salud-mental` | ✅ **Live** |
| **Congresos** | `congreso-2018` to `congreso-2025` | ✅ **Live** |
| **Investigaciones** | `estudios-anuales`, `indice-costos`, `informes-coyuntura`, `panorama-mensual` | ✅ **Live** |
| **Encuestas** | `compensaciones-beneficios`, `satisfaccion-paciente` | ✅ **Live** |

## Summary
- **Live Pages**: ~50
- **Missing Pages**: 0 (All identified files in `user/adecra` are now LIVE)
- **Action Required**: Final content audit by the user.
