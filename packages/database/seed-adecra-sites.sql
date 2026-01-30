-- ADECRA Multi-Site Seed
-- Creates main site and biblioteca site for ADECRA organization
-- Date: 2025-12-30

-- Main site (adecra.ziro.click)
INSERT OR IGNORE INTO sites (
  id, organization_id, domain, primary_language, site_type, name, subdomain, nav_config, theme_config, is_active
) VALUES (
  'site_adecra_main',
  'org_adecra',
  'adecra.ziro.click',
  'es',
  'main',
  'ADECRA',
  NULL,
  '{}',
  '{}',
  1
);

-- Biblioteca site (biblioteca subdomain)
INSERT OR IGNORE INTO sites (
  id, organization_id, domain, primary_language, site_type, name, subdomain, nav_config, theme_config, is_active
) VALUES (
  'site_adecra_biblioteca',
  'org_adecra',
  'biblioteca.adecra.org.ar',
  'es',
  'biblioteca',
  'Biblioteca ADECRA',
  'biblioteca',
  '[{"label":"Inicio","href":"/"},{"label":"Categorías","href":"/biblioteca"},{"label":"Buscar","href":"/biblioteca/buscar"}]',
  '{}',
  1
);

-- Also add alternate domain for main
INSERT OR IGNORE INTO sites (
  id, organization_id, domain, primary_language, site_type, name, subdomain, nav_config, theme_config, is_active
) VALUES (
  'site_adecra_main_alt',
  'org_adecra',
  'adecra.org.ar',
  'es',
  'main',
  'ADECRA',
  NULL,
  '{}',
  '{}',
  1
);
