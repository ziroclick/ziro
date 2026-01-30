
import { seed } from './seed-properties';

// Mock D1Database for SQL generation
const createMockDB = () => {
    return {
        prepare: (query: string) => {
            return {
                bind: (...args: any[]) => {
                    return {
                        run: async () => {
                            let sql = query;
                            const parts = sql.split('?');
                            let result = parts[0];

                            for (let i = 0; i < args.length; i++) {
                                let val = args[i];
                                if (typeof val === 'string') {
                                    // Escape single quotes
                                    val = `'${val.replace(/'/g, "''")}'`;
                                } else if (val === null || val === undefined) {
                                    val = 'NULL';
                                } else if (typeof val === 'object' && val instanceof Date) {
                                    val = `'${val.toISOString()}'`;
                                } else if (typeof val === 'object') {
                                    // JSON
                                    val = `'${JSON.stringify(val).replace(/'/g, "''")}'`;
                                }

                                result += val + (parts[i + 1] || '');
                            }

                            // Remove newlines and extra spaces for cleaner output
                            result = result.replace(/\s+/g, ' ').trim();
                            console.log(result + ';');
                        }
                    };
                }
            };
        }
    } as any;
};

async function main() {
    const db = createMockDB();

    // Clean slate
    console.log("DELETE FROM users;");
    console.log("DELETE FROM posts;");
    console.log("DELETE FROM terms;");
    console.log("DELETE FROM term_relationships;");
    console.log("DELETE FROM property_data;");

    await seed(db);
}

main().catch(console.error);
