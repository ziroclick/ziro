/**
 * AI Routes for ZIRO
 * Handles AI-powered content generation, translation, and adaptation
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { WIDGET_REGISTRY } from '../data/widgets';

const app = new Hono<{ Bindings: Env }>();

// Apply auth middleware
app.use('/*', requireAuth());

// Platform-specific prompts and configs
const PLATFORM_CONFIGS: Record<string, { maxChars: number; style: string; hashtags: string[] }> = {
  twitter: {
    maxChars: 280,
    style: 'concise, punchy, use emojis sparingly, engaging hook',
    hashtags: ['tech', 'innovation', 'trending'],
  },
  linkedin: {
    maxChars: 3000,
    style: 'professional, thought leadership, add value, storytelling',
    hashtags: ['business', 'leadership', 'growth', 'innovation'],
  },
  bluesky: {
    maxChars: 300,
    style: 'conversational, authentic, community-focused',
    hashtags: ['tech', 'community'],
  },
  threads: {
    maxChars: 500,
    style: 'casual, conversational, relatable',
    hashtags: ['threads', 'conversation'],
  },
  instagram: {
    maxChars: 2200,
    style: 'visual storytelling, call to action, use emojis, line breaks',
    hashtags: ['instagood', 'explore', 'photooftheday', 'viral'],
  },
  facebook: {
    maxChars: 63206,
    style: 'engaging, shareable, community-building',
    hashtags: [],
  },
  tiktok: {
    maxChars: 2200,
    style: 'trendy, fun, use emojis, hook in first line',
    hashtags: ['fyp', 'viral', 'trending', 'foryou'],
  },
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  it: 'Italian',
  ja: 'Japanese',
  zh: 'Chinese',
};

/**
 * POST /api/ai/adapt-social
 * Adapt content for a specific social platform using AI
 */
app.post('/adapt-social', async (c) => {
  const { content, title, platform, maxChars } = await c.req.json<{
    content: string;
    title?: string;
    platform: string;
    maxChars?: number;
  }>();

  if (!content?.trim()) {
    return c.json({ error: 'Content is required' }, 400);
  }

  const config = PLATFORM_CONFIGS[platform];
  if (!config) {
    return c.json({ error: 'Unknown platform' }, 400);
  }

  const targetMaxChars = maxChars || config.maxChars;

  try {
    // Check if AI binding is available
    if (c.env.AI) {
      const prompt = `You are a social media expert. Adapt the following content for ${platform}.

Requirements:
- Maximum ${targetMaxChars} characters
- Style: ${config.style}
- Keep the core message
- Make it engaging and shareable
${title ? `- Title/Topic: ${title}` : ''}

Original content:
${content}

Respond with ONLY the adapted content, no explanations.`;

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        prompt,
        max_tokens: Math.ceil(targetMaxChars / 3),
      });

      const adaptedContent = (response as { response?: string }).response?.trim() || '';

      return c.json({
        content: adaptedContent.slice(0, targetMaxChars),
        hashtags: config.hashtags,
        platform,
      });
    }

    // Fallback: Simple adaptation without AI
    let adapted = content;

    // Truncate if needed
    if (adapted.length > targetMaxChars - 20) {
      adapted = adapted.slice(0, targetMaxChars - 23) + '...';
    }

    // Add platform-specific elements
    switch (platform) {
      case 'twitter':
        adapted = adapted + ' 🚀';
        break;
      case 'linkedin':
        adapted = title ? `${title}\n\n${adapted}\n\n💼 Thoughts?` : adapted;
        break;
      case 'instagram':
        adapted = `${adapted}\n\n✨ Double tap if you agree!`;
        break;
      case 'tiktok':
        adapted = `🔥 ${adapted}`;
        break;
    }

    return c.json({
      content: adapted.slice(0, targetMaxChars),
      hashtags: config.hashtags,
      platform,
    });

  } catch (error) {
    console.error('AI adaptation error:', error);

    // Fallback response
    return c.json({
      content: content.slice(0, targetMaxChars),
      hashtags: config.hashtags,
      platform,
    });
  }
});

/**
 * POST /api/ai/translate
 * Translate content to a target language using AI
 */
