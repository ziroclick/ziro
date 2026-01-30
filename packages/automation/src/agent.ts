
import { chromium, type Page, type Browser } from 'playwright';
import { LLMClient } from './llm.js';
import { CONFIG } from './config.js';
import chalk from 'chalk';
import readline from 'readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askUser = (question: string): Promise<string> => {
    return new Promise(resolve => {
        rl.question(question, answer => resolve(answer));
    });
};

// Helper to simplify DOM for LLM
async function getPageState(page: Page): Promise<string> {
    // Extract interactive elements and their state
    return await page.evaluate(() => {
        const interactive = document.querySelectorAll('button, a, input, select, textarea, [role="button"]');
        let output = '';

        interactive.forEach((el, index) => {
            const element = el as HTMLElement;
            if (element.offsetParent === null) return; // Skip hidden elements

            let label = '';
            if (element.tagName === 'INPUT') {
                const input = element as HTMLInputElement;
                label = input.placeholder || input.name || input.id;
                // Check for associated label
                if (input.id) {
                    const labelEl = document.querySelector(`label[for="${input.id}"]`);
                    if (labelEl) label += ` (Label: ${labelEl.textContent?.trim()})`;
                }
            } else {
                label = element.textContent?.trim() || '';
            }

            // Generate a simple selector path or use ID/Class
            let selector = element.tagName.toLowerCase();
            if (element.id) selector += `#${element.id}`;
            else if (element.className) selector += `.${element.className.split(' ')[0]}`;

            // Add text match for robustness
            if (label && !element.id) {
                selector += `[text="${label}"]`;
            }

            output += `[${index}] ${element.tagName} | Label: "${label}" | Selector: "${selector}" | Value: "${(element as HTMLInputElement).value || ''}"\n`;
        });

        return output || 'No interactive elements found (Page might be loading or empty).';
    });
}

async function highlightElement(page: Page, selector: string) {
    try {
        // Try to find the element first
        // Note: The LLM might give a simplified selector, we might need to be smarter here
        // For now, let's assume the LLM uses the "Selector" field we gave it, or a text locator

        // If selector looks like a CSS selector
        if (selector.startsWith('[') || selector.startsWith('.') || selector.startsWith('#') || selector.includes('>')) {
            await page.locator(selector).first().highlight();
        } else {
            // Try text match
            await page.getByText(selector).first().highlight();
        }
    } catch (e) {
        // Ignore highlight errors
    }
}

async function executeAction(page: Page, action: any) {
    console.log(chalk.green(`Executing: ${action.action} on ${action.selector}`));

    if (action.action === 'wait') {
        await page.waitForTimeout(2000);
        return;
    }

    if (action.action === 'wait_for_user') {
        console.log(chalk.yellow('⚠️  AGENT REQUESTS USER INTERVENTION'));
        console.log(chalk.yellow(`Reason: ${action.reasoning}`));
        await askUser('Press Enter when you have completed the manual step...');
        return;
    }

    // Resolve locator
    let locator;
    // Heuristic to find the element
    if (action.selector.includes('text=')) {
        locator = page.getByText(action.selector.replace('text=', '').replace(/"/g, ''));
    } else if (action.selector.startsWith('/') || action.selector.startsWith('xpath=')) {
        locator = page.locator(action.selector);
    } else {
        // Try standard CSS
        try {
            locator = page.locator(action.selector).first();
            if (await locator.count() === 0) {
                // Fallback: Try by label/placeholder/text
                locator = page.getByLabel(action.selector).or(page.getByPlaceholder(action.selector)).or(page.getByText(action.selector));
            }
        } catch (e) {
            locator = page.getByText(action.selector);
        }
    }

    if (action.action === 'click') {
        await locator.click();
    } else if (action.action === 'type') {
        await locator.fill(action.value);
    }
}

export async function runAgent() {
    console.log(chalk.cyan('🚀 Starting Brevo Onboarding Agent...'));

    const browser = await chromium.launch({
        headless: false, // Must be headed for user interaction
        slowMo: 100 // Slow down slightly for visibility
    });

    const context = await browser.newContext({
        viewport: { width: 1280, height: 800 }
    });

    const page = await context.newPage();
    const llm = new LLMClient();
    const previousActions: string[] = [];

    try {
        await page.goto(CONFIG.target.url);
        await page.waitForLoadState('domcontentloaded');

        let step = 0;
        const maxSteps = 50;

        while (step < maxSteps) {
            console.log(chalk.gray(`\n--- Step ${step + 1} ---`));

            // 1. Get State
            await page.waitForTimeout(1000); // Wait for animations
            const state = await getPageState(page);

            // 2. Ask LLM
            const response = await llm.getAction(state, previousActions);

            console.log(chalk.magenta(`Reasoning: ${response.reasoning}`));

            if (response.action === 'finish') {
                console.log(chalk.green('🎉 Goal Achieved!'));
                break;
            }

            // 3. Execute
            try {
                await executeAction(page, response);
                previousActions.push(`${response.action} on ${response.selector}`);
            } catch (e: any) {
                console.error(chalk.red(`Action Failed: ${e.message}`));
                previousActions.push(`FAILED: ${response.action} on ${response.selector} - Error: ${e.message}`);
            }

            step++;
        }

    } catch (error) {
        console.error(chalk.red('Fatal Error:'), error);
    } finally {
        console.log(chalk.cyan('Agent session ended. Closing browser in 5 seconds...'));
        await new Promise(r => setTimeout(r, 5000));
        await browser.close();
        rl.close();
    }
}
