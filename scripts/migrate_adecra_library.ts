
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

// Config
const ORG_ID = 'org-adecra';
const AUTHOR_ID = 'BwLWPRHWGtqLzKSZTlcNF'; // Valid user ID required
const BASE_PATH = '/home/dev/Desktop/ziro/user/adecra/adecra.org.ar/archivos';

// Taxonomy Mapping
const CATEGORIES = [
    { name: 'Anuarios', slug: 'anuarios' },
    { name: 'Gestiones', slug: 'gestiones' },
    { name: 'Investigaciones Económicas', slug: 'investigaciones' },
    { name: 'Alianzas', slug: 'alianzas' },
    { name: 'Normativas', slug: 'normativas' }
];

const FILE_MAPPING = [
    { pattern: /anuario/i, category: 'anuarios' },
    { pattern: /gestiones/i, category: 'gestiones' },
    { pattern: /indice/i, category: 'investigaciones' },
    { pattern: /alianza|colaborativa|iecs/i, category: 'alianzas' }
];

async function main() {
    // 1. Generate SQL for Categories
    let sql = `-- Library Migration\n`;

    // Cleanup
    sql += `
    DELETE FROM term_relationships WHERE post_id IN (SELECT id FROM posts WHERE organization_id = '${ORG_ID}' AND type = 'document');
    DELETE FROM post_meta WHERE post_id IN (SELECT id FROM posts WHERE organization_id = '${ORG_ID}' AND type = 'document');
    DELETE FROM posts WHERE organization_id = '${ORG_ID}' AND type = 'document';
    DELETE FROM media WHERE organization_id = '${ORG_ID}' AND r2_key LIKE 'archivos/%';
    DELETE FROM terms WHERE organization_id = '${ORG_ID}' AND taxonomy = 'biblioteca_category';
    `;

    // Create Categories
    for (const cat of CATEGORIES) {
        const id = `cat-lib-${cat.slug}`;
        sql += `
        INSERT INTO terms (id, organization_id, taxonomy, name, slug, count)
        VALUES ('${id}', '${ORG_ID}', 'biblioteca_category', '${cat.name}', '${cat.slug}', 0)
        ON CONFLICT(organization_id, taxonomy, slug) DO NOTHING;
        `;
    }

    // 2. Scan Files and Generate Posts
    // Recursive get files function
    function getFiles(dir: string, fileList: string[] = []) {
        const files = fs.readdirSync(dir);
        files.forEach(file => {
            const filePath = path.join(dir, file);
            if (fs.statSync(filePath).isDirectory()) {
                getFiles(filePath, fileList);
            } else {
                if (filePath.toLowerCase().endsWith('.pdf')) {
                    fileList.push(filePath);
                }
            }
        });
        return fileList;
    }

    const files = getFiles(BASE_PATH);

    for (const filePath of files) {
        const filename = path.basename(filePath);
        const relativePath = path.relative(BASE_PATH, filePath);

        // Determine Category
        let categorySlug = 'normativas'; // Default
        for (const map of FILE_MAPPING) {
            if (map.pattern.test(filename)) {
                categorySlug = map.category;
                break;
            }
        }

        // Create Post
        const postId = randomUUID();
        const title = filename.replace(/-/g, ' ').replace('.pdf', '');
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

        sql += `
        -- Post: ${title}
        INSERT INTO posts (id, type, slug, title, content, status, author_id, organization_id, created_at, updated_at, published_at)
        VALUES ('${postId}', 'document', '${slug}', '${title}', 'Documento PDF: ${filename}', 'published', '${AUTHOR_ID}', '${ORG_ID}', datetime('now'), datetime('now'), datetime('now'));
        `;

        // Create Media (Simulated)
        const mediaId = randomUUID();
        // In a real app we'd upload to R2, here we just verify the path logic or assume local serving
        // For now, we'll store the relative path as the URL/Key
        sql += `
        INSERT INTO media (id, filename, mime_type, size, r2_key, author_id, organization_id, created_at)
        VALUES ('${mediaId}', '${filename}', 'application/pdf', 0, 'archivos/${relativePath}', '${AUTHOR_ID}', '${ORG_ID}', datetime('now'));
        `;

        // Link Media to Post (featured image or attachment? For now just media table, but maybe post_meta)
        sql += `
        INSERT INTO post_meta (id, post_id, organization_id, key, value)
        VALUES ('${randomUUID()}', '${postId}', '${ORG_ID}', 'attached_pdf_id', '${mediaId}');
        `;

        // Link Category
        sql += `
        INSERT INTO term_relationships (post_id, term_id, term_order)
        VALUES ('${postId}', 'cat-lib-${categorySlug}', 0);
        `;

        // Update Term Count
        sql += `
        UPDATE terms SET count = count + 1 WHERE id = 'cat-lib-${categorySlug}';
        `;
    }

    console.log(sql);
}

main();
