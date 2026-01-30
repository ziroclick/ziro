<script lang="ts">
    import { onMount } from "svelte";
    import { page } from "$app/stores";
    import { goto } from "$app/navigation";
    import {
        ArrowLeft,
        Save,
        Plus,
        Trash2,
        GripVertical,
        Type,
        Mail,
        AlignLeft,
        ChevronDown,
        CheckSquare,
        Circle,
        Upload,
        Loader2,
        Inbox,
        Copy,
        ExternalLink,
    } from "lucide-svelte";
    import { formsStore } from "$lib/stores";
    import { toastStore } from "$lib/stores/toast";

    let id = "";
    $: id = $page.params.id ?? "";

    // Form data
    let name = "";
    let description = "";
    let status: "draft" | "active" = "draft";
    let isLoading = true;
    let isSaving = false;

    // Available field types
    const fieldTypes = [
        { id: "text", label: "Text", icon: Type },
        { id: "email", label: "Email", icon: Mail },
        { id: "textarea", label: "Textarea", icon: AlignLeft },
        { id: "select", label: "Dropdown", icon: ChevronDown },
        { id: "checkbox", label: "Checkbox", icon: CheckSquare },
        { id: "radio", label: "Radio", icon: Circle },
        { id: "file", label: "File Upload", icon: Upload },
    ];

    // Local FormField interface for UI - separate from store type to allow flexibility
    interface FormField {
        id: string;
        name: string;
        type:
            | "text"
            | "email"
            | "textarea"
            | "select"
            | "checkbox"
            | "radio"
            | "number"
            | "date"
            | "file";
        label?: string;
        placeholder?: string;
        required?: boolean;
        options?: string[];
    }

    // Use any[] for flexibility between UI and API types
    let fields: any[] = [];
    let submissionsCount = 0;
    let draggedIndex: number | null = null;

    onMount(async () => {
        if (!id) return;
        try {
            const form = await formsStore.getFormById(id);
            if (form) {
                name = form.name;
                description = form.description || "";
                status = form.status;
                fields = (form.fields || []) as any[];
                submissionsCount = form.submissions_count || 0;
            } else {
                toastStore.error("Form not found");
                goto("/tools/forms");
            }
        } catch (e) {
            toastStore.error("Failed to load form");
        } finally {
            isLoading = false;
        }
    });

    function addField(type: string) {
        const fieldType = fieldTypes.find((f) => f.id === type);
        fields = [
            ...fields,
            {
                id: crypto.randomUUID(),
                type,
                label: fieldType?.label || "New Field",
                required: false,
                placeholder: "",
                options:
                    type === "select" || type === "radio"
                        ? ["Option 1", "Option 2"]
                        : undefined,
            },
        ];
    }

    function removeField(index: number) {
        fields = fields.filter((_, i) => i !== index);
    }

    function handleDragStart(index: number) {
        draggedIndex = index;
    }

    function handleDragOver(event: DragEvent, index: number) {
        event.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;

        const newFields = [...fields];
        const [dragged] = newFields.splice(draggedIndex, 1);
        newFields.splice(index, 0, dragged);
        fields = newFields;
        draggedIndex = index;
    }

    function handleDragEnd() {
        draggedIndex = null;
    }

    async function handleSave() {
        if (!name.trim()) {
            toastStore.error("Form name is required");
            return;
        }

        isSaving = true;
        try {
            await formsStore.updateForm(id, {
                name,
                description,
                status,
                fields: fields as any,
            });
            toastStore.success("Form updated successfully");
        } catch (error) {
            toastStore.error("Failed to update form");
        } finally {
            isSaving = false;
        }
    }

    function copyEmbedCode() {
        const code = `<form action="/api/forms/${id}/submit" method="POST">...fields...</form>`;
        navigator.clipboard.writeText(code);
        toastStore.success("Embed code copied!");
    }

    function getFieldIcon(type: string) {
        return fieldTypes.find((f) => f.id === type)?.icon || Type;
    }
</script>

<svelte:head>
    <title>Edit Form | ZIRO Admin</title>
</svelte:head>

