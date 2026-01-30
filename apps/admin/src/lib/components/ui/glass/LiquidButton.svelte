<script lang="ts">
    export let type: "button" | "submit" | "reset" = "button";
    export let variant: "primary" | "secondary" | "ghost" | "danger" =
        "primary";
    export let size: "sm" | "md" | "lg" | "icon" = "md";
    export let className: string = "";
    export let disabled: boolean = false;
    export let loading: boolean = false;

    export let href: string = "";
    export let title: string = "";

    const variants = {
        primary: "btn-primary",
        secondary: "btn-secondary",
        ghost: "btn-ghost",
        danger: "btn-danger",
    };

    const sizes = {
        sm: "text-xs px-3 py-1.5",
        md: "text-sm px-4 py-2",
        lg: "text-base px-6 py-3",
        icon: "p-2",
    };
</script>

{#if href}
    <a
        {href}
        class="btn {variants[variant]} {sizes[
            size
        ]} {className} relative overflow-hidden group {disabled || loading
            ? 'opacity-50 cursor-not-allowed pointer-events-none'
            : 'active:scale-95 hover:shadow-lg'} transition-all duration-200 inline-flex items-center justify-center"
        on:click
        {title}
    >
        <span class="relative z-10 flex items-center gap-2">
            <slot />
        </span>
        {#if variant === "primary"}
            <div
                class="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"
            ></div>
        {/if}
    </a>
{:else}
    <button
        {type}
        class="btn {variants[variant]} {sizes[
            size
        ]} {className} relative overflow-hidden group {disabled || loading
            ? 'opacity-50 cursor-not-allowed'
            : 'active:scale-95 hover:shadow-lg'} transition-all duration-200 inline-flex items-center justify-center"
        {disabled}
        on:click
        {title}
    >
        {#if loading}
            <svg
                class="animate-spin -ml-1 mr-2 h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                ></circle>
                <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
            </svg>
        {/if}

        <span class="relative z-10 flex items-center gap-2">
            <slot />
        </span>

        {#if variant === "primary"}
            <!-- Inner Glow for Primary -->
            <div
                class="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"
            ></div>
        {/if}
    </button>
{/if}
