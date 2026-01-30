
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

// Config
const ORG_ID = 'org-adecra';
const AUTHOR_ID = 'BwLWPRHWGtqLzKSZTlcNF'; // Dev User
const BASE_PATH = '/home/dev/Desktop/ziro/user/adecra/adecra.org.ar';

// Page Mappings
const PAGES = [
    { slug: 'autoridades', file: 'staff.html', title: 'Autoridades' },
    { slug: 'mision', file: 'adecra-cedim.html', title: 'Misión y Visión' },
    { slug: 'socios', file: 'asociados.html', title: 'Socios' },
    { slug: 'contacto', file: 'contacto.html', title: 'Contacto' }
];

async function main() {
    let sql = `-- Pages Migration\n`;

    // Cleanup - Delete existing pages with these slugs
    sql += `DELETE FROM posts WHERE organization_id = '${ORG_ID}' AND type = 'page' AND slug IN ('${PAGES.map(p => p.slug).join("','")}');\n`;

    for (const page of PAGES) {
        const filePath = path.join(BASE_PATH, page.file);
        if (!fs.existsSync(filePath)) {
            console.error(`File not found: ${filePath}`);
            continue;
        }

        let content = fs.readFileSync(filePath, 'utf-8');

        // Extract <main> content
        const mainMatch = content.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        if (mainMatch) {
            content = mainMatch[1];
        } else {
            // Fallback to body content if no main
            const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            if (bodyMatch) {
                content = bodyMatch[1];
            }
        }

        // Clean up content
        content = content.replace(/<div id="menu-container"><\/div>/g, '');
        content = content.replace(/<div id="footer-container"><\/div>/g, '');

        // Fix relative paths to absolute
        content = content.replace(/src="images\//g, 'src="/images/');
        content = content.replace(/href="images\//g, 'href="/images/');
        content = content.replace(/src="archivos\//g, 'src="/archivos/');
        content = content.replace(/href="archivos\//g, 'href="/archivos/');
        content = content.replace(/src="svg\//g, 'src="/svg/');

        // Wrap in Ziro Block JSON
        const blocks = [
            {
                type: 'ziro:html',
                props: {
                    content: content
                }
            }
        ];

        // Stringify and escape for SQL
        const jsonContent = JSON.stringify(blocks).replace(/'/g, "''");
        const safeTitle = page.title.replace(/'/g, "''");

        const id = randomUUID(); // New ID

        sql += `
        INSERT INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at)
        VALUES ('${id}', '${ORG_ID}', 'page', '${page.slug}', '${safeTitle}', '${jsonContent}', 'published', '${AUTHOR_ID}', datetime('now'), datetime('now'), datetime('now'));
        `;
    }

    console.log(sql);
}

main();
