# ADECRA Golden Specs

This document maps the strict HTML reference files in `user/adecra` to the Ziro application routes.
Achieving 1:1 parity with these files is the primary objective.

## Core Pages

| Reference HTML | Ziro Route | Status |
| :--- | :--- | :--- |
| `index.html` | `/` | ✅ Patched (1:1) |
| `adecra-cedim.html` | `/institucional` | ✅ Verified |
| `staff.html` | `/institucional/staff` | ✅ Verified |
| `contacto.html` | `/contacto` | ✅ Patched (1:1) |
| `asociados.html` | `/asociados` | ✅ Patched (1:1) |
| `asocia-tu-institucion.html` | `/asocia-tu-institucion` | ✅ Patched (via CTA) |
| `gestiones.html` | `/gestiones` | ✅ Verified (Seed) |
| `prensa.html` | `/prensa` | ✅ Verified (Seed) |
| `rse.html` | `/rse` | ✅ Verified (Seed) |
| `capacitaciones.html` | `/capacitaciones` | ✅ Patched (1:1) |

## Comisiones (Dynamic Pages)

Route: `/comisiones/[slug]`

| Slug | Reference HTML | Status |
| :--- | :--- | :--- |
| `asuntos-legales` | `asuntos-legales.html` | ❓ Pending |
| `comunicacion` | `comunicacion.html` | ❓ Pending |
| `recursos-humanos` | `recursos-humanos.html` | ❓ Pending |
| `prestadores-pami` | `prestadores-pami.html` | ❓ Pending |
| `salud-mental` | `salud-mental.html` | ❓ Pending |
| `calidad-y-seguridad` | `calidad-y-seguridad.html` | ❓ Pending |
| `directores-medicos` | `directores-medicos.html` | ❓ Pending |
| `clinicas-de-rehabilitacion` | `clinicas-de-rehabilitacion.html` | ❓ Pending |
| `medicina-nuclear` | `medicina-nuclear.html` | ❓ Pending |
| `enfermeros-de-gestion` | `enfermeros-de-gestion.html` | ❓ Pending |

## Alianzas (Dynamic Pages)

Route: `/alianzas/[slug]`

| Slug | Reference HTML | Status |
| :--- | :--- | :--- |
| `aagos` (SADAM) | `sadam.html` / `aagos.html` | ❓ Pending |
| `catm` | `catm.html` | ❓ Pending |
| `uca` | `uca.html` | ❓ Pending |
| `uade` | `uade.html` | ❓ Pending |
| `uas` | `uas.html` | ❓ Pending |
| `itaes` | `itaes.html` | ❓ Pending |
| `lilas` | `lilas.html` | ❓ Pending |
| `medox` | `medox.html` | ❓ Pending |
| `epihc` | `epihc.html` | ❓ Pending |
| `iecs` | `iecs.html` | ❓ Pending |
| `smiba` | `smiba.html` | ❓ Pending |
| `sar` | `sar.html` | ❓ Pending |

## Others

| Reference HTML | Ziro Route | Notes |
| :--- | :--- | :--- |
| `encuesta-*.html` | `/encuestas/[slug]` | Check if dynamic or static |
| `servicios-para-asociados.html` | `/servicios-para-asociados` | Likely child of gestiones |
