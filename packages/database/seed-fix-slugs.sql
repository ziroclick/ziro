-- Fix slugs for new content types to work with catch-all route
-- These types don't have static routes, so catch-all will handle them

-- Update capacitaciones to use full path (capacitaciones/slug) so catch-all handles them
-- Note: The existing hardcoded capacitaciones/ route only has specific courses
-- New courses should use different slugs

UPDATE posts SET slug = 'capacitaciones/cursos/diplomatura-direccion-salud' WHERE id = 'page_cap_diplomatura_direccion';
UPDATE posts SET slug = 'capacitaciones/cursos/posgrado-jefaturas-enfermeria' WHERE id = 'page_cap_posgrado_enfermeria';
UPDATE posts SET slug = 'capacitaciones/cursos/gestion-digital-salud' WHERE id = 'page_cap_gestion_digital';
UPDATE posts SET slug = 'capacitaciones/cursos/facturacion-prestadores' WHERE id = 'page_cap_facturacion';
UPDATE posts SET slug = 'capacitaciones/cursos/nivelacion-matematica-enfermeria' WHERE id = 'page_cap_nivelacion_matematica';
UPDATE posts SET slug = 'capacitaciones/cursos/especialidad-direccion-medica' WHERE id = 'page_cap_direccion_medica';
