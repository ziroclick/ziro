/**
 * Style Cloner Service
 * Analyzes a website URL and extracts CSS variables, fonts, colors to create a matching theme
 * 
 * Usage:
 *   const theme = await StyleCloner.analyze('https://example.com');
 *   // Returns: { colors, typography, layout, cssVariables }
 */

export interface ClonedTheme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    accent: string;
    border: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    baseFontSize: string;
    lineHeight: string;
    fontWeights: {
      normal: number;
      medium: number;
      bold: number;
    };
  };
  layout: {
    maxWidth: string;
    borderRadius: string;
    spacing: {
      xs: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  };
  cssVariables: string;
  sourceUrl: string;
  analyzedAt: string;
}

export interface ColorExtraction {
  backgroundColor: string;
  textColor: string;
  linkColor: string;
  headingColor: string;
  accentColors: string[];
}

/**
 * Extracts the dominant colors from a webpage
 */
async function extractColors(html: string): Promise<ColorExtraction> {
  // Default colors
  const colors: ColorExtraction = {
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
    linkColor: '#0066cc',
    headingColor: '#000000',
    accentColors: [],
  };

  // Extract inline styles and look for color definitions
  const colorPatterns = [
    // CSS color values
    /#[0-9a-fA-F]{3,6}/g,
    /rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g,
    /rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)/g,
    /hsl\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*\)/g,
  ];

  const foundColors: string[] = [];
  
  for (const pattern of colorPatterns) {
    const matches = html.match(pattern) || [];
    foundColors.push(...matches);
  }

  // Count color frequency
  const colorFrequency: Record<string, number> = {};
  for (const color of foundColors) {
    const normalized = normalizeColor(color);
    colorFrequency[normalized] = (colorFrequency[normalized] || 0) + 1;
  }

  // Sort by frequency
  const sortedColors = Object.entries(colorFrequency)
    .sort(([, a], [, b]) => b - a)
    .map(([color]) => color);

  // Categorize colors
  for (const color of sortedColors.slice(0, 20)) {
    const brightness = getColorBrightness(color);
    
    if (brightness > 240) {
      // Very light - likely background
      if (colors.backgroundColor === '#ffffff') {
        colors.backgroundColor = color;
      }
    } else if (brightness < 50) {
      // Very dark - likely text
      if (colors.textColor === '#1a1a1a') {
        colors.textColor = color;
      }
    } else {
      // Middle range - accent colors
      if (colors.accentColors.length < 5) {
        colors.accentColors.push(color);
      }
    }
  }

  // Set primary accent as link color
  if (colors.accentColors.length > 0 && colors.accentColors[0]) {
    colors.linkColor = colors.accentColors[0];
  }

  return colors;
}

/**
 * Extracts font information from HTML/CSS
 */