app.post('/translate', async (c) => {
  const { content, targetLanguage, sourceLanguage } = await c.req.json<{
    content: string;
    targetLanguage: string;
    sourceLanguage?: string;
  }>();

  if (!content?.trim()) {
    return c.json({ error: 'Content is required' }, 400);
  }

  const targetLangName = LANGUAGE_NAMES[targetLanguage];
  if (!targetLangName) {
    return c.json({ error: 'Unknown target language' }, 400);
  }

  // const _sourceLangName = sourceLanguage ? LANGUAGE_NAMES[sourceLanguage] : 'the source language';

  try {
    // Check if AI binding is available
    if (c.env.AI) {
      const prompt = `Translate the following text to ${targetLangName}. 
Keep the same tone and style. Only respond with the translation, nothing else.

Text to translate:
${content}`;

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        prompt,
        max_tokens: Math.ceil(content.length * 2),
      });

      const translation = (response as { response?: string }).response?.trim() || '';

      return c.json({
        translation,
        targetLanguage,
        sourceLanguage: sourceLanguage || 'auto',
      });
    }

    // Fallback: Return original with language prefix
    return c.json({
      translation: `[${targetLanguage.toUpperCase()}] ${content}`,
      targetLanguage,
      sourceLanguage: sourceLanguage || 'auto',
      fallback: true,
    });

  } catch (error) {
    console.error('Translation error:', error);

    return c.json({
      translation: `[${targetLanguage.toUpperCase()}] ${content}`,
      targetLanguage,
      sourceLanguage: sourceLanguage || 'auto',
      fallback: true,
    });
  }
});

/**
 * POST /api/ai/generate-hashtags
 * Generate relevant hashtags for content
 */
app.post('/generate-hashtags', async (c) => {
  const { content, platform, count } = await c.req.json<{
    content: string;
    platform?: string;
    count?: number;
  }>();

  if (!content?.trim()) {
    return c.json({ error: 'Content is required' }, 400);
  }

  const numHashtags = count || 5;

  try {
    if (c.env.AI) {
      const prompt = `Generate ${numHashtags} relevant hashtags for the following content${platform ? ` on ${platform}` : ''}.
Return only the hashtags separated by spaces, without the # symbol.

Content:
${content}`;

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        prompt,
        max_tokens: 100,
      });

      const hashtagsRaw = (response as { response?: string }).response?.trim() || '';
      const hashtags = hashtagsRaw
        .replace(/#/g, '')
        .split(/[\s,]+/)
        .filter(Boolean)
        .slice(0, numHashtags);

      return c.json({ hashtags });
    }

    // Fallback hashtags
    const config = platform ? PLATFORM_CONFIGS[platform] : null;
    return c.json({
      hashtags: config?.hashtags || ['content', 'social', 'share'],
    });

  } catch (error) {
    console.error('Hashtag generation error:', error);
    return c.json({
      hashtags: ['content', 'social', 'share'],
    });
  }
});

/**
 * POST /api/ai/summarize
 * Summarize content for different purposes
 */
app.post('/summarize', async (c) => {
  const { content, maxLength, style } = await c.req.json<{
    content: string;
    maxLength?: number;
    style?: 'brief' | 'detailed' | 'bullets';
  }>();

  if (!content?.trim()) {
    return c.json({ error: 'Content is required' }, 400);
  }

  const targetLength = maxLength || 150;
  const summaryStyle = style || 'brief';

  try {
    if (c.env.AI) {
      let prompt = '';

      switch (summaryStyle) {
        case 'bullets':
          prompt = `Summarize the following content into 3-5 bullet points:

${content}

Return only the bullet points, one per line starting with •`;
          break;
        case 'detailed':
          prompt = `Provide a detailed summary of the following content in about ${targetLength} words:

${content}`;
          break;
        default:
          prompt = `Summarize the following content in ${targetLength} characters or less:

${content}

Return only the summary, no explanations.`;
      }

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        prompt,
        max_tokens: Math.ceil(targetLength / 2),
      });

      const summary = (response as { response?: string }).response?.trim() || '';

      return c.json({
        summary: summaryStyle === 'brief' ? summary.slice(0, targetLength) : summary,
        style: summaryStyle,
      });
    }

    // Fallback
    return c.json({
      summary: content.slice(0, targetLength) + (content.length > targetLength ? '...' : ''),
      style: summaryStyle,
      fallback: true,
    });

  } catch (error) {
    console.error('Summarization error:', error);
    return c.json({
      summary: content.slice(0, targetLength) + '...',
      style: summaryStyle,
      fallback: true,
    });
  }
});

/**
 * POST /api/ai/generate-widget
 * Generate a widget configuration based on a user prompt
 */
