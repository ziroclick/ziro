/**
 * Code Mapper V3
 * Maps selectors to source code files and line numbers
 * Provides atomic context for LLM to know exactly where to fix
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { join, relative, extname, basename } from 'path';
import { glob } from 'glob';

// ============================================================
// TYPES
// ============================================================

export interface CodeLocation {
    file: string;
    relativePath: string;
    startLine: number;
    endLine: number;
    code: string;
    component?: string;
}

export interface SelectorMapping {
    selector: string;
    locations: CodeLocation[];
    confidence: 'high' | 'medium' | 'low';
    alternatives: string[];
}

export interface ComponentInfo {
    file: string;
    name: string;
    selectors: string[];
    dataTestIds: string[];
    forms: string[];
    buttons: string[];
    inputs: string[];
    isMock: boolean;
    mockIndicators: string[];
}

export interface CodeMapResult {
    scannedFiles: number;
    components: ComponentInfo[];
    selectorMap: Map<string, SelectorMapping>;
    mockFiles: string[];
    timestamp: string;
}

// ============================================================
// CODE MAPPER CLASS
// ============================================================

export class CodeMapper {
    private projectRoot: string;
    private components: ComponentInfo[] = [];
    private selectorMap = new Map<string, SelectorMapping>();

    constructor(projectRoot: string) {
        this.projectRoot = projectRoot;
    }

    /**
     * Scan project and build code map
     */
    async scan(directories: string[] = ['apps', 'src', 'components', 'routes']): Promise<CodeMapResult> {
        console.log('🔍 Scanning codebase for selectors...');

        const files: string[] = [];

        for (const dir of directories) {
            const fullPath = join(this.projectRoot, dir);
            if (existsSync(fullPath)) {
                const found = await this.findSourceFiles(fullPath);
                files.push(...found);
            }
        }

        console.log(`  📁 Found ${files.length} source files`);

        for (const file of files) {
            await this.analyzeFile(file);
        }

        this.buildSelectorMap();

        const mockFiles = this.components
            .filter((c) => c.isMock)
            .map((c) => c.file);

        console.log(`  🧩 Analyzed ${this.components.length} components`);
        console.log(`  🎭 Found ${mockFiles.length} files with mocks`);

        return {
            scannedFiles: files.length,
            components: this.components,
            selectorMap: this.selectorMap,
            mockFiles,
            timestamp: new Date().toISOString(),
        };
    }

    /**
     * Find where a selector is defined in the codebase
     */
    findSelector(selector: string): SelectorMapping | null {
        // Normalize selector
        const normalized = this.normalizeSelector(selector);

        // Direct match
        if (this.selectorMap.has(normalized)) {
            return this.selectorMap.get(normalized)!;
        }

        // Fuzzy search
        for (const [key, mapping] of this.selectorMap) {
            if (key.includes(normalized) || normalized.includes(key)) {
                return { ...mapping, confidence: 'medium' };
            }
        }

        // Search by text content
        const textMatch = selector.match(/:has-text\("([^"]+)"\)/);
        if (textMatch) {
            const text = textMatch[1];
            return this.findByTextContent(text);
        }

        return null;
    }

    /**
     * Get suggested fix for a failing selector
     */
    getSuggestedFix(failedSelector: string, pageUrl: string): {
        suggestion: string;
        file?: string;
        line?: number;
        alternatives: string[];
    } {
        const mapping = this.findSelector(failedSelector);

        if (mapping && mapping.locations.length > 0) {
            const loc = mapping.locations[0];
            return {
                suggestion: `Selector found in ${loc.relativePath}:${loc.startLine}`,
                file: loc.file,
                line: loc.startLine,
                alternatives: mapping.alternatives,
            };
        }

        // Try to infer from URL
        const routeComponent = this.findComponentByRoute(pageUrl);
        if (routeComponent) {
            return {
                suggestion: `Check component: ${routeComponent.file}`,
                file: routeComponent.file,
                alternatives: [
                    ...routeComponent.dataTestIds.map((id) => `[data-testid="${id}"]`),
                    ...routeComponent.buttons.slice(0, 3),
                ],
            };
        }

        return {
            suggestion: 'Selector not found in codebase. May need to add data-testid.',
            alternatives: [],
        };
    }

    // ============================================================
    // PRIVATE METHODS
    // ============================================================

    private async findSourceFiles(dir: string): Promise<string[]> {
        const extensions = ['.svelte', '.vue', '.tsx', '.jsx', '.ts', '.js', '.html'];
        const files: string[] = [];

        const scan = (currentDir: string) => {
            const entries = readdirSync(currentDir);
            for (const entry of entries) {
                const fullPath = join(currentDir, entry);
                const stat = statSync(fullPath);

                if (stat.isDirectory()) {
                    if (!entry.startsWith('.') && entry !== 'node_modules' && entry !== 'dist') {
                        scan(fullPath);
                    }
                } else if (extensions.includes(extname(entry))) {
                    files.push(fullPath);
                }
            }
        };

        scan(dir);
        return files;
    }

    private async analyzeFile(filePath: string): Promise<void> {
        try {
            const content = readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');
            const ext = extname(filePath);

            const component: ComponentInfo = {
                file: filePath,
                name: basename(filePath, ext),
                selectors: [],
                dataTestIds: [],
                forms: [],
                buttons: [],
                inputs: [],
                isMock: false,
                mockIndicators: [],
            };

            // Extract data-testid
            const testIdMatches = content.matchAll(/data-testid=["']([^"']+)["']/g);
            for (const match of testIdMatches) {
                component.dataTestIds.push(match[1]);
                component.selectors.push(`[data-testid="${match[1]}"]`);
            }

            // Extract id attributes
            const idMatches = content.matchAll(/\bid=["']([^"']+)["']/g);
            for (const match of idMatches) {
                if (!match[1].startsWith('{')) { // Skip dynamic IDs
                    component.selectors.push(`#${match[1]}`);
                }
            }

            // Extract buttons with text
            const buttonMatches = content.matchAll(/<button[^>]*>([^<]+)<\/button>/gi);
            for (const match of buttonMatches) {
                const text = match[1].trim();
                if (text && !text.includes('{')) {
                    component.buttons.push(`button:has-text("${text}")`);
                }
            }

            // Extract inputs with name/placeholder
            const inputMatches = content.matchAll(/<input[^>]*(name|placeholder)=["']([^"']+)["'][^>]*>/gi);
            for (const match of inputMatches) {
                const attr = match[1];
                const value = match[2];
                if (!value.includes('{')) {
                    component.inputs.push(`input[${attr}="${value}"]`);
                }
            }

            // Extract forms
            const formMatches = content.matchAll(/<form[^>]*(?:id|name|class)=["']([^"']+)["'][^>]*>/gi);
            for (const match of formMatches) {
                component.forms.push(match[1]);
            }

            // Detect mocks
            const mockPatterns = [
                /\/\/\s*mock/i,
                /\/\*\s*mock/i,
                /faker\./,
                /Math\.random\(\)/,
                /mockData/i,
                /MOCK_/,
                /dummyData/i,
                /testData/i,
                /placeholder.*lorem/i,
            ];

            for (const pattern of mockPatterns) {
                if (pattern.test(content)) {
                    component.isMock = true;
                    const match = content.match(pattern);
                    if (match) {
                        component.mockIndicators.push(match[0]);
                    }
                }
            }

            this.components.push(component);
        } catch (error) {
            // Skip files that can't be read
        }
    }

    private buildSelectorMap(): void {
        for (const component of this.components) {
            for (const selector of component.selectors) {
                const existing = this.selectorMap.get(selector);
                const location: CodeLocation = {
                    file: component.file,
                    relativePath: relative(this.projectRoot, component.file),
                    startLine: this.findSelectorLine(component.file, selector),
                    endLine: this.findSelectorLine(component.file, selector),
                    code: selector,
                    component: component.name,
                };

                if (existing) {
                    existing.locations.push(location);
                } else {
                    this.selectorMap.set(selector, {
                        selector,
                        locations: [location],
                        confidence: 'high',
                        alternatives: [...component.dataTestIds.map((id) => `[data-testid="${id}"]`)],
                    });
                }
            }
        }
    }

    private findSelectorLine(filePath: string, selector: string): number {
        try {
            const content = readFileSync(filePath, 'utf-8');
            const lines = content.split('\n');

            // Extract the key part of selector
            const searchTerms = [
                selector,
                selector.replace(/^\[data-testid="/, '').replace(/"\]$/, ''),
                selector.replace(/^#/, 'id="').replace(/$/, '"'),
            ];

            for (let i = 0; i < lines.length; i++) {
                for (const term of searchTerms) {
                    if (lines[i].includes(term)) {
                        return i + 1;
                    }
                }
            }
        } catch {
            // Ignore
        }
        return 1;
    }

    private normalizeSelector(selector: string): string {
        return selector
            .trim()
            .replace(/\s+/g, ' ')
            .toLowerCase();
    }

    private findByTextContent(text: string): SelectorMapping | null {
        const textLower = text.toLowerCase();

        for (const component of this.components) {
            for (const button of component.buttons) {
                if (button.toLowerCase().includes(textLower)) {
                    return {
                        selector: button,
                        locations: [{
                            file: component.file,
                            relativePath: relative(this.projectRoot, component.file),
                            startLine: this.findSelectorLine(component.file, text),
                            endLine: this.findSelectorLine(component.file, text),
                            code: button,
                            component: component.name,
                        }],
                        confidence: 'medium',
                        alternatives: component.dataTestIds.map((id) => `[data-testid="${id}"]`),
                    };
                }
            }
        }

        return null;
    }

    private findComponentByRoute(url: string): ComponentInfo | null {
        // Extract path from URL
        const path = url.replace(/https?:\/\/[^/]+/, '');
        const routeSegments = path.split('/').filter(Boolean);

        // Try to find matching route file
        for (const component of this.components) {
            const filePath = component.file.toLowerCase();

            // Check for route match
            if (filePath.includes('/routes/')) {
                for (const segment of routeSegments) {
                    if (filePath.includes(segment)) {
                        return component;
                    }
                }
            }

            // Check for +page.svelte in matching path
            if (filePath.includes('+page.svelte')) {
                const routePath = filePath
                    .split('/routes/')[1]
                    ?.replace('+page.svelte', '')
                    .replace(/\([^)]+\)/g, ''); // Remove route groups

                if (path.startsWith('/' + routePath) || routePath?.includes(routeSegments[0])) {
                    return component;
                }
            }
        }

        return null;
    }
}
