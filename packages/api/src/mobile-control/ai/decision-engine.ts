
import { UIState } from './vision-service';
import { DeviceCommand } from '../types';

/**
 * Decision Engine (The Brain)
 * Decides what to do based on what it sees.
 */

export interface IDecisionEngine {
    decide(objective: string, uiState: UIState, deviceId: string): Promise<DeviceCommand | null>;
}

// LM Studio Decision Engine (OpenAI Compatible)
export class LMStudioDecisionEngine implements IDecisionEngine {
    private apiUrl = 'http://192.168.31.48:1234/v1/chat/completions';
    private modelId = 'local-model';

    async decide(objective: string, uiState: UIState, _deviceId: string): Promise<DeviceCommand | null> {
        console.log(`[Decision] Planning for: "${objective}"`);

        const prompt = `
    You are an Android automation agent.
    Objective: "${objective}"
    
    Current Screen Elements:
    ${JSON.stringify(uiState.elements, null, 2)}
    
    Decide the NEXT single action.
    Return JSON format only.
    Supported Actions:
    1. TAP: { "type": "TAP", "params": { "x": 123, "y": 456 }, "reason": "Explanation" }
    2. TYPE: { "type": "TYPE", "params": { "text": "Hello" }, "reason": "Explanation" }
    3. WAIT: { "type": "WAIT", "reason": "Waiting for load" }
    4. DONE: { "type": "DONE", "reason": "Objective complete" }
    
    Choose the element that best matches the objective.
    Calculated 'x' and 'y' must be within 'bounds' of the target element.
    `;

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: this.modelId,
                    messages: [
                        { role: "system", content: "You are a precise mobile automation assistant. Output valid JSON only." },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.1,
                    max_tokens: 200,
                    stream: false
                })
            });

            if (!response.ok) {
                throw new Error(`LM Studio Error: ${response.status}`);
            }

            const data = await response.json() as any;
            const content = data.choices[0]?.message?.content || "{}";
            console.log('[Decision] Raw Response:', content);

            const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
            const action = JSON.parse(cleanJson);

            if (action.type === 'TAP') {
                const cmd: DeviceCommand = {
                    id: Math.random().toString(36).substring(7),
                    type: 'TAP',
                    params: { x: action.params?.x || 500, y: action.params?.y || 1000 },
                    timestamp: Date.now()
                };
                return cmd;
            }

            // TODO: Handle TYPE, DONE, etc
            return null;

        } catch (error) {
            console.error('[Decision] Failed to decide:', error);
            return null;
        }
    }
}

export const decisionEngine = new LMStudioDecisionEngine();
