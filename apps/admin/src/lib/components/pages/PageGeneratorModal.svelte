<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import {
        X,
        Sparkles,
        Monitor,
        Tablet,
        Smartphone,
        Loader2,
    } from "lucide-svelte";
    import VerticalSelector from "./VerticalSelector.svelte";
    import { api } from "$lib/api/client";

    export let isOpen = false;

    const dispatch = createEventDispatcher<{
        close: void;
        generated: { title: string; content: any[]; pageId?: string };
    }>();

    // Form state
    let step = 1;
    let selectedVertical: string | null = null;
    let businessName = "";
    let businessDescription = "";
    let pageType: "home" | "about" | "services" | "contact" | "gallery" =
        "home";
    let style: "modern" | "minimal" | "bold" | "elegant" | "playful" = "modern";
    let saveAsDraft = true;
    let isGenerating = false;
    let generatedPreview: any = null;
    let previewViewport: "desktop" | "tablet" | "mobile" = "desktop";

    const pageTypes = [
        { id: "home", name: "Inicio", icon: "🏠" },
        { id: "about", name: "Sobre Nosotros", icon: "📖" },
        { id: "services", name: "Servicios", icon: "⚙️" },
        { id: "contact", name: "Contacto", icon: "📞" },
        { id: "gallery", name: "Galería", icon: "🖼️" },
    ];

    const styles = [
        { id: "modern", name: "Moderno", color: "#8B5CF6" },
        { id: "minimal", name: "Minimalista", color: "#374151" },
        { id: "bold", name: "Audaz", color: "#EF4444" },
        { id: "elegant", name: "Elegante", color: "#D4AF37" },
        { id: "playful", name: "Divertido", color: "#10B981" },
    ];

    function close() {
        isOpen = false;
        resetForm();
        dispatch("close");
    }

    function resetForm() {
        step = 1;
        selectedVertical = null;
        businessName = "";
        businessDescription = "";
        pageType = "home";
        style = "modern";
        generatedPreview = null;
    }

    function nextStep() {
        if (step < 3) step++;
    }

    function prevStep() {
        if (step > 1) step--;
    }

    async function generatePage() {
        if (!selectedVertical || !businessName) return;

        isGenerating = true;

        try {
            const response = (await api.post("/page-generator/generate", {
                vertical: selectedVertical,
                pageType,
                style,
                businessName,
                businessDescription,
                saveAsDraft,
            })) as { success: boolean; data?: any };

            if (response.success) {
                generatedPreview = response.data;
                step = 4; // Preview step
            }
        } catch (error) {
            console.error("Generation error:", error);
        } finally {
            isGenerating = false;
        }
    }

    function confirmGeneration() {
        if (generatedPreview) {
            dispatch("generated", {
                title: generatedPreview.title,
                content: generatedPreview.content,
                pageId: generatedPreview.pageId,
            });
            close();
        }
    }

    function setPageType(id: string) {
        pageType = id as typeof pageType;
    }

    function setStyle(id: string) {
        style = id as typeof style;
    }

    $: viewportWidth =
        previewViewport === "desktop"
            ? "100%"
            : previewViewport === "tablet"
              ? "768px"
              : "375px";
</script>

