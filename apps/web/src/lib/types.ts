export interface NavItem {
    label: string;
    href: string;
    children?: NavItem[];
    external?: boolean;        // For external links (opens in new tab)
    image?: string;            // For items with logo (e.g., alianzas)
    layout?: 'list' | 'grid';  // For dropdowns: list (default) or grid with images
}

export interface SocialLink {
    platform: string;
    url: string;
}

export interface SiteConfig {
    name: string;
    description?: string;
    logo?: string;
    nav: NavItem[];
    footer: {
        main: NavItem[];
        legal: NavItem[];
        layout?: Array<{
            title: string;
            items: Array<{ label: string; href: string }>;
        }>;
    };
    social: SocialLink[];
    theme?: {
        primary?: string;
        font?: string;
        style?: 'modern' | 'classic'; // modern = sticky glass, classic = top bar + nav
    };
    header?: {
        showLanguage?: boolean;      // Show language switcher (default: true)
        showThemeToggle?: boolean;   // Show dark/light toggle (default: true)
        showSearch?: boolean;        // Show search button (default: true)
        topBar?: {
            contacts: Array<{ icon: string; text: string; href?: string }>;
            actions: Array<{ icon: string; label: string; href: string; variant: 'primary' | 'outline' | 'ghost' }>;
        };
    };
}
