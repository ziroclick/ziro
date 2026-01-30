import * as fs from 'fs';
import * as path from 'path';

const PROJ_ROOT = process.cwd();

export interface DbValidationResult {
    pass: boolean;
    checkedTables: number;
    checkedColumns: number;
    issues: {
        type: 'missing_table' | 'missing_column' | 'type_mismatch' | 'extra_field';
        severity: 'error' | 'warning';
        table: string;
        column?: string;
        expected?: string;
        actual?: string;
        message: string;
    }[];
    apiEndpoints: {
        endpoint: string;
        exists: boolean;
    }[];
}

/**
 * Parse a variables.md file and extract DB requirements
 */
function parseVariablesFile(variablesPath: string): {
    tables: { table: string; column: string; type: string; required: boolean }[];
    endpoints: { method: string; endpoint: string }[];
    envVars: string[];
} {
    if (!fs.existsSync(variablesPath)) {
        return { tables: [], endpoints: [], envVars: [] };
    }

    const content = fs.readFileSync(variablesPath, 'utf-8');
    const tables: { table: string; column: string; type: string; required: boolean }[] = [];
    const endpoints: { method: string; endpoint: string }[] = [];
    const envVars: string[] = [];

    // Parse Database Requirements table
    const dbTableRegex = /\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(yes|no)\s*\|/gi;
    let match;
    while ((match = dbTableRegex.exec(content)) !== null) {
        if (match[1].toLowerCase() !== 'table') { // Skip header row
            tables.push({
                table: match[1],
                column: match[2],
                type: match[3],
                required: match[4].toLowerCase() === 'yes'
            });
        }
    }

    // Parse API Endpoints table
    const apiRegex = /\|\s*(GET|POST|PUT|PATCH|DELETE)\s*\|\s*(\/[^\|]+)\s*\|/gi;
    while ((match = apiRegex.exec(content)) !== null) {
        endpoints.push({
            method: match[1].toUpperCase(),
            endpoint: match[2].trim()
        });
    }

    // Parse Environment Variables
    const envRegex = /`(PUBLIC_[A-Z_]+|[A-Z_]+_KEY|[A-Z_]+_SECRET)`/g;
    while ((match = envRegex.exec(content)) !== null) {
        if (!envVars.includes(match[1])) {
            envVars.push(match[1]);
        }
    }

    return { tables, endpoints, envVars };
}

/**
 * Load Drizzle schema and extract table/column definitions
 */
