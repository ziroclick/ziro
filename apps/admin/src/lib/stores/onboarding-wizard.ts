import { writable } from 'svelte/store';

import { api } from '$lib/api/client';
import { toastStore } from './toast';
import { DEFAULT_HOMEPAGE_SECTIONS } from '$lib/templates/default-site';
import { goto } from '$app/navigation';

export type OnboardingStep = 'welcome' | 'domain-check' | 'scanning' | 'manual-upload' | 'review' | 'generating';

interface OnboardingState {
    step: OnboardingStep;
    hasDomain: boolean | null;
    domainUrl: string;
    scrapedData: {
        title?: string;
        description?: string;
        colors?: string[];
        images?: string[];
    } | null;
    manualData: {
        name: string;
        description: string;
        files: File[];
    };
}

const initialState: OnboardingState = {
    step: 'welcome',
    hasDomain: null,
    domainUrl: '',
    scrapedData: null,
    manualData: {
        name: '',
        description: '',
        files: []
    }
};

function createOnboardingStore() {
    // Load initial state from localStorage if available
    const storedState = typeof localStorage !== 'undefined'
        ? JSON.parse(localStorage.getItem('ziro_onboarding') || 'null')
        : null;

    const { subscribe, update, set } = writable<OnboardingState>(storedState || initialState);

    if (typeof localStorage !== 'undefined') {
        subscribe(val => {
            localStorage.setItem('ziro_onboarding', JSON.stringify(val));
        });
    }

    return {
        subscribe,
        setStep: (step: OnboardingStep) => update(s => ({ ...s, step })),
        setHasDomain: (hasDomain: boolean) => update(s => ({ ...s, hasDomain })),
        setDomainUrl: (url: string) => update(s => ({ ...s, domainUrl: url })),

        // Mock Action: Scan Domain
        scanDomain: async (url: string) => {
            update(s => ({ ...s, step: 'scanning' }));

            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 3000));

            const mockData = {
                title: "Detected Business: " + url,
                description: "We found this is a modern SaaS platform...",
                colors: ["#2563eb", "#ffffff", "#000000"],
                images: ["/placeholder-logo.png", "/hero-banner.jpg"]
            };

            update(s => ({
                ...s,
                scrapedData: mockData,
                step: 'review'
            }));
        },

        generateSite: async () => {
            update(s => ({ ...s, step: 'generating' }));

            try {
                // 1. Create Default Homepage
                const content = DEFAULT_HOMEPAGE_SECTIONS.map(section => ({
                    type: 'ziro:html',
                    props: {
                        content: section.content,
                        sectionType: section.type,
                        sectionId: crypto.randomUUID(),
                        isAiGenerated: true
                    }
                }));

                const response = await api.post<{ success: boolean; data: { id: string } }>('/pages', {
                    title: 'Home',
                    status: 'published',
                    content: content
                });

                if (response.success && response.data?.id) {
                    toastStore.success('Site generated successfully!');
                    // Redirect to the editor for the new page
                    goto(`/pages/editor/${response.data.id}`);
                    set(initialState); // Reset wizard
                } else {
                    throw new Error('Failed to create page');
                }

            } catch (error) {
                console.error("Site generation failed:", error);
                toastStore.error("Failed to generate site");
                update(s => ({ ...s, step: 'review' })); // Go back to review on error
            }
        },

        reset: () => set(initialState)
    };
}

export const onboardingStore = createOnboardingStore();
