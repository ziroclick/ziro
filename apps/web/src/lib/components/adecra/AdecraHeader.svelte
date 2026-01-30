<script lang="ts">
    import { page } from "$app/stores";
    import {
        Menu,
        X,
        ChevronDown,
        ChevronRight,
        Phone,
        Mail,
        MapPin,
        Podcast,
        Gift,
        User,
        Facebook,
        Twitter,
        Linkedin,
        Youtube,
        Instagram,
    } from "lucide-svelte";
    import type { SiteConfig } from "$lib/types";

    export let config: SiteConfig;

    let mobileMenuOpen = false;
    let activeMobileSubmenu: string | null = null;

    function toggleMobileMenu() {
        mobileMenuOpen = !mobileMenuOpen;
    }

    function toggleMobileSubmenu(label: string) {
        if (activeMobileSubmenu === label) {
            activeMobileSubmenu = null;
        } else {
            activeMobileSubmenu = label;
        }
    }
</script>

<header class="bg-white shadow-sm sticky top-0 z-50 font-sans">
    <!-- Top bar -->
    <div
        style="background-color: var(--primary-cyan);"
        class="text-white text-sm py-2"
    >
        <div class="container mx-auto px-4">
            <div
                class="flex flex-col md:grid md:grid-cols-1 lg:grid-cols-2 lg:text-center text-center gap-2"
            >
                <!-- Contact info -->
                <div
                    class="hidden md:flex flex-wrap justify-center lg:justify-start items-center gap-x-4 gap-y-1 text-xs"
                >
                    {#if config.header?.topBar?.contacts}
                        {#each config.header.topBar.contacts as contact}
                            <span
                                class="flex items-center whitespace-nowrap gap-1"
                            >
                                {#if contact.icon === "phone"}
                                    <Phone size={12} />
                                {:else if contact.icon === "mail"}
                                    <Mail size={12} />
                                {:else if contact.icon === "map-pin"}
                                    <MapPin size={12} />
                                {/if}
                                {#if contact.href}
                                    <a
                                        href={contact.href}
                                        class="hover:underline"
                                        >{contact.text}</a
                                    >
                                {:else}
                                    {contact.text}
                                {/if}
                            </span>
                        {/each}
                    {/if}
                </div>
                <!-- Top buttons -->
                <div
                    class="flex flex-wrap justify-center lg:justify-end gap-2 text-xs"
                >
                    {#if config.header?.topBar?.actions}
                        {#each config.header.topBar.actions as action}
                            <a
                                href={action.href}
                                class="{action.variant === 'primary'
                                    ? 'bg-white text-black hover:bg-gray-100'
                                    : 'border border-white text-white hover:bg-white hover:text-[#459DDC]'} px-3 py-1 rounded-full transition-colors whitespace-nowrap flex items-center gap-1"
                            >
                                {#if action.icon === "podcast"}
                                    <Podcast size={12} />
                                {:else if action.icon === "gift"}
                                    <Gift size={12} />
                                {:else if action.icon === "user"}
                                    <User size={12} />
                                {/if}
                                {action.label}
                            </a>
                        {/each}
                    {/if}
                </div>
            </div>
        </div>
    </div>

    <!-- Main navigation -->
    <nav class="relative bg-white border-b">
        <div class="container mx-auto px-4">
            <div class="flex justify-between items-center py-4">
                <!-- Logo -->
                <a href="/" class="flex items-center flex-shrink-0">
                    <img
                        src={config.logo || "/images/logo.png"}
                        alt="Adecra + Cedim"
                        class="h-12"
                    />
                </a>

                <!-- Mobile Menu Button -->
                <button
                    on:click={toggleMobileMenu}
                    class="lg:hidden text-gray-700 hover:text-[#459DDC] focus:outline-none"
                >
                    {#if mobileMenuOpen}
                        <X size={32} />
                    {:else}
                        <Menu size={32} />
                    {/if}
                </button>

                <!-- Desktop Navigation -->
                <div class="hidden lg:flex items-center space-x-1">
                    {#each config.nav as item, i}
                        <div class="group relative">
                            <a
                                href={item.href}
                                class="font-medium flex items-center justify-center text-center text-xs px-2 py-2 leading-tight transition-colors h-full"
                                style="color: var(--primary-cyan);"
                            >
                                <span>{@html item.label}</span>
                                {#if item.children}
                                    <ChevronDown size={12} class="ml-1" />
                                {/if}
                            </a>

                            {#if item.children}
                                <div
                                    class="absolute top-full mt-0 w-64 bg-white shadow-lg rounded-b-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 border-t-2 border-[#459DDC] {i >=
                                    config.nav.length / 2
                                        ? 'right-0'
                                        : 'left-0'}"
                                >
                                    <div class="py-2 flex flex-col">
                                        {#each item.children as child}
                                            <a
                                                href={child.href}
                                                class="px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#459DDC] transition-colors border-b border-gray-50 last:border-0 relative group/child"
                                            >
                                                {child.label}
                                                {#if child.children}
                                                    <ChevronRight
                                                        size={14}
                                                        class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                                                    />
                                                {/if}
                                            </a>
                                        {/each}
                                    </div>
                                </div>
                            {/if}
                        </div>
                    {/each}

                    <!-- Editorial is now dynamically loaded from config.nav -->
                </div>
            </div>
        </div>
    </nav>

    <!-- Mobile Navigation (Accordion) -->
    {#if mobileMenuOpen}
        <div
            class="lg:hidden absolute top-full left-0 w-full bg-white shadow-lg max-h-[80vh] overflow-y-auto border-t"
        >
            <div class="container mx-auto px-4 py-4 flex flex-col">
                {#each config.nav as item}
                    <div class="border-b border-gray-100 last:border-0">
                        <button
                            on:click={() => toggleMobileSubmenu(item.label)}
                            class="w-full flex justify-between items-center py-3 text-left font-medium text-[#459DDC]"
                        >
                            <span>{item.label}</span>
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
                            <div
                                class="bg-gray-50 px-4 py-2 mb-2 rounded-lg space-y-2"
                            >
                                {#each item.children as child}
                                    <a
                                        href={child.href}
                                        class="block py-2 text-sm text-gray-600 hover:text-[#459DDC]"
                                    >
                                        {child.label}
                                    </a>
                                {/each}
                            </div>
                        {/if}
                    </div>
                {/each}
            </div>
        </div>
    {/if}
</header>
