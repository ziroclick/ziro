<script lang="ts">
    export let type: string = "text";
    export let placeholder: string = "";
    export let value: string | number = "";
    export let label: string = "";
    export let id: string = Math.random().toString(36).substring(7);
    export let className: string = "";
    export let error: string = "";
    export let disabled: boolean = false;
    export let readonly: boolean = false;

    // Handle both directions of binding
    function handleInput(e: Event) {
        value = (e.target as HTMLInputElement).value;
    }
</script>

<div class="flex flex-col gap-1.5 w-full {className}">
    {#if label}
        <label for={id} class="text-xs font-medium text-secondary ml-1">
            {label}
        </label>
    {/if}

    <div class="relative group">
        {#if $$slots.icon}
            <div
                class="absolute left-3 top-1/2 -translate-y-1/2 text-tertiary group-focus-within:text-primary transition-colors"
            >
                <slot name="icon" />
            </div>
        {/if}

        <input
            {id}
            {type}
            {value}
            {placeholder}
            {disabled}
            {readonly}
            on:input={handleInput}
            on:change
            on:blur
            on:focus
            on:keydown
            on:keyup
            on:click
            class="input {$$slots.icon ? 'pl-9' : ''} {error
                ? 'border-error ring-1 ring-error/20'
                : 'border-transparent focus:border-violet-500/50'} bg-white/50 dark:bg-black/20 backdrop-blur-sm focus:bg-white dark:focus:bg-black/40 focus:ring-4 focus:ring-violet-500/10 transition-all duration-300"
        />
    </div>

    {#if error}
        <span class="text-xs text-error ml-1 slide-in">{error}</span>
    {/if}
</div>
