import { writable, get } from 'svelte/store';
import { api } from '$lib/api/client';
import { toastStore } from './toast';

export type SectionType = 'hero' | 'features' | 'pricing' | 'cta' | 'testimonials' | 'custom' | 'header' | 'footer';

export interface Section {
    id: string;
    type: SectionType;
    title: string;
    content: string; // HTML string with Tailwind classes
    isAiGenerated: boolean;
}

interface EditorState {
    pageId: string | null;
    sections: Section[];
    selectedSectionId: string | null;
    isGenerating: boolean;
}

const initialSections: Section[] = [];

function createEditorStore() {
    const { subscribe, update, set } = writable<EditorState>({
        pageId: null,
        sections: initialSections,
        selectedSectionId: null,
        isGenerating: false
    });

    return {
        subscribe,
        setPageId: (id: string) => update(s => ({ ...s, pageId: id })),
        selectSection: (id: string) => update(s => ({ ...s, selectedSectionId: id })),

        addSection: (typeOrData: SectionType | { type: string; title?: string; content?: string; isAiGenerated?: boolean }, initialContent?: string) => update(s => {
            let newSection: Section;

            if (typeof typeOrData === 'object') {
                // Object format: { type, title?, content?, isAiGenerated? }
                const sectionType = typeOrData.type.replace('ziro:', '') as SectionType;
                newSection = {
                    id: crypto.randomUUID(),
                    type: sectionType,
                    title: typeOrData.title || sectionType.charAt(0).toUpperCase() + sectionType.slice(1),
                    content: typeOrData.content || `<div class="p-10 text-center border-2 border-dashed border-gray-200 rounded-xl">
          <h2 class="text-2xl font-bold text-gray-400">New ${sectionType} Section</h2>
          <p class="text-gray-400">Use AI to generate content</p>
        </div>`,
                    isAiGenerated: typeOrData.isAiGenerated ?? false
                };
            } else {
                // Legacy format: (type, initialContent?)
                newSection = {
                    id: crypto.randomUUID(),
                    type: typeOrData,
                    title: typeOrData.charAt(0).toUpperCase() + typeOrData.slice(1),
                    content: initialContent || `<div class="p-10 text-center border-2 border-dashed border-gray-200 rounded-xl">
          <h2 class="text-2xl font-bold text-gray-400">New ${typeOrData} Section</h2>
          <p class="text-gray-400">Use AI to generate content</p>
        </div>`,
                    isAiGenerated: false
                };
            }
            return { ...s, sections: [...s.sections, newSection], selectedSectionId: newSection.id };
        }),

        removeSection: (id: string) => update(s => ({
            ...s,
            sections: s.sections.filter(sec => sec.id !== id),
            selectedSectionId: s.selectedSectionId === id ? null : s.selectedSectionId
        })),

        updateSectionContent: (id: string, content: string) => update(s => ({
            ...s,
            sections: s.sections.map(sec => sec.id === id ? { ...sec, content } : sec)
        })),

        // Mock AI Generation
        generateSectionContent: async (id: string, prompt: string) => {
            update(s => ({ ...s, isGenerating: true }));

            // Simulate delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            const mockContent = `<section class="py-24 bg-white">
        <div class="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span class="text-blue-600 font-semibold tracking-wide uppercase text-sm">AI Generated</span>
            <h2 class="mt-2 text-3xl font-bold text-gray-900">Generated ${prompt}</h2>
            <p class="mt-4 text-gray-500 leading-relaxed">This content was generated based on your prompt: "${prompt}". It uses Tailwind CSS classes for styling.</p>
          </div>
          <div class="bg-gray-100 rounded-2xl h-64 w-full animate-pulse"></div>
        </div>
      </section>`;

            update(s => ({
                ...s,
                isGenerating: false,
                sections: s.sections.map(sec => sec.id === id ? { ...sec, content: mockContent, isAiGenerated: true } : sec)
            }));
        },

        // Persistence
        savePage: async (title: string) => {
            const state = get({ subscribe }); // Access current state
            const content = state.sections.map(section => ({
                type: 'ziro:html',
                props: {
                    content: section.content,
                    sectionType: section.type,
                    sectionId: section.id,
                    isAiGenerated: section.isAiGenerated
                }
            }));

            try {
                let response;
                if (state.pageId) {
                    // Update
                    response = await api.put<{ success: boolean; data: { id: string } }>(`/pages/${state.pageId}`, {
                        title: title, // Allow title updates
                        content: content
                    });
                } else {
                    // Create
                    response = await api.post<{ success: boolean; data: { id: string } }>('/pages', {
                        title: title,
                        status: 'draft',
                        content: content
                    });
                }

                if (response.success && response.data?.id) {
                    update(s => ({ ...s, pageId: response.data!.id }));
                    toastStore.success('Page saved successfully');
                    return true;
                }
                return false;
            } catch (err) {
                console.error('Failed to save page:', err);
                toastStore.error('Failed to save page');
                return false;
            }
        }
    };
}

export const editorStore = createEditorStore();
