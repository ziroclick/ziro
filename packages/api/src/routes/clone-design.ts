/**
 * Clone Design Routes
 * 
 * Scrapes websites to extract design tokens:
 * - Colors (primary, secondary, accent, backgrounds)
 * - Typography (fonts, sizes, weights)
 * - Logo & favicon
 * - Border radius, shadows
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const app = new Hono<{ Bindings: Env }>();

// Require authentication
app.use('*', requireAuth());

interface ExtractedDesign {
  siteName: string;
  logo: string | null;
  favicon: string | null;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
  };
  fonts: {
    heading: string;
    body: string;
    mono: string;
  };
  typography: {
    h1: { size: string; weight: string; lineHeight: string };
    h2: { size: string; weight: string; lineHeight: string };
    h3: { size: string; weight: string; lineHeight: string };
    h4: { size: string; weight: string; lineHeight: string };
    body: { size: string; weight: string; lineHeight: string };
  };
  menu: {
    items: Array<{ label: string; href: string }>;
    style: 'horizontal' | 'vertical';
  };
  footer: {
    copyright: string;
    links: Array<{ label: string; href: string }>;
    social: Array<{ platform: string; url: string }>;
  };
  borderRadius: string;
  shadows: {
    sm: string;
    md: string;
    lg: string;
  };
}

/**
 * POST /api/tools/clone-design
 * Analyze a website and extract design tokens
 */
app.post('/', async (c) => {
  const { url } = await c.req.json<{ url: string }>();
  
  if (!url) {
    return c.json({ success: false, error: 'URL is required' }, 400);
  }
  
  try {
    // Validate URL
    const targetUrl = new URL(url);
    
    // Fetch the page HTML
    const response = await fetch(targetUrl.toString(), {
      headers: {
        'User-Agent': 'ZIRO Design Cloner/1.0 (https://ziro.dev)',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    
    if (!response.ok) {
      return c.json({ 
        success: false, 
        error: `Failed to fetch ${url}: ${response.status}` 
      }, 400);
    }
    
    const html = await response.text();
    
    // Extract design tokens
    const design = await extractDesignTokens(html, targetUrl);
    
    return c.json({
      success: true,
      data: { design },
    });
    
  } catch (error) {
    console.error('Clone design error:', error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to analyze website' 
    }, 500);
  }
});

/**
 * Extract design tokens from HTML
 */
async function extractDesignTokens(html: string, baseUrl: URL): Promise<ExtractedDesign> {
  const domain = baseUrl.hostname.replace('www.', '');
  const siteName = extractSiteName(html, domain);
  
  // Extract inline styles and linked stylesheets
  const colors = extractColors(html);
  const fonts = extractFonts(html);
  const typography = extractTypography(html);
  const logo = extractLogo(html, baseUrl);
  const favicon = extractFavicon(html, baseUrl);
  const menu = extractMenu(html);
  const footer = extractFooter(html);
  const borderRadius = extractBorderRadius(html);
  const shadows = extractShadows(html);
  
  return {
    siteName,
    logo,
    favicon,
    colors,
    fonts,
    typography,
    menu,
    footer,
    borderRadius,
    shadows,
  };
}

/**
 * Extract site name from title or meta tags
 */
function extractSiteName(html: string, domain: string): string {
  // Try <title>
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch && titleMatch[1]) {
    const title = titleMatch[1].trim();
    // Often title is "Page - Site Name", extract site name
    const parts = title.split(/[\-–—|]/);
    if (parts.length > 1) {
      const lastPart = parts[parts.length - 1];
      return lastPart ? lastPart.trim() : title;
    }
    return title;
  }
  
  // Try og:site_name
  const ogMatch = html.match(/<meta[^>]+property="og:site_name"[^>]+content="([^"]+)"/i);
  if (ogMatch && ogMatch[1]) {
    return ogMatch[1];
  }
  
  // Fallback to domain
  const domainPart = domain.split('.')[0] || domain;
  return domainPart.charAt(0).toUpperCase() + domainPart.slice(1);
}

/**
 * Extract color palette from CSS
 */