function loadDrizzleSchema(): Map<string, Set<string>> {
    const schemaDir = path.join(PROJ_ROOT, 'packages/api/src/db/schema');
    const tableColumns = new Map<string, Set<string>>();

    if (!fs.existsSync(schemaDir)) {
        console.warn('⚠️ Drizzle schema directory not found');
        return tableColumns;
    }

    // Read all .ts files in schema directory
    const schemaFiles = fs.readdirSync(schemaDir).filter(f => f.endsWith('.ts'));

    for (const file of schemaFiles) {
        const content = fs.readFileSync(path.join(schemaDir, file), 'utf-8');

        // Extract table definitions: export const tableName = sqliteTable('table_name', {...})
        const tableRegex = /export\s+const\s+(\w+)\s*=\s*sqliteTable\s*\(\s*['"](\w+)['"]/g;
        let tableMatch;
        while ((tableMatch = tableRegex.exec(content)) !== null) {
            const tableName = tableMatch[2];
            tableColumns.set(tableName, new Set());

            // Extract column definitions within this table
            // Look for patterns like: columnName: text('column_name') or columnName: integer('column_name')
            const columnRegex = /(\w+)\s*:\s*(?:text|integer|real|blob|datetime)\s*\(\s*['"](\w+)['"]\)/g;
            let columnMatch;

            // Get the block of code for this table (simplified approach)
            const tableStart = tableMatch.index;
            const nextExport = content.indexOf('export', tableStart + 1);
            const tableBlock = content.slice(tableStart, nextExport > -1 ? nextExport : undefined);

            while ((columnMatch = columnRegex.exec(tableBlock)) !== null) {
                tableColumns.get(tableName)?.add(columnMatch[2]);
            }
        }
    }

    return tableColumns;
}

/**
 * Check if API routes exist
 */
function checkApiRoutes(endpoints: { method: string; endpoint: string }[]): {
    endpoint: string;
    exists: boolean;
}[] {
    const routesDir = path.join(PROJ_ROOT, 'packages/api/src/routes');
    const results: { endpoint: string; exists: boolean }[] = [];

    if (!fs.existsSync(routesDir)) {
        return endpoints.map(e => ({ endpoint: `${e.method} ${e.endpoint}`, exists: false }));
    }

    // Get all route files
    const routeFiles: string[] = [];
    const walk = (dir: string) => {
        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                walk(fullPath);
            } else if (file.endsWith('.ts')) {
                routeFiles.push(fullPath);
            }
        }
    };
    walk(routesDir);

    // Check each endpoint
    for (const ep of endpoints) {
        const exists = routeFiles.some(file => {
            const content = fs.readFileSync(file, 'utf-8');
            // Look for route patterns like: .get('/', ...) or app.post('/posts', ...)
            const routePattern = ep.endpoint.replace(/:\w+/g, '\\S+').replace(/\//g, '\\/');
            const regex = new RegExp(`\\.(${ep.method.toLowerCase()})\\s*\\(\\s*['"]${routePattern}['"]`, 'i');
            return regex.test(content);
        });
        results.push({ endpoint: `${ep.method} ${ep.endpoint}`, exists });
    }

    return results;
}

/**
 * Validate a page's variables.md against actual DB schema and API routes
 */
export async function validateDbAlignment(variablesPath: string): Promise<DbValidationResult> {
    const pageName = path.basename(path.dirname(variablesPath));
    console.log(`🗄️ Validating DB alignment for ${pageName}...`);

    const { tables, endpoints } = parseVariablesFile(variablesPath);

    if (tables.length === 0 && endpoints.length === 0) {
        console.log(`   ℹ️ No DB/API requirements found in variables.md`);
        return {
            pass: true,
            checkedTables: 0,
            checkedColumns: 0,
            issues: [],
            apiEndpoints: []
        };
    }

    const schema = loadDrizzleSchema();
    const issues: DbValidationResult['issues'] = [];
    const checkedTables = new Set<string>();

    // Check each required table/column
    for (const { table, column, required } of tables) {
        checkedTables.add(table);

        if (!schema.has(table)) {
            issues.push({
                type: 'missing_table',
                severity: 'error',
                table,
                message: `Table '${table}' not found in Drizzle schema`
            });
            continue;
        }

        const columns = schema.get(table)!;
        if (!columns.has(column)) {
            issues.push({
                type: 'missing_column',
                severity: required ? 'error' : 'warning',
                table,
                column,
                message: `Column '${column}' not found in table '${table}'`
            });
        }
    }

    // Check API endpoints
    const apiResults = endpoints.length > 0 ? checkApiRoutes(endpoints) : [];

    const missingEndpoints = apiResults.filter(r => !r.exists);
    for (const missing of missingEndpoints) {
        issues.push({
            type: 'missing_column', // reusing type for simplicity
            severity: 'error',
            table: 'API',
            message: `Endpoint '${missing.endpoint}' not found in routes`
        });
    }

    const pass = issues.filter(i => i.severity === 'error').length === 0;

    console.log(`   ${pass ? '✅' : '❌'} ${pageName}: ${issues.length} issues found`);

    return {
        pass,
        checkedTables: checkedTables.size,
        checkedColumns: tables.length,
        issues,
        apiEndpoints: apiResults
    };
}

/**
 * Validate all pages in specs directory
 */
export async function validateAllPages(specDir: string): Promise<Map<string, DbValidationResult>> {
    const results = new Map<string, DbValidationResult>();

    const walk = (dir: string) => {
        if (!fs.existsSync(dir)) return;

        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                walk(fullPath);
            } else if (file === 'variables.md') {
                const pagePath = path.relative(specDir, path.dirname(fullPath));
                validateDbAlignment(fullPath).then(result => {
                    results.set(pagePath, result);
                });
            }
        }
    };

    walk(specDir);
    return results;
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    if (args.length < 1) {
        console.log('Usage: npx tsx db-validator.ts <path/to/variables.md>');
        console.log('   or: npx tsx db-validator.ts --all <specs-dir>');
        process.exit(1);
    }

    if (args[0] === '--all') {
        validateAllPages(args[1] || 'specs/admin').then(results => {
            console.log('\n📊 DB Validation Summary:');
            for (const [page, result] of results) {
                console.log(`  ${result.pass ? '✅' : '❌'} ${page}: ${result.issues.length} issues`);
            }
        });
    } else {
        validateDbAlignment(args[0]).then(result => {
            console.log('\n📊 DB Validation Result:');
            console.log(JSON.stringify(result, null, 2));
        });
    }
}
