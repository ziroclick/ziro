<script lang="ts">
    import { ChevronDown, ChevronRight } from "lucide-svelte";
    import { _ } from "svelte-i18n";
    import type { NavItem } from "$lib/types";

    export let items: NavItem[] = [];
    export let style: "modern" | "classic" = "modern";
</script>

<div class="hidden xl:flex items-center gap-1 mx-4">
    {#each items as item}
        <div class="relative group">
            <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                class="nav-link flex items-center gap-1 px-3 py-5 text-sm font-medium uppercase tracking-wide transition-colors
          {style === 'classic'
                    ? 'text-[var(--primary-cyan)] hover:text-cyan-700'
                    : 'text-gray-700 hover:text-primary'}"
            >
                {item.label.includes(".") ? $_(item.label) : item.label}
                {#if item.children}
                    <ChevronDown
                        size={14}
                        class="opacity-50 group-hover:opacity-100 transition-opacity"
                    />
                {/if}
            </a>

            <!-- Level 1 Dropdown -->
            {#if item.children}
                <!-- MEGA-MENU: Grid Layout for logos/images -->
                {#if item.layout === "grid"}
                    <div
                        class="absolute top-full left-1/2 -translate-x-1/2 w-[500px] bg-white shadow-xl rounded-b-lg border-t-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50 p-4"
                        style="border-color: var(--primary-cyan, var(--color-primary));"
                    >
                        <div class="grid grid-cols-4 gap-3">
                            {#each item.children as child}
                                <a
                                    href={child.href}
                                    target={child.external
                                        ? "_blank"
                                        : undefined}
                                    rel={child.external
                                        ? "noopener noreferrer"
                                        : undefined}
                                    class="flex flex-col items-center p-2 rounded-lg hover:bg-gray-50 transition-colors group/logo"
                                >
                                    {#if child.image}
                                        <img
                                            src={child.image}
                                            alt={child.label}
                                            class="w-16 h-16 object-contain grayscale group-hover/logo:grayscale-0 transition-all"
                                        />
                                    {:else}
                                        <div
                                            class="w-16 h-16 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs"
                                        >
                                            {child.label.charAt(0)}
                                        </div>
                                    {/if}
                                    <span
                                        class="text-xs text-gray-500 mt-1 text-center group-hover/logo:text-[var(--primary-cyan)]"
                                        >{child.label}</span
                                    >
                                </a>
                            {/each}
                        </div>
                    </div>
                {:else}
                    <!-- Standard List Dropdown -->
                    <div
                        class="absolute top-full left-0 w-64 bg-white shadow-xl rounded-b-lg border-t-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 z-50"
                        style="border-color: var(--primary-cyan, var(--color-primary));"
                    >
                        <div class="py-2 flex flex-col">
                            {#each item.children as child}
                                <a
                                    href={child.href}
                                    target={child.external
                                        ? "_blank"
                                        : undefined}
                                    rel={child.external
                                        ? "noopener noreferrer"
                                        : undefined}
                                    class="relative group/sub flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[var(--primary-cyan)] border-b border-gray-50 last:border-0 transition-colors"
                                >
                                    <span>{child.label}</span>
                                    {#if child.children}
                                        <ChevronRight
                                            size={14}
                                            class="text-gray-400"
                                        />
                                        <!-- Level 2 Dropdown -->
                                        <div
                                            class="absolute left-full top-0 w-56 bg-white shadow-xl rounded-lg border border-gray-100 ml-1 opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all duration-200 z-50"
                                        >
                                            <div class="py-2">
                                                {#each child.children as subChild}
                                                    <a
                                                        href={subChild.href}
                                                        target={subChild.external
                                                            ? "_blank"
                                                            : undefined}
                                                        rel={subChild.external
                                                            ? "noopener noreferrer"
                                                            : undefined}
                                                        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[var(--primary-cyan)]"
                                                    >
                                                        {subChild.label}
                                                    </a>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </a>
                            {/each}
                        </div>
                    </div>
                {/if}
            {/if}
        </div>
    {/each}
</div>