function extractColors(html: string): ExtractedDesign['colors'] {
  const colors = {
    primary: '#3B82F6',
    secondary: '#8B5CF6',
    accent: '#F59E0B',
    background: '#0F172A',
    surface: '#1E293B',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    border: '#334155',
  };
  
  // Extract colors from inline styles and style blocks
  const styleBlocks = html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
  const allStyles = styleBlocks.join(' ');
  
  // Extract CSS custom properties
  const cssVars = allStyles.match(/--[a-zA-Z-]+:\s*#[0-9a-fA-F]{3,8}/g) || [];
  for (const cssVar of cssVars) {
    const parts = cssVar.split(':');
    const name = parts[0]?.trim() || '';
    const value = parts[1]?.trim() || '';
    if (!name || !value) continue;
    
    if (name.includes('primary') || name.includes('brand')) {
      colors.primary = value;
    } else if (name.includes('secondary')) {
      colors.secondary = value;
    } else if (name.includes('accent')) {
      colors.accent = value;
    } else if (name.includes('background') || name.includes('bg-')) {
      colors.background = value;
    } else if (name.includes('text') && !name.includes('muted')) {
      colors.text = value;
    }
  }
  
  // Extract colors from common selectors
  const buttonColor = extractColorFromSelector(allStyles, 'button', 'background');
  if (buttonColor) colors.primary = buttonColor;
  
  const linkColor = extractColorFromSelector(allStyles, 'a', 'color');
  if (linkColor) colors.primary = linkColor;
  
  const bodyBg = extractColorFromSelector(allStyles, 'body', 'background');
  if (bodyBg) colors.background = bodyBg;
  
  const bodyColor = extractColorFromSelector(allStyles, 'body', 'color');
  if (bodyColor) colors.text = bodyColor;
  
  return colors;
}

/**
 * Extract color from a CSS selector
 */
function extractColorFromSelector(css: string, selector: string, property: string): string | null {
  const regex = new RegExp(`${selector}[^{]*{[^}]*${property}:\\s*(#[0-9a-fA-F]{3,8}|rgb[a]?\\([^)]+\\))`, 'i');
  const match = css.match(regex);
  if (match && match[1]) {
    return match[1];
  }
  return null;
}

/**
 * Extract font families
 */
function extractFonts(html: string): ExtractedDesign['fonts'] {
  const fonts = {
    heading: 'Inter',
    body: 'Inter',
    mono: 'JetBrains Mono',
  };
  
  // Look for Google Fonts links
  const googleFonts = html.match(/fonts\.googleapis\.com\/css2?\?family=([^"&]+)/g) || [];
  for (const fontUrl of googleFonts) {
    const familyMatch = fontUrl.match(/family=([^:&]+)/);
    if (familyMatch && familyMatch[1]) {
      const fontName = decodeURIComponent(familyMatch[1]).replace(/\+/g, ' ');
      if (!fonts.heading || fonts.heading === 'Inter') {
        fonts.heading = fontName;
      } else if (!fonts.body || fonts.body === 'Inter') {
        fonts.body = fontName;
      }
    }
  }
  
  // Look for font-family in styles
  const styleBlocks = html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
  const allStyles = styleBlocks.join(' ');
  
  // Extract body font
  const bodyFont = allStyles.match(/body[^{]*{[^}]*font-family:\s*['"]?([^'",;]+)/i);
  if (bodyFont && bodyFont[1]) {
    fonts.body = bodyFont[1].trim();
  }
  
  // Extract heading font
  const headingFont = allStyles.match(/h[1-6][^{]*{[^}]*font-family:\s*['"]?([^'",;]+)/i);
  if (headingFont && headingFont[1]) {
    fonts.heading = headingFont[1].trim();
  }
  
  return fonts;
}

/**
 * Extract typography styles
 */
function extractTypography(html: string): ExtractedDesign['typography'] {
  const typography = {
    h1: { size: '3.5rem', weight: '700', lineHeight: '1.1' },
    h2: { size: '2.5rem', weight: '600', lineHeight: '1.2' },
    h3: { size: '1.875rem', weight: '600', lineHeight: '1.3' },
    h4: { size: '1.5rem', weight: '600', lineHeight: '1.4' },
    body: { size: '1rem', weight: '400', lineHeight: '1.6' },
  };
  
  const styleBlocks = html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
  const allStyles = styleBlocks.join(' ');
  
  // Extract for each heading level
  for (const level of ['h1', 'h2', 'h3', 'h4'] as const) {
    const regex = new RegExp(`${level}[^{]*{([^}]+)}`, 'i');
    const match = allStyles.match(regex);
    if (match && match[1]) {
      const styles = match[1];
      
      const fontSize = styles.match(/font-size:\s*([^;]+)/i);
      if (fontSize && fontSize[1]) typography[level].size = fontSize[1].trim();
      
      const fontWeight = styles.match(/font-weight:\s*([^;]+)/i);
      if (fontWeight && fontWeight[1]) typography[level].weight = fontWeight[1].trim();
      
      const lineHeight = styles.match(/line-height:\s*([^;]+)/i);
      if (lineHeight && lineHeight[1]) typography[level].lineHeight = lineHeight[1].trim();
    }
  }
  
  return typography;
}

/**
 * Extract logo URL
 */
function extractLogo(html: string, baseUrl: URL): string | null {
  // Look for logo in common patterns
  const patterns = [
    /<img[^>]+class="[^"]*logo[^"]*"[^>]+src="([^"]+)"/i,
    /<img[^>]+id="[^"]*logo[^"]*"[^>]+src="([^"]+)"/i,
    /<img[^>]+alt="[^"]*logo[^"]*"[^>]+src="([^"]+)"/i,
    /<a[^>]+class="[^"]*logo[^"]*"[^>]*>\s*<img[^>]+src="([^"]+)"/i,
    /class="[^"]*logo[^"]*"[^>]*>\s*<img[^>]+src="([^"]+)"/i,
  ];
  
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      return resolveUrl(match[1], baseUrl);
    }
  }
  
  return null;
}