app.post('/generate-widget', async (c) => {
  const { prompt } = await c.req.json<{
    prompt: string;
  }>();

  if (!prompt?.trim()) {
    return c.json({ error: 'Prompt is required' }, 400);
  }

  // Construct a description of available widgets for the AI
  const widgetDescriptions = WIDGET_REGISTRY.map(w =>
    `- ${w.type} (${w.name}): ${w.description}\n  Schema: ${JSON.stringify(w.schema)}`
  ).join('\n\n');

  try {
    if (c.env.AI) {
      const systemPrompt = `You are an expert web designer and ZIRO CMS specialist.
Your task is to generate a valid widget JSON configuration based on the user's request.

Available Widgets:
${widgetDescriptions}

Instructions:
1. Select the most appropriate widget type for the request.
2. Generate values for the widget's properties based on its schema.
3. Use realistic, high-quality content (titles, text, placeholder images).
4. For images, use 'https://images.unsplash.com/...' placeholders relevant to the context.
5. Return ONLY the JSON object for the widget config. Do not include markdown code blocks.

Format:
{
  "type": "ziro:selected_type",
  "props": {
    // ... generated properties based on schema
  }
}`;

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        max_tokens: 1000,
      });

      const rawResponse = (response as { response?: string }).response?.trim() || '';

      // Clean up potential markdown formatting from AI
      const jsonStr = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();

      let widgetConfig;
      try {
        widgetConfig = JSON.parse(jsonStr);
      } catch (e) {
        console.error('Failed to parse AI response as JSON:', rawResponse);
        return c.json({ error: 'Failed to generate valid widget configuration' }, 500);
      }

      // Basic validation: Check if type exists
      const definition = WIDGET_REGISTRY.find(w => w.type === widgetConfig.type);
      if (!definition) {
        // Fallback logic could go here, but for now error
        return c.json({ error: `AI generated unknown widget type: ${widgetConfig.type}` }, 422);
      }

      return c.json({
        success: true,
        data: widgetConfig
      });
    }

    // Fallback if no AI (Mock for dev/testing)
    return c.json({
      success: true,
      data: {
        type: 'ziro:content',
        props: {
          content: `<p><strong>[MOCK AI]</strong> Generated content for: "${prompt}"</p>`
        }
      }
    });

  } catch (error) {
    console.error('Widget generation error:', error);
    return c.json({ error: 'Internal server error during generation' }, 500);
  }
});

/**
 * POST /api/ai/chat
 * Conversational AI for page editing using MCP tools
 */
app.post('/chat', async (c) => {
  try {
    const { message, pageId, currentWidgets } = await c.req.json<{
      message: string;
      pageId: string;
      currentWidgets?: { type: string; props: Record<string, unknown> }[];
    }>();

    if (!message?.trim()) {
      return c.json({ error: 'Message is required' }, 400);
    }

    if (!pageId) {
      return c.json({ error: 'Page ID is required' }, 400);
    }

    // Build context of available widgets
    const widgetDescriptions = WIDGET_REGISTRY.map(w =>
      `- ${w.type}: ${w.description} (props: ${Object.keys(w.schema.properties || {}).join(', ')})`
    ).join('\n');

    // Build current page context
    const pageContext = currentWidgets && currentWidgets.length > 0
      ? `Current page has ${currentWidgets.length} widgets:\n${currentWidgets.map((w, i) =>
        `  [${i}] ${w.type}: ${JSON.stringify(w.props).slice(0, 100)}...`
      ).join('\n')}`
      : 'Page is currently empty.';

    const systemPrompt = `You are an AI assistant helping users edit their web page. You can use these MCP tools:

AVAILABLE TOOLS:
1. add_widget(widgetType, props, position?) - Add a new widget
2. update_widget(widgetIndex, props) - Update widget properties
3. remove_widget(widgetIndex) - Remove a widget
4. reorder_widgets(fromIndex, toIndex) - Move a widget

AVAILABLE WIDGET TYPES:
${widgetDescriptions}

${pageContext}

INSTRUCTIONS:
1. Analyze the user's request
2. Determine which tool(s) to use
3. Return a JSON response with:
   - "response": A friendly message explaining what you're doing
   - "actions": Array of tool calls to execute

EXAMPLE OUTPUT:
{
  "response": "I'll add a hero section for you with a welcoming message.",
  "actions": [
    {
      "tool": "add_widget",
      "params": {
        "widgetType": "ziro:hero",
        "props": { "title": "Welcome", "subtitle": "Great to see you" }
      }
    }
  ]
}

Return ONLY valid JSON. No markdown code blocks.`;

    // Try Cloudflare AI
    if (c.env.AI) {
      try {
        const result = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          max_tokens: 1024,
        }) as { response?: string };

        if (result.response) {
          // Parse LLM response
          let parsed;
          try {
            // Clean response if wrapped in code blocks
            let cleanResponse = result.response.trim();
            if (cleanResponse.startsWith('```')) {
              cleanResponse = cleanResponse.replace(/```json?\n?/g, '').replace(/```$/g, '');
            }
            parsed = JSON.parse(cleanResponse);
          } catch {
            // LLM didn't return valid JSON, return as text response
            return c.json({
              success: true,
              data: {
                response: result.response,
                actions: []
              }
            });
          }

          return c.json({
            success: true,
            data: {
              response: parsed.response || 'I\'ll make those changes for you.',
              actions: parsed.actions || [],
              pageId,
            }
          });
        }
      } catch (aiError) {
        console.error('AI chat error:', aiError);
      }
    }

    // Fallback mock response
    return c.json({
      success: true,
      data: {
        response: `[MOCK] I understood your request: "${message}". In production, I would generate the appropriate widget actions.`,
        actions: [],
        pageId,
      }
    });

  } catch (error) {
    console.error('Chat error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export const aiRoutes = app;
