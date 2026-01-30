import * as fs from 'fs';
import * as path from 'path';

const SPECS_DIR = path.resolve('specs/admin');
const TESTS_DIR = path.resolve('tests/generated');

function scan(dir: string) {
    for (const f of fs.readdirSync(dir)) {
        const full = path.join(dir, f);
        if (fs.statSync(full).isDirectory()) scan(full);
        else if (f === 'use-cases.md') {
            const relDir = path.dirname(path.relative(SPECS_DIR, full));
            const testFile = path.join(TESTS_DIR, relDir, 'spec.ts');
            if (!fs.existsSync(testFile)) {
                console.log(relDir);
            }
        }
    }
}
scan(SPECS_DIR);
