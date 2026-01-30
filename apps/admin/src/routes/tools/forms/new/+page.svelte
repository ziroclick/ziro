<script lang="ts">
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
    } from "lucide-svelte";
    import { formsStore } from "$lib/stores";
    import { toastStore } from "$lib/stores/toast";

    // Form data
    let name = "";
    let description = "";
    let status: "draft" | "active" = "draft";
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

    // Form fields
    interface FormField {
        id: string;
        type: string;
        label: string;
        placeholder?: string;
        required: boolean;
        options?: string[];
    }

    let fields: FormField[] = [
        {
            id: crypto.randomUUID(),
            type: "text",
            label: "Name",
            required: true,
            placeholder: "Your name",
        },
        {
            id: crypto.randomUUID(),
            type: "email",
            label: "Email",
            required: true,
            placeholder: "your@email.com",
        },
        {
            id: crypto.randomUUID(),
            type: "textarea",
            label: "Message",
            required: true,
            placeholder: "How can we help?",
        },
    ];

    // Drag state
    let draggedIndex: number | null = null;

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
            const form = await formsStore.createForm({
                name,
                description,
                status,
                fields,
                settings: {},
            } as any);

            if (form) {
                toastStore.success("Form created successfully");
                goto("/tools/forms");
            }
        } catch (error) {
            toastStore.error("Failed to create form");
        } finally {
            isSaving = false;
        }
    }

    function getFieldIcon(type: string) {
        return fieldTypes.find((f) => f.id === type)?.icon || Type;
    }
</script>

<svelte:head>
    <title>New Form | ZIRO Admin</title>
</svelte:head>

<div class="max-w-4xl mx-auto space-y-6 animate-in">
    <!-- Header -->
    <div class="flex items-center gap-4">
        <a
            href="/tools/forms"
            class="w-10 h-10 rounded-lg flex items-center justify-center bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition"
        >
            <ArrowLeft class="w-5 h-5" />
        </a>
        <div class="flex-1">
            <h1 class="text-2xl font-semibold">New Form</h1>
            <p class="text-[var(--text-secondary)] mt-1">
                Build your form with drag and drop
            </p>
        </div>
        <button on:click={handleSave} disabled={isSaving} class="btn-primary">
            {#if isSaving}
                <Loader2 class="w-4 h-4 animate-spin" />
            {:else}
                <Save class="w-4 h-4" />
            {/if}
            Save Form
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
                        for="form-status"
                        class="text-sm text-[var(--text-secondary)]"
                        >Status:</label
                    >
                    <select
                        id="form-status"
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
                            class="group bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg p-4 cursor-move transition-shadow hover:shadow-md {draggedIndex ===
                            idx
                                ? 'opacity-50'
                                : ''}"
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
                                                bind:checked={field.required}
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
                                            placeholder="Placeholder text..."
                                            class="input text-sm py-1 flex-1"
                                            bind:value={field.placeholder}
                                        />
                                    </div>

                                    {#if field.type === "select" || field.type === "radio"}
                                        <div
                                            class="text-sm text-[var(--text-secondary)]"
                                        >
                                            Options:
                                            <input
                                                type="text"
                                                class="input text-sm py-1 ml-2"
                                                value={field.options?.join(
                                                    ", ",
                                                )}
                                                on:blur={(e) =>
                                                    (field.options =
                                                        e.currentTarget.value
                                                            .split(",")
                                                            .map((s) =>
                                                                s.trim(),
                                                            )
                                                            .filter(Boolean))}
                                                placeholder="Option 1, Option 2, ..."
                                            />
                                        </div>
                                    {/if}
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
                    <div class="text-center py-8 text-[var(--text-tertiary)]">
                        <p>No fields yet. Add fields from the sidebar.</p>
                    </div>
                {/if}
            </div>
        </div>

        <!-- Sidebar: Add Fields -->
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

            <!-- Preview Card -->
            <div class="glass-card p-4">
                <h3 class="font-semibold mb-3">Preview</h3>
                <div class="text-xs text-[var(--text-tertiary)] space-y-2">
                    <p><strong>Fields:</strong> {fields.length}</p>
                    <p>
                        <strong>Required:</strong>
                        {fields.filter((f) => f.required).length}
                    </p>
                    <p>
                        <strong>Status:</strong>
                        <span
                            class={status === "active"
                                ? "text-green-500"
                                : "text-yellow-500"}>{status}</span
                        >
                    </p>
                </div>
            </div>
        </div>
    </div>
</div>

<style>
</style>