{#if isOpen}
    <div
        class="modal-overlay"
        on:click={close}
        on:keydown
        role="button"
        tabindex="0"
    >
        <div
            class="modal-content"
            on:click|stopPropagation
            on:keydown
            role="dialog"
            aria-modal="true"
        >
            <!-- Header -->
            <div class="modal-header">
                <div class="flex items-center gap-3">
                    <Sparkles class="w-6 h-6 text-[var(--accent-primary)]" />
                    <h2 class="text-xl font-bold">
                        Generador de Páginas con AI
                    </h2>
                </div>
                <button class="btn-icon btn-ghost" on:click={close}>
                    <X class="w-5 h-5" />
                </button>
            </div>

            <!-- Progress -->
            <div class="progress-bar">
                {#each [1, 2, 3, 4] as s}
                    <div
                        class="progress-step"
                        class:active={step >= s}
                        class:current={step === s}
                    >
                        {s}
                    </div>
                {/each}
            </div>

            <!-- Content -->
            <div class="modal-body">
                {#if step === 1}
                    <!-- Step 1: Vertical Selection -->
                    <div class="step-content">
                        <h3 class="text-lg font-semibold mb-4">
                            ¿Cuál es tu industria?
                        </h3>
                        <VerticalSelector bind:selected={selectedVertical} />
                    </div>
                {:else if step === 2}
                    <!-- Step 2: Business Info -->
                    <div class="step-content">
                        <h3 class="text-lg font-semibold mb-4">
                            Información del negocio
                        </h3>
                        <div class="space-y-4">
                            <div>
                                <label for="business-name" class="label"
                                    >Nombre del negocio *</label
                                >
                                <input
                                    id="business-name"
                                    type="text"
                                    class="input"
                                    placeholder="Mi Restaurante"
                                    bind:value={businessName}
                                />
                            </div>
                            <div>
                                <label for="business-desc" class="label"
                                    >Descripción (opcional)</label
                                >
                                <textarea
                                    id="business-desc"
                                    class="input min-h-[100px]"
                                    placeholder="Describe brevemente tu negocio..."
                                    bind:value={businessDescription}
                                ></textarea>
                            </div>
                        </div>
                    </div>
                {:else if step === 3}
                    <!-- Step 3: Page Type & Style -->
                    <div class="step-content">
                        <h3 class="text-lg font-semibold mb-4">
                            Tipo de página y estilo
                        </h3>

                        <div class="mb-6">
                            <label class="label mb-2">Tipo de página</label>
                            <div class="flex flex-wrap gap-2">
                                {#each pageTypes as pt}
                                    <button
                                        type="button"
                                        class="pill"
                                        class:selected={pageType === pt.id}
                                        on:click={() => setPageType(pt.id)}
                                    >
                                        <span>{pt.icon}</span>
                                        <span>{pt.name}</span>
                                    </button>
                                {/each}
                            </div>
                        </div>

                        <div class="mb-6">
                            <label class="label mb-2">Estilo visual</label>
                            <div class="flex flex-wrap gap-2">
                                {#each styles as s}
                                    <button
                                        type="button"
                                        class="pill"
                                        class:selected={style === s.id}
                                        on:click={() => setStyle(s.id)}
                                    >
                                        <span
                                            class="w-3 h-3 rounded-full"
                                            style="background: {s.color}"
                                        ></span>
                                        <span>{s.name}</span>
                                    </button>
                                {/each}
                            </div>
                        </div>

                        <label class="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                bind:checked={saveAsDraft}
                                class="form-checkbox"
                            />
                            <span class="text-sm"
                                >Guardar como borrador automáticamente</span
                            >
                        </label>
                    </div>
                {:else if step === 4}
                    <!-- Step 4: Preview -->
                    <div class="step-content preview-step">
                        <div class="flex items-center justify-between mb-4">
                            <h3 class="text-lg font-semibold">Vista previa</h3>
                            <div
                                class="flex gap-1 bg-[var(--bg-elevated)] rounded-lg p-1"
                            >
                                <button
                                    class="viewport-btn"
                                    class:active={previewViewport === "desktop"}
                                    on:click={() =>
                                        (previewViewport = "desktop")}
                                >
                                    <Monitor class="w-4 h-4" />
                                </button>
                                <button
                                    class="viewport-btn"
                                    class:active={previewViewport === "tablet"}
                                    on:click={() =>
                                        (previewViewport = "tablet")}
                                >
                                    <Tablet class="w-4 h-4" />
                                </button>
                                <button
                                    class="viewport-btn"
                                    class:active={previewViewport === "mobile"}
                                    on:click={() =>
                                        (previewViewport = "mobile")}
                                >
                                    <Smartphone class="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div
                            class="preview-frame"
                            style="max-width: {viewportWidth}"
                        >
                            {#if generatedPreview}
                                <div class="preview-content">
                                    <h1 class="text-2xl font-bold mb-4">
                                        {generatedPreview.title}
                                    </h1>
                                    <div
                                        class="text-sm text-[var(--text-secondary)]"
                                    >
                                        {generatedPreview.content?.length || 0} secciones
                                        generadas
                                    </div>
                                    {#if generatedPreview.meta?.aiGenerated}
                                        <div
                                            class="mt-2 inline-flex items-center gap-1 text-xs bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] px-2 py-1 rounded-full"
                                        >
                                            <Sparkles class="w-3 h-3" />
                                            Generado con AI
                                        </div>
                                    {/if}
                                </div>
                            {/if}
                        </div>
                    </div>
                {/if}
            </div>

            <!-- Footer -->
            <div class="modal-footer">
                {#if step > 1 && step < 4}
                    <button class="btn-ghost" on:click={prevStep}
                        >Anterior</button
                    >
                {:else}
                    <div></div>
                {/if}

                {#if step < 3}
                    <button
                        class="btn-primary"
                        on:click={nextStep}
                        disabled={step === 1 && !selectedVertical}
                    >
                        Continuar
                    </button>
                {:else if step === 3}
                    <button
                        class="btn-primary"
                        on:click={generatePage}
                        disabled={isGenerating || !businessName}
                    >
                        {#if isGenerating}
                            <Loader2 class="w-4 h-4 mr-2 animate-spin" />
                            Generando...
                        {:else}
                            <Sparkles class="w-4 h-4 mr-2" />
                            Generar Página
                        {/if}
                    </button>
                {:else if step === 4}
                    <div class="flex gap-2">
                        <button class="btn-ghost" on:click={() => (step = 3)}
                            >Modificar</button
                        >
                        <button
                            class="btn-primary"
                            on:click={confirmGeneration}
                        >
                            Usar esta página
                        </button>
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100;
        padding: 1rem;
    }

    .modal-content {
        background: var(--bg-surface);
        border-radius: 1rem;
        width: 100%;
        max-width: 800px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    }

    .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.25rem 1.5rem;
        border-bottom: 1px solid var(--border-default);
    }

    .progress-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 2rem;
        padding: 1rem;
        background: var(--bg-base);
    }

    .progress-step {
        width: 2rem;
        height: 2rem;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
        font-weight: 600;
        background: var(--bg-elevated);
        color: var(--text-tertiary);
        transition: all 0.2s;
    }

    .progress-step.active {
        background: var(--accent-primary);
        color: white;
    }

    .progress-step.current {
        box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.3);
    }

    .modal-body {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
    }

    .modal-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        border-top: 1px solid var(--border-default);
        background: var(--bg-base);
    }

    .label {
        display: block;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text-secondary);
        margin-bottom: 0.5rem;
    }

    .pill {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 9999px;
        border: 1px solid var(--border-default);
        background: var(--bg-surface);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.15s;
    }

    .pill:hover {
        border-color: var(--accent-primary);
    }

    .pill.selected {
        background: var(--accent-primary);
        border-color: var(--accent-primary);
        color: white;
    }

    .viewport-btn {
        padding: 0.5rem;
        border-radius: 0.375rem;
        color: var(--text-tertiary);
        transition: all 0.15s;
    }

    .viewport-btn:hover {
        color: var(--text-primary);
    }

    .viewport-btn.active {
        background: var(--bg-surface);
        color: var(--accent-primary);
    }

    .preview-frame {
        margin: 0 auto;
        background: white;
        border-radius: 0.5rem;
        border: 1px solid var(--border-default);
        min-height: 300px;
        transition: max-width 0.3s ease;
    }

    .preview-content {
        padding: 2rem;
        text-align: center;
    }

    .preview-step {
        background: var(--bg-base);
        margin: -1.5rem;
        padding: 1.5rem;
    }
</style>