{#if isLoading}
    <div class="flex items-center justify-center py-20">
        <Loader2 class="w-8 h-8 animate-spin text-[var(--accent-primary)]" />
    </div>
{:else}
    <div class="max-w-4xl mx-auto space-y-6 animate-in">
        <!-- Header -->
        <div class="flex items-center gap-4">
            <a href="/tools/forms" class="btn-icon">
                <ArrowLeft class="w-5 h-5" />
            </a>
            <div class="flex-1">
                <h1 class="text-2xl font-semibold">{name || "Edit Form"}</h1>
                <p class="text-[var(--text-secondary)] mt-1">
                    {submissionsCount} submissions
                </p>
            </div>
            <a href={`/tools/forms/${id}/submissions`} class="btn-secondary">
                <Inbox class="w-4 h-4" />
                View Entries
            </a>
            <button
                on:click={handleSave}
                disabled={isSaving}
                class="btn-primary"
            >
                {#if isSaving}
                    <Loader2 class="w-4 h-4 animate-spin" />
                {:else}
                    <Save class="w-4 h-4" />
                {/if}
                Save
            </button>
        </div>

        <div class="grid lg:grid-cols-3 gap-6">
            <!-- Main Form Editor -->
            <div class="lg:col-span-2 space-y-4">
                <!-- Form Settings -->
                <div class="glass-card p-6 space-y-4">
                    <input
                        type="text"
                        placeholder="Form name..."
                        class="text-xl font-semibold bg-transparent border-none outline-none w-full placeholder:text-[var(--text-tertiary)]"
                        bind:value={name}
                    />
                    <textarea
                        placeholder="Form description (optional)"
                        class="input w-full resize-none"
                        rows="2"
                        bind:value={description}
                    ></textarea>
                    <div class="flex items-center gap-4">
                        <label
                            for="form-edit-status"
                            class="text-sm text-[var(--text-secondary)]"
                            >Status:</label
                        >
                        <select
                            id="form-edit-status"
                            bind:value={status}
                            class="input w-auto"
                        >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                        </select>
                    </div>
                </div>

                <!-- Fields -->
                <div class="glass-card p-6">
                    <h3 class="font-semibold mb-4">Form Fields</h3>

                    <div class="space-y-3">
                        {#each fields as field, idx (field.id)}
                            <div
                                class="group bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-4 cursor-move transition-shadow hover:shadow-md"
                                draggable="true"
                                on:dragstart={() => handleDragStart(idx)}
                                on:dragover={(e) => handleDragOver(e, idx)}
                                on:dragend={handleDragEnd}
                                role="listitem"
                            >
                                <div class="flex items-start gap-3">
                                    <div
                                        class="text-[var(--text-tertiary)] cursor-grab"
                                    >
                                        <GripVertical class="w-5 h-5" />
                                    </div>

                                    <div class="flex-1 space-y-3">
                                        <div class="flex items-center gap-2">
                                            <svelte:component
                                                this={getFieldIcon(field.type)}
                                                class="w-4 h-4 text-[var(--accent-primary)]"
                                            />
                                            <input
                                                type="text"
                                                class="font-medium bg-transparent border-none outline-none flex-1"
                                                bind:value={field.label}
                                            />
                                            <label
                                                class="text-xs flex items-center gap-1.5 text-[var(--text-secondary)]"
                                            >
                                                <input
                                                    type="checkbox"
                                                    bind:checked={
                                                        field.required
                                                    }
                                                    class="w-3.5 h-3.5"
                                                />
                                                Required
                                            </label>
                                        </div>

                                        <div class="flex gap-2">
                                            <select
                                                bind:value={field.type}
                                                class="input text-sm py-1 w-auto"
                                            >
                                                {#each fieldTypes as ft}
                                                    <option value={ft.id}
                                                        >{ft.label}</option
                                                    >
                                                {/each}
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Placeholder..."
                                                class="input text-sm py-1 flex-1"
                                                bind:value={field.placeholder}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        on:click={() => removeField(idx)}
                                        class="opacity-0 group-hover:opacity-100 p-1.5 text-red-500 hover:bg-red-500/10 rounded transition"
                                    >
                                        <Trash2 class="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        {/each}
                    </div>

                    {#if fields.length === 0}
                        <div
                            class="text-center py-8 text-[var(--text-tertiary)]"
                        >
                            <p>No fields yet. Add fields from the sidebar.</p>
                        </div>
                    {/if}
                </div>
            </div>

            <!-- Sidebar -->
            <div class="space-y-4">
                <div class="glass-card p-4">
                    <h3 class="font-semibold mb-3">Add Field</h3>
                    <div class="grid grid-cols-2 gap-2">
                        {#each fieldTypes as ft}
                            <button
                                on:click={() => addField(ft.id)}
                                class="flex items-center gap-2 p-3 rounded-lg border border-[var(--border-default)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5 transition text-sm text-left"
                            >
                                <svelte:component
                                    this={ft.icon}
                                    class="w-4 h-4 text-[var(--accent-primary)]"
                                />
                                {ft.label}
                            </button>
                        {/each}
                    </div>
                </div>

                <!-- Embed Code -->
                <div class="glass-card p-4">
                    <h3 class="font-semibold mb-3">Embed</h3>
                    <p class="text-xs text-[var(--text-secondary)] mb-3">
                        Use this form on external sites
                    </p>
                    <button
                        on:click={copyEmbedCode}
                        class="btn-secondary w-full text-sm"
                    >
                        <Copy class="w-4 h-4" />
                        Copy Embed Code
                    </button>
                    <a
                        href={`/api/forms/${id}/submit`}
                        target="_blank"
                        class="btn-secondary w-full text-sm mt-2"
                    >
                        <ExternalLink class="w-4 h-4" />
                        View Endpoint
                    </a>
                </div>
            </div>
        </div>
    </div>
{/if}

<style>
    .btn-icon {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
        transition: all 0.2s;
    }
    .btn-icon:hover {
        color: var(--text-primary);
        border-color: var(--border-hover);
    }
</style>