/**
 * Extract favicon URL
 */
function extractFavicon(html: string, baseUrl: URL): string | null {
  // Look for favicon
  const patterns = [
    /<link[^>]+rel="icon"[^>]+href="([^"]+)"/i,
    /<link[^>]+rel="shortcut icon"[^>]+href="([^"]+)"/i,
    /<link[^>]+rel="apple-touch-icon"[^>]+href="([^"]+)"/i,
  ];
  
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      return resolveUrl(match[1], baseUrl);
    }
  }
  
  // Default favicon path
  return `${baseUrl.origin}/favicon.ico`;
}

/**
 * Extract menu items
 */
function extractMenu(html: string): ExtractedDesign['menu'] {
  const menu: ExtractedDesign['menu'] = {
    items: [],
    style: 'horizontal',
  };
  
  // Look for nav element
  const navMatch = html.match(/<nav[^>]*>([\s\S]*?)<\/nav>/i);
  if (navMatch && navMatch[1]) {
    const navHtml = navMatch[1];
    
    // Extract links
    const links = navHtml.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi);
    for (const link of links) {
      const href = link[1] || '';
      const label = (link[2] || '').trim();
      
      // Skip empty or hash-only links
      if (label && href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        menu.items.push({ label, href });
      }
    }
  }
  
  // Fallback defaults
  if (menu.items.length === 0) {
    menu.items = [
      { label: 'Home', href: '/' },
      { label: 'Blog', href: '/blog' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ];
  }
  
  return menu;
}

/**
 * Extract footer content
 */
function extractFooter(html: string): ExtractedDesign['footer'] {
  const footer: ExtractedDesign['footer'] = {
    copyright: `© ${new Date().getFullYear()}`,
    links: [],
    social: [],
  };
  
  // Look for footer element
  const footerMatch = html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/i);
  if (footerMatch && footerMatch[1]) {
    const footerHtml = footerMatch[1];
    
    // Extract copyright
    const copyrightMatch = footerHtml.match(/©\s*(\d{4}[^<]*)/i);
    if (copyrightMatch && copyrightMatch[1]) {
      footer.copyright = `© ${copyrightMatch[1].trim()}`;
    }
    
    // Extract links
    const links = footerHtml.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi);
    for (const link of links) {
      const href = link[1] || '';
      const label = (link[2] || '').trim();
      
      if (label && href && label.length < 30) {
        // Check if it's a social link
        const socialPlatforms = ['twitter', 'facebook', 'instagram', 'linkedin', 'youtube', 'github'];
        const platform = socialPlatforms.find(p => href.toLowerCase().includes(p));
        
        if (platform) {
          footer.social.push({ platform, url: href });
        } else if (!href.startsWith('#') && !href.startsWith('javascript:')) {
          footer.links.push({ label, href });
        }
      }
    }
  }
  
  return footer;
}

