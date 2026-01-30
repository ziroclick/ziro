import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const HEAL_LOG_PATH = path.resolve(process.cwd(), 'reports/sentinel/SELF_HEAL_LOG.md');

export interface HealAttempt {
    testFile: string;
    error: string;
    suggestion: string;
    patchApplied: boolean;
    testRerun: boolean;
    success: boolean;
    reverted: boolean;
    timestamp: string;
}

// Initialize log file
if (!fs.existsSync(path.dirname(HEAL_LOG_PATH))) {
    fs.mkdirSync(path.dirname(HEAL_LOG_PATH), { recursive: true });
}
if (!fs.existsSync(HEAL_LOG_PATH)) {
    fs.writeFileSync(HEAL_LOG_PATH, '# 🩹 Self-Healing Log\n\n');
}

/**
 * Create a backup of a file before patching
 */
function createBackup(filePath: string): string {
    const backupPath = `${filePath}.backup.${Date.now()}`;
    fs.copyFileSync(filePath, backupPath);
    return backupPath;
}

/**
 * Restore a file from backup
 */
function restoreBackup(backupPath: string, originalPath: string): void {
    if (fs.existsSync(backupPath)) {
        fs.copyFileSync(backupPath, originalPath);
        fs.unlinkSync(backupPath);
    }
}

/**
 * Apply a simple patch to a file
 * Supports formats:
 * - Replace line N with "content"
 * - Replace "old text" with "new text"
 */
export function applyPatch(
    filePath: string,
    suggestion: string
): { success: boolean; backup: string; error?: string } {
    if (!fs.existsSync(filePath)) {
        return { success: false, backup: '', error: 'File not found' };
    }

    const backup = createBackup(filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    try {
        // Pattern 1: Replace line N with "content"
        const lineReplaceMatch = suggestion.match(/replace\s+line\s+(\d+)\s+with\s+["`'](.+)["`']/i);
        if (lineReplaceMatch) {
            const lineNum = parseInt(lineReplaceMatch[1]) - 1;
            const newContent = lineReplaceMatch[2];
            if (lineNum >= 0 && lineNum < lines.length) {
                lines[lineNum] = newContent;
                fs.writeFileSync(filePath, lines.join('\n'));
                return { success: true, backup };
            }
        }

        // Pattern 2: Replace "old" with "new"
        const textReplaceMatch = suggestion.match(/replace\s+["`'](.+?)["`']\s+with\s+["`'](.+?)["`']/is);
        if (textReplaceMatch) {
            const oldText = textReplaceMatch[1];
            const newText = textReplaceMatch[2];
            if (content.includes(oldText)) {
                const newContent = content.replace(oldText, newText);
                fs.writeFileSync(filePath, newContent);
                return { success: true, backup };
            }
        }

        // Pattern 3: Code block replacement
        const codeBlockMatch = suggestion.match(/```(?:diff|typescript|javascript)?\n?([\s\S]+?)```/);
        if (codeBlockMatch) {
            // Try to find and apply diff markers
            const diffContent = codeBlockMatch[1];
            const removeLine = diffContent.match(/^-\s*(.+)$/m);
            const addLine = diffContent.match(/^\+\s*(.+)$/m);

            if (removeLine && addLine) {
                const oldLine = removeLine[1].trim();
                const newLine = addLine[1].trim();
                if (content.includes(oldLine)) {
                    const newContent = content.replace(oldLine, newLine);
                    fs.writeFileSync(filePath, newContent);
                    return { success: true, backup };
                }
            }
        }

        return { success: false, backup, error: 'Could not parse patch format' };

    } catch (error) {
        return { success: false, backup, error: String(error) };
    }
}

/**
 * Revert a patch by restoring from backup
 */
export function revertPatch(backupPath: string, originalPath: string): boolean {
    try {
        restoreBackup(backupPath, originalPath);
        return true;
    } catch {
        return false;
    }
}

/**
 * Run a single Playwright test and return result
 */
export async function runSingleTest(testPath: string): Promise<{
    success: boolean;
    output: string;
    duration: number;
}> {
    const startTime = Date.now();

    try {
        const { stdout, stderr } = await execAsync(
            `npx playwright test "${testPath}" --reporter=line`,
            { cwd: process.cwd(), timeout: 60000 }
        );

        return {
            success: true,
            output: stdout,
            duration: Date.now() - startTime
        };
    } catch (error: any) {
        return {
            success: false,
            output: error.stderr || error.message,
            duration: Date.now() - startTime
        };
    }
}

/**
 * Log a healing attempt
 */
function logHealAttempt(attempt: HealAttempt): void {
    const entry = `
## [${attempt.timestamp}] ${attempt.success ? '✅ HEALED' : '❌ FAILED'}

**Test:** \`${attempt.testFile}\`

**Error:**
\`\`\`
${attempt.error.slice(0, 500)}
\`\`\`

**Suggested Fix:**
${attempt.suggestion.slice(0, 500)}

**Result:**
- Patch Applied: ${attempt.patchApplied ? 'Yes' : 'No'}
- Test Re-run: ${attempt.testRerun ? 'Yes' : 'No'}
- Success: ${attempt.success ? 'Yes' : 'No'}
- Reverted: ${attempt.reverted ? 'Yes' : 'No'}

---
`;

    fs.appendFileSync(HEAL_LOG_PATH, entry);
}

/**
 * Attempt to self-heal a failing test
 */
export async function attemptSelfHeal(
    testPath: string,
    error: string,
    suggestion: string
): Promise<HealAttempt> {
    const attempt: HealAttempt = {
        testFile: testPath,
        error,
        suggestion,
        patchApplied: false,
        testRerun: false,
        success: false,
        reverted: false,
        timestamp: new Date().toISOString()
    };

    console.log(`🩹 Attempting self-heal for ${path.basename(testPath)}...`);

    // 1. Apply the patch
    const patchResult = applyPatch(testPath, suggestion);
    attempt.patchApplied = patchResult.success;

    if (!patchResult.success) {
        console.log(`   ❌ Could not apply patch: ${patchResult.error}`);
        logHealAttempt(attempt);
        return attempt;
    }

    console.log(`   ✏️ Patch applied`);

    // 2. Re-run the specific test
    const testResult = await runSingleTest(testPath);
    attempt.testRerun = true;
    attempt.success = testResult.success;

    if (testResult.success) {
        console.log(`   ✅ Test now passes! (${testResult.duration}ms)`);
        // Clean up backup
        if (patchResult.backup && fs.existsSync(patchResult.backup)) {
            fs.unlinkSync(patchResult.backup);
        }
    } else {
        console.log(`   ❌ Test still fails. Reverting...`);
        // Revert the patch
        if (patchResult.backup) {
            attempt.reverted = revertPatch(patchResult.backup, testPath);
            console.log(`   ↩️ Reverted to original`);
        }
    }

    logHealAttempt(attempt);
    return attempt;
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
    const args = process.argv.slice(2);

    if (args.length < 3) {
        console.log('Usage: npx tsx self-healer.ts <test-file> "<error>" "<suggestion>"');
        process.exit(1);
    }

    const [testPath, error, suggestion] = args;

    attemptSelfHeal(testPath, error, suggestion).then(result => {
        console.log('\n📊 Heal Attempt Result:');
        console.log(JSON.stringify(result, null, 2));
        process.exit(result.success ? 0 : 1);
    });
}
