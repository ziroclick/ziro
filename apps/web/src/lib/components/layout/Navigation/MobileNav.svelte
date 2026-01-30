<script lang="ts">
    import { ChevronDown } from "lucide-svelte";
    import { _ } from "svelte-i18n";
    import type { NavItem } from "$lib/types";
    import { createEventDispatcher } from "svelte";

    export let items: NavItem[] = [];
    export let isOpen = false;
    export let topBarActions: Array<{
        icon: string;
        label: string;
        href: string;
    }> = [];

    let activeMobileSubmenu: string | null = null;
    const dispatch = createEventDispatcher();

    function toggleSubmenu(label: string) {
        if (activeMobileSubmenu === label) {
            activeMobileSubmenu = null;
        } else {
            activeMobileSubmenu = label;
        }
    }

    function handleItemClick(hasChildren: boolean) {
        if (!hasChildren) {
            dispatch("close");
        }
    }
</script>

{#if isOpen}
    <div
        class="xl:hidden py-4 border-t border-[var(--color-border)] max-h-[80vh] overflow-y-auto"
    >
        <div class="flex flex-col">
            {#each items as item}
                <div class="border-b border-gray-100 last:border-0">
                    <button
                        class="w-full flex justify-between items-center px-4 py-3 text-left font-medium {activeMobileSubmenu ===
                        item.label
                            ? 'text-primary'
                            : 'text-gray-700'}"
                        on:click={() => {
                            if (item.children) {
                                toggleSubmenu(item.label);
                            } else {
                                handleItemClick(false);
                            }
                        }}
                    >
                        <a
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={item.external
                                ? "noopener noreferrer"
                                : undefined}
                            class:pointer-events-none={!!item.children}
                        >
                            {item.label.includes(".")
                                ? $_(item.label)
                                : item.label}
                        </a>
                        {#if item.children}
                            <ChevronDown
                                size={16}
                                class="transition-transform {activeMobileSubmenu ===
                                item.label
                                    ? 'rotate-180'
                                    : ''}"
                            />
                        {/if}
                    </button>

                    {#if item.children && activeMobileSubmenu === item.label}
                        <div class="bg-gray-50 px-4 py-2">
                            <!-- GRID LAYOUT: Logos grid on mobile -->
                            {#if item.layout === "grid"}
                                <div class="grid grid-cols-3 gap-3 py-2">
                                    {#each item.children as child}
                                        <a
                                            href={child.href}
                                            target={child.external
                                                ? "_blank"
                                                : undefined}
                                            rel={child.external
                                                ? "noopener noreferrer"
                                                : undefined}
                                            class="flex flex-col items-center p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                            on:click={() => dispatch("close")}
                                        >
                                            {#if child.image}
                                                <img
                                                    src={child.image}
                                                    alt={child.label}
                                                    class="w-12 h-12 object-contain"
                                                />
                                            {:else}
                                                <div
                                                    class="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs"
                                                >
                                                    {child.label.charAt(0)}
                                                </div>
                                            {/if}
                                            <span
                                                class="text-xs text-gray-500 mt-1 text-center"
                                                >{child.label}</span
                                            >
                                        </a>
                                    {/each}
                                </div>
                            {:else}
                                <!-- LIST LAYOUT: Standard accordion with nested support -->
                                <div class="space-y-1">
                                    {#each item.children as child}
                                        {#if child.children}
                                            <!-- Level 2: Nested accordion -->
                                            <div
                                                class="border-l-2 border-gray-200 ml-2"
                                            >
                                                <button
                                                    class="w-full flex justify-between items-center py-2 pl-4 text-left text-sm text-gray-600 hover:text-primary"
                                                    on:click|stopPropagation={() =>
                                                        toggleSubmenu(
                                                            `${item.label}-${child.label}`,
                                                        )}
                                                >
                                                    <span>{child.label}</span>
                                                    <ChevronDown
                                                        size={14}
                                                        class="transition-transform {activeMobileSubmenu ===
                                                        `${item.label}-${child.label}`
                                                            ? 'rotate-180'
                                                            : ''}"
                                                    />
                                                </button>
                                                {#if activeMobileSubmenu === `${item.label}-${child.label}`}
                                                    <div
                                                        class="pl-6 pb-2 space-y-1"
                                                    >
                                                        {#each child.children as subChild}
                                                            <a
                                                                href={subChild.href}
                                                                target={subChild.external
                                                                    ? "_blank"
                                                                    : undefined}
                                                                rel={subChild.external
                                                                    ? "noopener noreferrer"
                                                                    : undefined}
                                                                class="block py-1.5 text-sm text-gray-500 hover:text-primary"
                                                                on:click={() =>
                                                                    dispatch(
                                                                        "close",
                                                                    )}
                                                            >
                                                                {subChild.label}
                                                            </a>
                                                        {/each}
                                                    </div>
                                                {/if}
                                            </div>
                                        {:else}
                                            <!-- Level 1 child: Simple link -->
                                            <a
                                                href={child.href}
                                                target={child.external
                                                    ? "_blank"
                                                    : undefined}
                                                rel={child.external
                                                    ? "noopener noreferrer"
                                                    : undefined}
                                                class="block py-2 text-sm text-gray-600 hover:text-primary pl-4 border-l-2 border-transparent hover:border-primary transition-colors"
                                                on:click={() =>
                                                    dispatch("close")}
                                            >
                                                {child.label}
                                            </a>
                                        {/if}
                                    {/each}
                                </div>
                            {/if}
                        </div>
                    {/if}
                </div>
            {/each}

            <!-- Mobile Top Bar Actions -->
            {#if topBarActions.length > 0}
                <div class="mt-4 pt-4 border-t border-gray-100 px-4 space-y-3">
                    {#each topBarActions as action}
                        <a
                            href={action.href}
                            class="flex items-center gap-2 text-sm text-gray-600"
                        >
                            {action.label}
                        </a>
                    {/each}
                </div>
            {/if}
        </div>
    </div>
{/if}