function extractFonts(html: string): { headingFont: string; bodyFont: string } {
  const fonts = {
    headingFont: 'system-ui, -apple-system, sans-serif',
    bodyFont: 'system-ui, -apple-system, sans-serif',
  };

  // Look for Google Fonts
  const googleFontsMatch = html.match(/fonts\.googleapis\.com\/css2?\?family=([^"&]+)/g);
  if (googleFontsMatch) {
    const fontFamilies = googleFontsMatch
      .map(m => m.match(/family=([^:&"]+)/)?.[1])
      .filter(Boolean)
      .map(f => f?.replace(/\+/g, ' '));

    if (fontFamilies.length > 0 && fontFamilies[0]) {
      fonts.headingFont = `"${fontFamilies[0]}", system-ui, sans-serif`;
      fonts.bodyFont = fontFamilies.length > 1 && fontFamilies[1]
        ? `"${fontFamilies[1]}", system-ui, sans-serif`
        : fonts.headingFont;
    }
  }

  // Look for font-family declarations
  const fontFamilyPattern = /font-family:\s*([^;}"]+)/gi;
  const fontMatches = [...html.matchAll(fontFamilyPattern)];
  
  if (fontMatches.length > 0 && fonts.headingFont.startsWith('system-ui')) {
    const matchValue = fontMatches[0]?.[1];
    if (matchValue) {
      const firstFont = matchValue.trim().split(',')[0]?.replace(/['"]/g, '') || '';
      if (firstFont && !firstFont.includes('system') && !firstFont.includes('inherit')) {
        fonts.headingFont = `"${firstFont}", system-ui, sans-serif`;
      }
    }
  }

  return fonts;
}

/**
 * Normalizes a color to hex format
 */
function normalizeColor(color: string): string {
  if (color.startsWith('#')) {
    // Expand 3-char hex to 6-char
    if (color.length === 4) {
      return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
    }
    return color.toLowerCase();
  }
  
  // Convert rgb/rgba to hex
  const rgbMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch && rgbMatch[1] && rgbMatch[2] && rgbMatch[3]) {
    const r = parseInt(rgbMatch[1], 10);
    const g = parseInt(rgbMatch[2], 10);
    const b = parseInt(rgbMatch[3], 10);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  return color;
}

/**
 * Gets the brightness of a hex color (0-255)
 */
function getColorBrightness(hex: string): number {
  const normalized = normalizeColor(hex);
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  
  // Using relative luminance formula
  return (r * 299 + g * 587 + b * 114) / 1000;
}

/**
 * Generates CSS variables from the extracted theme
 */
function generateCssVariables(theme: Omit<ClonedTheme, 'cssVariables' | 'sourceUrl' | 'analyzedAt'>): string {
  return `:root {
  /* Colors */
  --color-primary: ${theme.colors.primary};
  --color-secondary: ${theme.colors.secondary};
  --color-background: ${theme.colors.background};
  --color-surface: ${theme.colors.surface};
  --color-text: ${theme.colors.text};
  --color-text-secondary: ${theme.colors.textSecondary};
  --color-accent: ${theme.colors.accent};
  --color-border: ${theme.colors.border};
  
  /* Typography */
  --font-heading: ${theme.typography.headingFont};
  --font-body: ${theme.typography.bodyFont};
  --font-size-base: ${theme.typography.baseFontSize};
  --line-height: ${theme.typography.lineHeight};
  --font-weight-normal: ${theme.typography.fontWeights.normal};
  --font-weight-medium: ${theme.typography.fontWeights.medium};
  --font-weight-bold: ${theme.typography.fontWeights.bold};
  
  /* Layout */
  --max-width: ${theme.layout.maxWidth};
  --border-radius: ${theme.layout.borderRadius};
  --spacing-xs: ${theme.layout.spacing.xs};
  --spacing-sm: ${theme.layout.spacing.sm};
  --spacing-md: ${theme.layout.spacing.md};
  --spacing-lg: ${theme.layout.spacing.lg};
  --spacing-xl: ${theme.layout.spacing.xl};
}`;
}

/**
 * Main Style Cloner class
 */
export class StyleCloner {
  /**
   * Analyzes a URL and extracts theme information
   */
  static async analyze(url: string): Promise<ClonedTheme> {
    try {
      // Fetch the webpage
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'ZIRO-StyleCloner/1.0 (https://ziro.app)',
          'Accept': 'text/html,application/xhtml+xml',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status}`);
      }

      const html = await response.text();

      // Extract styles
      const colors = await extractColors(html);
      const fonts = extractFonts(html);

      // Build theme object
      const theme: Omit<ClonedTheme, 'cssVariables' | 'sourceUrl' | 'analyzedAt'> = {
        colors: {
          primary: colors.accentColors[0] || '#8b5cf6',
          secondary: colors.accentColors[1] || '#d946ef',
          background: colors.backgroundColor,
          surface: adjustBrightness(colors.backgroundColor, -5),
          text: colors.textColor,
          textSecondary: adjustBrightness(colors.textColor, 40),
          accent: colors.linkColor,
          border: adjustBrightness(colors.backgroundColor, -15),
        },
        typography: {
          headingFont: fonts.headingFont,
          bodyFont: fonts.bodyFont,
          baseFontSize: '16px',
          lineHeight: '1.6',
          fontWeights: {
            normal: 400,
            medium: 500,
            bold: 700,
          },
        },
        layout: {
          maxWidth: '1200px',
          borderRadius: '0.5rem',
          spacing: {
            xs: '0.25rem',
            sm: '0.5rem',
            md: '1rem',
            lg: '1.5rem',
            xl: '2rem',
          },
        },
      };

      // Generate CSS variables
      const cssVariables = generateCssVariables(theme);

      return {
        ...theme,
        cssVariables,
        sourceUrl: url,
        analyzedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Style cloning error:', error);
      
      // Return default theme on error
      return StyleCloner.getDefaultTheme(url);
    }
  }

  /**
   * Returns a default theme
   */
  static getDefaultTheme(sourceUrl: string = ''): ClonedTheme {
    const theme: Omit<ClonedTheme, 'cssVariables' | 'sourceUrl' | 'analyzedAt'> = {
      colors: {
        primary: '#8b5cf6',
        secondary: '#d946ef',
        background: '#ffffff',
        surface: '#fafafa',
        text: '#1a1a1a',
        textSecondary: '#6b7280',
        accent: '#8b5cf6',
        border: '#e5e7eb',
      },
      typography: {
        headingFont: '"Inter", system-ui, -apple-system, sans-serif',
        bodyFont: '"Inter", system-ui, -apple-system, sans-serif',
        baseFontSize: '16px',
        lineHeight: '1.6',
        fontWeights: {
          normal: 400,
          medium: 500,
          bold: 700,
        },
      },
      layout: {
        maxWidth: '1200px',
        borderRadius: '0.5rem',
        spacing: {
          xs: '0.25rem',
          sm: '0.5rem',
          md: '1rem',
          lg: '1.5rem',
          xl: '2rem',
        },
      },
    };

    return {
      ...theme,
      cssVariables: generateCssVariables(theme),
      sourceUrl,
      analyzedAt: new Date().toISOString(),
    };
  }

  /**
   * Generates a preview HTML with the cloned theme
   */
  static generatePreviewHtml(theme: ClonedTheme): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Theme Preview - ZIRO</title>
  <style>
    ${theme.cssVariables}
    
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: var(--font-body);
      font-size: var(--font-size-base);
      line-height: var(--line-height);
      color: var(--color-text);
      background: var(--color-background);
    }
    
    .container {
      max-width: var(--max-width);
      margin: 0 auto;
      padding: var(--spacing-xl);
    }
    
    h1, h2, h3 {
      font-family: var(--font-heading);
      font-weight: var(--font-weight-bold);
      margin-bottom: var(--spacing-md);
    }
    
    h1 { font-size: 2.5rem; color: var(--color-text); }
    h2 { font-size: 1.75rem; }
    h3 { font-size: 1.25rem; }
    
    p {
      color: var(--color-text-secondary);
      margin-bottom: var(--spacing-md);
    }
    
    .card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--border-radius);
      padding: var(--spacing-lg);
      margin-bottom: var(--spacing-md);
    }
    
    .button {
      display: inline-block;
      background: var(--color-primary);
      color: white;
      padding: var(--spacing-sm) var(--spacing-lg);
      border-radius: var(--border-radius);
      text-decoration: none;
      font-weight: var(--font-weight-medium);
    }
    
    .button-secondary {
      background: transparent;
      color: var(--color-primary);
      border: 2px solid var(--color-primary);
    }
    
    .color-swatches {
      display: flex;
      gap: var(--spacing-sm);
      margin: var(--spacing-lg) 0;
    }
    
    .swatch {
      width: 60px;
      height: 60px;
      border-radius: var(--border-radius);
      border: 1px solid var(--color-border);
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Theme Preview</h1>
    <p>This preview shows how your content will look with the cloned theme from ${theme.sourceUrl || 'default'}.</p>
    
    <div class="color-swatches">
      <div class="swatch" style="background: var(--color-primary)" title="Primary"></div>
      <div class="swatch" style="background: var(--color-secondary)" title="Secondary"></div>
      <div class="swatch" style="background: var(--color-accent)" title="Accent"></div>
      <div class="swatch" style="background: var(--color-text)" title="Text"></div>
      <div class="swatch" style="background: var(--color-border)" title="Border"></div>
    </div>
    
    <div class="card">
      <h2>Sample Blog Post</h2>
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      <a href="#" class="button">Read More</a>
      <a href="#" class="button button-secondary" style="margin-left: var(--spacing-sm)">Share</a>
    </div>
    
    <div class="card">
      <h3>Typography Preview</h3>
      <p><strong>Heading Font:</strong> ${theme.typography.headingFont}</p>
      <p><strong>Body Font:</strong> ${theme.typography.bodyFont}</p>
    </div>
  </div>
</body>
</html>`;
  }
}

/**
 * Adjusts the brightness of a hex color
 */
function adjustBrightness(hex: string, amount: number): string {
  const normalized = normalizeColor(hex);
  let r = parseInt(normalized.slice(1, 3), 16);
  let g = parseInt(normalized.slice(3, 5), 16);
  let b = parseInt(normalized.slice(5, 7), 16);

  r = Math.max(0, Math.min(255, r + amount));
  g = Math.max(0, Math.min(255, g + amount));
  b = Math.max(0, Math.min(255, b + amount));

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export default StyleCloner;
