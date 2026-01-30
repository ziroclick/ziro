import type { ComponentType } from 'svelte';
import Hero from './components/widgets/Hero.svelte';
import Features from './components/widgets/Features.svelte';
import CTA from './components/widgets/CTA.svelte';
import Gallery from './components/widgets/Gallery.svelte';
import ContactForm from './components/widgets/ContactForm.svelte';
import Content from './components/widgets/Content.svelte';
import Html from './components/widgets/Html.svelte';

type BlockRegistry = Record<string, ComponentType>;

export const BLOCKS: BlockRegistry = {
    'ziro:hero': Hero,
    'ziro:features': Features,
    'ziro:cta': CTA,
    'ziro:gallery': Gallery,
    'ziro:contact-form': ContactForm,
    'ziro:content': Content,
    'ziro:html': Html,
};

export function renderBlock(type: string): ComponentType | null {
    return BLOCKS[type] || null;
}
