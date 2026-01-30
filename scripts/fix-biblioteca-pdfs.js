
import fs from 'fs';
import path from 'path';

const rawPath = path.join(process.cwd(), 'user/adecra/biblioteca_export/posts_raw.json');
const destPath = path.join(process.cwd(), 'apps/web/src/lib/data/biblioteca/posts.json');

// Helper to extract PDF URL from shortcode
function extractPdfUrl(content) {
    if (!content) return '';
    // Look for [pdf-embedder url="..."]
    // Since we fix the escapes before parsing, the content string should have normal parsing.
    // The url inside the string might still be encoded or just a string.

    const match = content.match(/\[pdf-embedder url="([^"]+)"/);
    if (match && match[1]) {
        return match[1];
    }
    // Also try simple regex just in case
    const urlMatch = content.match(/https:\/\/biblioteca\.adecra\.org\.ar\/wp-content\/uploads\/[^"]+\.pdf/);
    if (urlMatch) {
        return urlMatch[0];
    }
    return '';
}

try {
    const rawData = fs.readFileSync(rawPath, 'latin1');

    let posts = [];

    // Attempt to parse line by line
    const lines = rawData.trim().split('\n');
    console.log(`Found ${lines.length} lines.`);

    posts = lines.map((line, index) => {
        if (!line.trim()) return null;
        try {
            let cleanLine = line.trim().replace(/,$/, '');

            // Fix malformed escaped quotes: \\" -> \"
            // The dump has double-escaped quotes inside strings like [pdf-embedder url=\\"...\\"]
            // This breaks standard JSON parsing because \\" parses as literal \ followed by ", ending the string early.
            // We want it to be parsed as an escaped quote \" inside the string.
            cleanLine = cleanLine.replace(/\\\\"/g, '\\"');

            return JSON.parse(cleanLine);
        } catch (err) {
            console.error(`Failed to parse line ${index + 1}:`, err.message);
            // console.error('Line prefix:', line.substring(0, 100));
            return null;
        }
    }).filter(Boolean);

    console.log(`Successfully parsed ${posts.length} posts.`);

    const cleanedPosts = posts.map(post => {
        const correctUrl = extractPdfUrl(post.content);

        // Ensure valid UTF-8 strings if possible (Iconv usage would be better but simple pass-through might work if node handles latin1->utf8 internal conversion on read)
        // Since we read as 'latin1', JS strings are UTF-16. Writing them out as UTF-8 (default) should handle conversion if chars were mapped correctly.

        return {
            id: String(post.id),
            title: post.title,
            slug: post.slug,
            publishedAt: post.published_at,
            categories: post.categories || [],
            pdfUrl: correctUrl,
            excerpt: ''
        };
    });

    // Write to destination
    fs.writeFileSync(destPath, JSON.stringify(cleanedPosts, null, 2));
    console.log(`Successfully wrote ${cleanedPosts.length} posts to ${destPath}`);

    const withPdf = cleanedPosts.filter(p => p.pdfUrl).length;
    console.log(`Posts with PDF URL: ${withPdf}/${cleanedPosts.length}`);

    if (cleanedPosts.length > 0) {
        console.log('Sample URL:', cleanedPosts[0].pdfUrl);
    }

} catch (error) {
    console.error('Error processing posts:', error);
}