/**
 * Extract border radius
 */
function extractBorderRadius(html: string): string {
  const styleBlocks = html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
  const allStyles = styleBlocks.join(' ');
  
  // Look for border-radius in common components
  const radiusMatch = allStyles.match(/border-radius:\s*([0-9.]+(?:px|rem|em))/i);
  if (radiusMatch && radiusMatch[1]) {
    return radiusMatch[1];
  }
  
  // Look for CSS variable
  const varMatch = allStyles.match(/--radius[^:]*:\s*([0-9.]+(?:px|rem|em))/i);
  if (varMatch && varMatch[1]) {
    return varMatch[1];
  }
  
  return '0.75rem';
}

/**
 * Extract shadow styles
 */
function extractShadows(html: string): ExtractedDesign['shadows'] {
  const shadows = {
    sm: '0 1px 2px rgba(0,0,0,0.1)',
    md: '0 4px 6px rgba(0,0,0,0.1)',
    lg: '0 10px 15px rgba(0,0,0,0.1)',
  };
  
  const styleBlocks = html.match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
  const allStyles = styleBlocks.join(' ');
  
  // Look for box-shadow
  const shadowMatches = allStyles.matchAll(/box-shadow:\s*([^;]+)/gi);
  for (const match of shadowMatches) {
    const shadow = (match[1] || '').trim();
    if (!shadow) continue;
    // Categorize by blur radius
    const blurMatch = shadow.match(/\d+px\s+\d+px\s+(\d+)px/);
    if (blurMatch && blurMatch[1]) {
      const blur = parseInt(blurMatch[1], 10);
      if (blur <= 3) shadows.sm = shadow;
      else if (blur <= 8) shadows.md = shadow;
      else shadows.lg = shadow;
    }
  }
  
  return shadows;
}

/**
 * Resolve relative URL to absolute
 */
function resolveUrl(url: string, baseUrl: URL): string {
  if (url.startsWith('http')) return url;
  if (url.startsWith('//')) return `${baseUrl.protocol}${url}`;
  if (url.startsWith('/')) return `${baseUrl.origin}${url}`;
  return `${baseUrl.origin}/${url}`;
}

/**
 * PUT /api/tools/clone-design/apply
 * Apply extracted design to site theme
 */
app.put('/apply', async (c) => {
  const { design } = await c.req.json<{ design: ExtractedDesign }>();
  
  if (!design) {
    return c.json({ success: false, error: 'Design data is required' }, 400);
  }
  
  try {
    // Save to D1 options table
    const stmt = c.env.DB.prepare(`
      INSERT INTO options (name, value, autoload)
      VALUES ('theme_design', ?, 1)
      ON CONFLICT(name) DO UPDATE SET value = ?, updatedAt = datetime('now')
    `);
    
    const designJson = JSON.stringify(design);
    await stmt.bind(designJson, designJson).run();
    
    return c.json({
      success: true,
      message: 'Design applied successfully',
    });
    
  } catch (error) {
    console.error('Apply design error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to apply design' 
    }, 500);
  }
});

/**
 * GET /api/tools/clone-design/current
 * Get current applied design
 */
app.get('/current', async (c) => {
  try {
    const result = await c.env.DB.prepare(`
      SELECT value FROM options WHERE name = 'theme_design'
    `).first<{ value: string }>();
    
    if (result) {
      return c.json({
        success: true,
        data: { design: JSON.parse(result.value) },
      });
    }
    
    return c.json({
      success: true,
      data: { design: null },
    });
    
  } catch (error) {
    return c.json({ success: false, error: 'Failed to get design' }, 500);
  }
});

export const cloneDesignRoutes = app;
