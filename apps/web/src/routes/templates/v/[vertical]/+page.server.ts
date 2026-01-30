// Vertical demo page server load
import type { PageServerLoad } from './$types';
import { VERTICALS, type VerticalId } from '$lib/data/verticals';
import { generateDemoData } from '$lib/data/demo-data-v1';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params }) => {
    const verticalId = params.vertical as VerticalId;
    const vertical = VERTICALS[verticalId];

    if (!vertical) {
        throw error(404, `Plantilla "${verticalId}" no encontrada`);
    }

    // Generate demo data for this vertical
    const demoData = generateDemoData(verticalId, vertical);

    return {
        verticalId,
        vertical,
        demoData,
    };
};
