/**
 * Mock Detector V3
 * Detects mock data, fake implementations, and test data in codebase
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, extname, relative } from 'path';

// ============================================================
// TYPES
// ============================================================

export interface MockDetection {
    file: string;
    relativePath: string;
    type: 'mock_data' | 'faker' | 'random' | 'placeholder' | 'todo' | 'hardcoded';
    indicator: string;
    line: number;
    severity: 'high' | 'medium' | 'low';
    context: string;
}

export interface MockReport {
    scannedFiles: number;
    totalMocks: number;
    detections: MockDetection[];
    byType: Record<string, number>;
    byFile: Record<string, MockDetection[]>;
    timestamp: string;
}

// ============================================================
// MOCK PATTERNS
// ============================================================

const MOCK_PATTERNS: { pattern: RegExp; type: MockDetection['type']; severity: MockDetection['severity'] }[] = [
    // Comments
    { pattern: /\/\/\s*(?:mock|fake|dummy|test|TODO|FIXME|HACK)/i, type: 'todo', severity: 'medium' },
    { pattern: /\/\*\s*(?:mock|fake|dummy|test)/i, type: 'todo', severity: 'medium' },

    // Faker library
    { pattern: /faker\.\w+/i, type: 'faker', severity: 'high' },
    { pattern: /@faker-js\/faker/i, type: 'faker', severity: 'high' },

    // Random data
    { pattern: /Math\.random\(\)/i, type: 'random', severity: 'medium' },
    { pattern: /crypto\.randomUUID/i, type: 'random', severity: 'low' },
    { pattern: /uuid\(\)/i, type: 'random', severity: 'low' },

    // Mock objects
    { pattern: /(?:const|let|var)\s+mock\w+\s*=/i, type: 'mock_data', severity: 'high' },
    { pattern: /MOCK_[A-Z_]+/i, type: 'mock_data', severity: 'high' },
    { pattern: /mockData/i, type: 'mock_data', severity: 'high' },
    { pattern: /dummyData/i, type: 'mock_data', severity: 'high' },
    { pattern: /testData/i, type: 'mock_data', severity: 'medium' },
    { pattern: /sampleData/i, type: 'mock_data', severity: 'medium' },

    // Placeholder content
    { pattern: /lorem\s*ipsum/i, type: 'placeholder', severity: 'medium' },
    { pattern: /placeholder/i, type: 'placeholder', severity: 'low' },
    { pattern: /example\.com/i, type: 'placeholder', severity: 'low' },
    { pattern: /test@test/i, type: 'placeholder', severity: 'medium' },
    { pattern: /xxx+/i, type: 'placeholder', severity: 'low' },

    // Hardcoded values
    { pattern: /password\s*[:=]\s*["'][^"']{1,20}["']/i, type: 'hardcoded', severity: 'high' },
    { pattern: /api[_-]?key\s*[:=]\s*["'][^"']+["']/i, type: 'hardcoded', severity: 'high' },
    { pattern: /secret\s*[:=]\s*["'][^"']+["']/i, type: 'hardcoded', severity: 'high' },

    // Console logs (may indicate debugging)
    { pattern: /console\.(log|debug|warn)\(/i, type: 'todo', severity: 'low' },

    // Feature flags / dev mode
    { pattern: /isDev|isTest|isDebug/i, type: 'mock_data', severity: 'low' },
    { pattern: /process\.env\.NODE_ENV\s*[!=]==?\s*["']development["']/i, type: 'mock_data', severity: 'low' },
];

// ============================================================
// MOCK DETECTOR CLASS
// ============================================================

export class MockDetector {
    private projectRoot: string;
    private detections: MockDetection[] = [];

    constructor(projectRoot: string) {
        this.projectRoot = projectRoot;
    }

    /**
     * Scan project for mocks
     */
    async scan(directories: string[] = ['apps', 'src', 'packages']): Promise<MockReport> {
        console.log('🎭 Scanning for mocks and fake data...');

        let scannedFiles = 0;

        for (const dir of directories) {
            const fullPath = join(this.projectRoot, dir);
            if (existsSync(fullPath)) {
                scannedFiles += await this.scanDirectory(fullPath);
            }
        }

        // Build report
        const byType: Record<string, number> = {};
        const byFile: Record<string, MockDetection[]> = {};

        for (const detection of this.detections) {
            byType[detection.type] = (byType[detection.type] || 0) + 1;

            if (!byFile[detection.relativePath]) {
                byFile[detection.relativePath] = [];
            }
            byFile[detection.relativePath].push(detection);
        }

        console.log(`  📁 Scanned ${scannedFiles} files`);
        console.log(`  🎭 Found ${this.detections.length} potential mocks`);

        return {
            scannedFiles,
            totalMocks: this.detections.length,
            detections: this.detections,
            byType,
            byFile,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Check if a specific file contains mocks
     */
    checkFile(filePath: string): MockDetection[] {
        return this.detections.filter((d) => d.file === filePath);
    }

    /**
     * Get high-severity mocks only
     */
    getHighSeverity(): MockDetection[] {
        return this.detections.filter((d) => d.severity === 'high');
    }

    // ============================================================
    // PRIVATE METHODS
    // ============================================================

    private async scanDirectory(dir: string): Promise<number> {
        const extensions = ['.ts', '.tsx', '.js', '.jsx', '.svelte', '.vue'];
        let count = 0;

        const scan = (currentDir: string) => {
            const entries = readdirSync(currentDir);

            for (const entry of entries) {
                const fullPath = join(currentDir, entry);

                try {
                    const stat = statSync(fullPath);

                    if (stat.isDirectory()) {
                        // Skip certain directories
                        if (['node_modules', 'dist', '.git', 'build', '.svelte-kit'].includes(entry)) {
                            continue;
                        }
                        scan(fullPath);
                    } else if (extensions.includes(extname(entry))) {
                        this.analyzeFile(fullPath);
                        count++;
                    }
                } catch {
                    // Skip inaccessible files
                }
            }
        };

        scan(dir);
        return count;
    }

    private analyzeFile(filePath: string): void {
        try {
            const content = readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');
            const relativePath = relative(this.projectRoot, filePath);

            // Skip test files themselves
            if (relativePath.includes('.test.') || relativePath.includes('.spec.') || relativePath.includes('__tests__')) {
                return;
            }

            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];

                for (const { pattern, type, severity } of MOCK_PATTERNS) {
                    const match = line.match(pattern);
                    if (match) {
                        // Avoid duplicates
                        const exists = this.detections.some(
                            (d) => d.file === filePath && d.line === i + 1 && d.type === type
                        );

                        if (!exists) {
                            this.detections.push({
                                file: filePath,
                                relativePath,
                                type,
                                indicator: match[0],
                                line: i + 1,
                                severity,
                                context: line.trim().substring(0, 100),
                            });
                        }
                    }
                }
            }
        } catch {
            // Skip files that can't be read
        }
    }
}

/**
 * Quick check if a value looks like mock/test data
 */
export function isMockValue(value: unknown): boolean {
    if (typeof value !== 'string') return false;

    const mockPatterns = [
        /^test/i,
        /^mock/i,
        /^fake/i,
        /^dummy/i,
        /lorem ipsum/i,
        /example\.com/i,
        /123456/,
        /password123/i,
        /^xxx+$/i,
    ];

    return mockPatterns.some((p) => p.test(value));
}
