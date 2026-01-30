
export interface UIElement {
    id?: string;
    text?: string;
    type: 'BUTTON' | 'INPUT' | 'TEXT' | 'IMAGE';
    bounds: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
}

export interface UIState {
    elements: UIElement[];
    description?: string;
}

export interface IVisionService {
    analyze(base64Image: string): Promise<UIState>;
}

// LM Studio Vision Service (OpenAI Compatible)
export class LMStudioVisionService implements IVisionService {
    private apiUrl = 'http://192.168.31.48:1234/v1/chat/completions';

    // Use a vision-capable model loaded in LM Studio
    private modelId = 'local-model';

    async analyze(base64Image: string): Promise<UIState> {
        console.log('[Vision] Sending image to LM Studio...');

        const prompt = `
    Analyze this mobile app screenshot. 
    Return a JSON object with a list of interactive UI elements.
    Format:
    {
      "elements": [
        { "id": "unique_id", "type": "BUTTON|INPUT|TEXT", "text": "Label", "bounds": { "x": 100, "y": 200, "width": 50, "height": 50 } }
      ]
    }
    Only return the JSON. Do not add markdown formatting.
    `;

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: this.modelId,
                    messages: [
                        {
                            role: "user",
                            content: [
                                { type: "text", text: prompt },
                                { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
                            ]
                        }
                    ],
                    temperature: 0.1,
                    max_tokens: 500,
                    stream: false
                })
            });

            if (!response.ok) {
                throw new Error(`LM Studio Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json() as any;
            const content = data.choices[0]?.message?.content || "{}";
            console.log('[Vision] Raw Response:', content);

            // Clean markdown if present
            const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);

        } catch (error) {
            console.error('[Vision] Failed to analyze:', error);
            // Fallback to empty state to prevent crash
            return { elements: [] };
        }
    }
}

export const visionService = new LMStudioVisionService();
