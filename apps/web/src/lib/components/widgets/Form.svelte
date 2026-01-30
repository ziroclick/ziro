<script lang="ts">
    /**
     * Form Widget
     * Renders a dynamic form fetched from the API
     */
    import { onMount } from "svelte";
    import * as Icons from "lucide-svelte";
    import { page } from "$app/stores";

    export let title: string = "Contact Us";
    export let formId: string = "";
    export let showTitle: boolean = true;

    let form: any = null;
    let loading = true;
    let error = "";
    let submitting = false;
    let success = false;
    let formData: Record<string, any> = {};

    // Get API URL from page data or env
    // Assuming relative path works via proxy or absolute URL from config
    const API_BASE = import.meta.env.VITE_API_URL || "https://api.ziro.click"; // Fallback

    onMount(async () => {
        if (!formId) {
            loading = false;
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/api/forms/public/${formId}`);
            const data = await res.json();

            if (data.success) {
                form = data.data;
                // Initialize default values
                if (form.fields) {
                    form.fields.forEach((field: any) => {
                        formData[field.name] = field.defaultValue || "";
                    });
                }
            } else {
                error = data.error || "Failed to load form";
            }
        } catch (e) {
            console.error(e);
            error = "Error loading form";
        } finally {
            loading = false;
        }
    });

    async function handleSubmit() {
        if (!formId) return;

        submitting = true;
        error = "";

        try {
            const res = await fetch(`${API_BASE}/api/forms/${formId}/submit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (data.success) {
                success = true;
                formData = {}; // Reset
            } else {
                error = data.error || "Failed to submit form";
            }
        } catch (e) {
            console.error(e);
            error = "Network error submitting form";
        } finally {
            submitting = false;
        }
    }
</script>

<section class="py-20 px-4 bg-white">
    <div class="container mx-auto max-w-2xl">
        {#if showTitle && (title || (form && form.name))}
            <h2 class="text-3xl font-bold text-gray-900 text-center mb-8">
                {title || (form ? form.name : "")}
            </h2>
        {/if}

        {#if loading}
            <div class="flex justify-center py-12">
                <Icons.Loader2 size={32} class="animate-spin text-purple-600" />
            </div>
        {:else if success}
            <div
                class="bg-green-50 border border-green-200 rounded-xl p-8 text-center animate-fade-in"
            >
                <div
                    class="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                    <Icons.CheckCircle size={32} />
                </div>
                <h3 class="text-xl font-bold text-green-800 mb-2">
                    Message Sent!
                </h3>
                <p class="text-green-700">
                    Thank you for contacting us. We will get back to you
                    shortly.
                </p>
                <button
                    class="mt-6 text-green-700 font-semibold hover:underline"
                    on:click={() => (success = false)}
                >
                    Send another message
                </button>
            </div>
        {:else if form}
            <form on:submit|preventDefault={handleSubmit} class="space-y-6">
                <!-- Description -->
                {#if form.description}
                    <p class="text-gray-600 text-center mb-6">
                        {form.description}
                    </p>
                {/if}

                <!-- Error Alert -->
                {#if error}
                    <div
                        class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2"
                    >
                        <Icons.AlertCircle size={20} class="mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                {/if}

                <div class="space-y-4">
                    {#each form.fields || [] as field}
                        <div class="space-y-1">
                            <label
                                class="block text-sm font-medium text-gray-700"
                            >
                                {field.label}
                                {#if field.required}
                                    <span class="text-red-500">*</span>
                                {/if}
                            </label>

                            {#if field.type === "textarea"}
                                <textarea
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    rows="4"
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow resize-y"
                                ></textarea>
                            {:else if field.type === "select"}
                                <select
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow bg-white"
                                >
                                    <option value="" disabled selected
                                        >Select an option...</option
                                    >
                                    {#each field.options || [] as option}
                                        <option value={option.value || option}
                                            >{option.label || option}</option
                                        >
                                    {/each}
                                </select>
                            {:else if field.type === "checkbox"}
                                <label
                                    class="flex items-center gap-2 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        bind:checked={formData[field.name]}
                                        required={field.required}
                                        class="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <span class="text-sm text-gray-700"
                                        >{field.label}</span
                                    >
                                </label>
                            {:else if field.type === "email"}
                                <input
                                    type="email"
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow"
                                />
                            {:else if field.type === "number"}
                                <input
                                    type="number"
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow"
                                />
                            {:else if field.type === "tel"}
                                <input
                                    type="tel"
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow"
                                />
                            {:else}
                                <input
                                    type="text"
                                    bind:value={formData[field.name]}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-shadow"
                                />
                            {/if}

                            {#if field.helpText}
                                <p class="text-xs text-gray-500">
                                    {field.helpText}
                                </p>
                            {/if}
                        </div>
                    {/each}
                </div>

                <div class="pt-4">
                    <button
                        type="submit"
                        disabled={submitting}
                        class="w-full py-3 px-6 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex justify-center items-center gap-2"
                    >
                        {#if submitting}
                            <Icons.Loader2 size={20} class="animate-spin" />
                            Sending...
                        {:else}
                            {form.params?.submitText || "Send Message"}
                        {/if}
                    </button>
                </div>
            </form>
        {:else if !loading && !formId}
            <div
                class="bg-yellow-50 border border-yellow-200 p-8 rounded-xl text-center"
            >
                <Icons.AlertTriangle
                    size={32}
                    class="mx-auto text-yellow-600 mb-2"
                />
                <h3 class="font-bold text-yellow-800">No Form Selected</h3>
                <p class="text-yellow-700 text-sm">
                    Please configure the Form ID in the page editor.
                </p>
            </div>
        {:else}
            <div
                class="bg-red-50 border border-red-200 p-8 rounded-xl text-center"
            >
                <Icons.AlertCircle
                    size={32}
                    class="mx-auto text-red-600 mb-2"
                />
                <h3 class="font-bold text-red-800">Form Not Found</h3>
                <p class="text-red-700 text-sm">
                    {error || "The requested form could not be loaded."}
                </p>
            </div>
        {/if}
    </div>
</section>

<style>
    @keyframes fade-in {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fade-in {
        animation: fade-in 0.3s ease-out forwards;
    }
</style>
