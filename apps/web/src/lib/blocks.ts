import type { ComponentType } from 'svelte';
import Hero from './components/widgets/Hero.svelte';
import Features from './components/widgets/Features.svelte';
import CTA from './components/widgets/CTA.svelte';
import Gallery from './components/widgets/Gallery.svelte';
import ContactForm from './components/widgets/ContactForm.svelte';
import Content from './components/widgets/Content.svelte';
import FAQ from './components/widgets/FAQ.svelte';
import Testimonials from './components/widgets/Testimonials.svelte';
import Stats from './components/widgets/Stats.svelte';
import Team from './components/widgets/Team.svelte';
import Pricing from './components/widgets/Pricing.svelte';
import Form from './components/widgets/Form.svelte';
import Video from './components/widgets/Video.svelte';
import Map from './components/widgets/Map.svelte';
import Countdown from './components/widgets/Countdown.svelte';
import SplitContent from './components/widgets/SplitContent.svelte';

import Html from './components/widgets/Html.svelte';

// Default fallback component
import SectionHeader from './components/SectionHeader.svelte'; // Using as fallback for now or create a proper fallback

type BlockRegistry = Record<string, ComponentType>;

export const BLOCKS: BlockRegistry = {
    'ziro:hero': Hero,
    'ziro:features': Features,
    'ziro:cta': CTA,
    'ziro:gallery': Gallery,
    'ziro:contact-form': ContactForm,
    'ziro:content': Content,
    'ziro:faq': FAQ,
    'ziro:testimonials': Testimonials,
    'ziro:stats': Stats,
    'ziro:team': Team,
    'ziro:pricing': Pricing,
    'ziro:form': Form,
    'ziro:video': Video,
    'ziro:map': Map,
    'ziro:countdown': Countdown,
    'ziro:split_content': SplitContent,
    'ziro:html': Html,
};

// Force HMR
export function renderBlock(type: string): ComponentType | null {
    return BLOCKS[type] || null;
}

