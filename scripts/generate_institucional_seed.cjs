
const fs = require('fs');
const path = require('path');

const adecraPath = path.join(__dirname, '../user/adecra/adecra-cedim.html');
const staffPath = path.join(__dirname, '../user/adecra/staff.html');
const seedPath = path.join(__dirname, '../seed_production.sql');

try {
    const adecraHtml = fs.readFileSync(adecraPath, 'utf8');
    const staffHtml = fs.readFileSync(staffPath, 'utf8');

    // Extract content logic - get everything inside <main>
    function extractMain(html) {
        const match = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
        return match ? match[1].trim() : '';
    }

    const adecraContent = extractMain(adecraHtml);
    const staffContent = extractMain(staffHtml);

    if (!adecraContent || !staffContent) {
        console.error('Failed to extract content from one of the files');
        process.exit(1);
    }

    // Create JSON structure
    const adecraJson = JSON.stringify([{
        type: "ziro:html",
        props: { content: adecraContent }
    }]);

    const staffJson = JSON.stringify([{
        type: "ziro:html",
        props: { content: staffContent }
    }]);

    // Escape for SQL
    const escapeSql = (str) => str.replace(/'/g, "''");

    const sql = `
-- Generated Institucional Pages
INSERT OR REPLACE INTO posts (id, organization_id, type, slug, title, content, status, author_id, created_at, updated_at, published_at) VALUES 
('page-adecra-institucional', 'org-adecra', 'page', 'institucional', 'Adecra+Cedim', '${escapeSql(adecraJson)}', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z'),
('page-adecra-staff', 'org-adecra', 'page', 'institucional/staff', 'Staff y Autoridades', '${escapeSql(staffJson)}', 'published', 'user-adecra-admin', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z', '2026-01-10T00:00:00.000Z');
`;

    fs.appendFileSync(seedPath, sql);
    console.log('Successfully appended Institucional and Staff pages to seed_production.sql');

} catch (err) {
    console.error('Error:', err);
    process.exit(1);
}
