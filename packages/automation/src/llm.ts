
import OpenAI from 'openai';
import { CONFIG } from './config.js';
import chalk from 'chalk';

export class LLMClient {
    private clients: OpenAI[];
    private currentClientIndex = 0;

    constructor() {
        this.clients = CONFIG.llm.endpoints.map(baseURL =>
            new OpenAI({
                baseURL,
                apiKey: 'lm-studio', // Usually ignored by local servers
            })
        );
    }

    private getClient(): OpenAI {
        // Simple round-robin or just pick first for now
        // If one fails, we could try the other
        const client = this.clients[this.currentClientIndex];
        this.currentClientIndex = (this.currentClientIndex + 1) % this.clients.length;
        return client;
    }

    async getAction(pageState: string, previousActions: string[]): Promise<any> {
        const client = this.getClient();

        const systemPrompt = `
You are an autonomous browser agent. Your goal is: "${CONFIG.target.goal}".
You are currently on a webpage. You will receive the simplified state of the page (interactive elements).
You must decide the next action to take to progress towards the goal.

User Data to use:
${JSON.stringify(CONFIG.user, null, 2)}

Instructions:
1. Analyze the page state.
2. Determine the best next step (fill a form, click a button, or wait).
3. If you see a CAPTCHA or a PIN request that you cannot handle, return "WAIT_FOR_USER".
4. Return your response in strict JSON format.

Response Format:
{
  "action": "type" | "click" | "wait" | "finish" | "wait_for_user",
  "selector": "css_selector_or_label",
  "value": "text_to_type_if_type_action",
  "reasoning": "explanation of why you chose this action"
}

Note: 
- For "selector", prefer using text content or stable attributes if IDs are complex.
- If you need to select a dropdown option, use "click" on the dropdown then "click" on the option in the next step, or try to "type" if it's a combobox.
- If the page seems to be loading, return "wait".
`;

        const userPrompt = `
Current Page State:
${pageState}

Previous Actions:
${previousActions.join('\n')}

What is the next action?
`;

        try {
            console.log(chalk.blue('🤖 Asking LLM...'));
            const completion = await client.chat.completions.create({
                model: CONFIG.llm.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: CONFIG.llm.temperature,
                response_format: { type: 'json_object' }
            });

            const content = completion.choices[0].message.content;
            if (!content) throw new Error('Empty response from LLM');

            return JSON.parse(content);
        } catch (error) {
            console.error(chalk.red('LLM Error:'), error);
            // Fallback or retry logic could go here
            throw error;
        }
    }
}
