
import { randomUUID } from 'crypto';

// ADECRA High Fidelity Layout Configuration
const LAYOUT_CONFIG = {
    name: "ADECRA + CEDIM",
    logo: "/adecra-logo.png",
    header: {
        showSearch: true,
        showLanguage: false,
        showThemeToggle: true,
        topBar: {
            contacts: [
                { icon: "MapPin", text: "Viamonte 1541" },
                { icon: "Phone", text: "011 4374-2526" },
                { icon: "Mail", text: "info@adecra.org.ar" }
            ],
            actions: [
                { icon: "Podcast", label: "Podcast", href: "/podcast", variant: "ghost" },
                { icon: "Gift", label: "Beneficios", href: "/beneficios", variant: "ghost" },
                { icon: "User", label: "Acceso Socios", href: "/login", variant: "primary" }
            ]
        }
    },
    footer: {
        layout: [
            {
                title: "Institucional",
                items: [
                    { label: "Autoridades", href: "/autoridades" },
                    { label: "Misión y Visión", href: "/mision" },
                    { label: "Departamentos", href: "/departamentos" }
                ]
            },
            {
                title: "Accesos",
                items: [
                    { label: "Socios", href: "/socios" },
                    { label: "Novedades", href: "/novedades" },
                    { label: "Congreso", href: "/congreso" }
                ]
            },
            {
                title: "Contacto",
                items: [
                    { label: "Trabajá con nosotros", href: "/empleo" },
                    { label: "Ubicación", href: "/contacto" },
                    { label: "Consultas", href: "/contacto" }
                ]
            }
        ]
    }
};

const JSON_VALUE = JSON.stringify(LAYOUT_CONFIG).replace(/'/g, "''");

const sql = `
--Migration: ADECRA Layout Config
INSERT INTO options(organization_id, key, value, autoload)
VALUES(
    'org-adecra',
    'site_layout_config',
    '${JSON_VALUE}',
    1
)
ON CONFLICT(organization_id, key) DO UPDATE SET
value = excluded.value;
`;

console.log(sql);
