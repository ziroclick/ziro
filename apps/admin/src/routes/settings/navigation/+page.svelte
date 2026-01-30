<script lang="ts">
    import { onMount } from "svelte";
    import {
        Menu,
        Plus,
        Save,
        Trash2,
        ChevronDown,
        ChevronRight,
        GripVertical,
        ExternalLink,
        Edit2,
        X,
        Check,
        ArrowLeft,
    } from "lucide-svelte";
    import { api } from "$lib/api/client";
    import { toastStore } from "$lib/stores/toast";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";

    interface MenuItem {
        label: string;
        href: string;
        external?: boolean;
        image?: string;
        layout?: "list" | "grid";
        children?: MenuItem[];
    }

    interface Menu {
        id: string;
        name: string;
        slug: string;
        location: string;
        items: MenuItem[];
    }

    let menus: Menu[] = [];
    let selectedMenu: Menu | null = null;
    let isLoading = true;
    let isSaving = false;
    let editingItem: { path: number[]; item: MenuItem } | null = null;
    let expandedPaths = new Set<string>();

    onMount(async () => {
        await loadMenus();
    });

    async function loadMenus() {
        isLoading = true;
        try {
            const response = await api.get<{ success: boolean; data: Menu[] }>(
                "/menus",
            );
            if (response.success) {
                menus = response.data.map((m: any) => ({
                    ...m,
                    items:
                        typeof m.items === "string"
                            ? JSON.parse(m.items)
                            : m.items || [],
                }));
                if (menus.length > 0 && !selectedMenu) {
                    selectedMenu = menus[0];
                }
            }
        } catch (error) {
            console.error("Failed to load menus:", error);
            toastStore.error("Failed to load menus");
        } finally {
            isLoading = false;
        }
    }

    async function saveMenu() {
        if (!selectedMenu) return;
        isSaving = true;
        try {
            await api.put(`/menus/${selectedMenu.id}`, {
                name: selectedMenu.name,
                items: selectedMenu.items,
            });
            toastStore.success("Menu saved successfully");
        } catch (error) {
            console.error("Failed to save menu:", error);
            toastStore.error("Failed to save menu");
        } finally {
            isSaving = false;
        }
    }

    function toggleExpand(path: number[]) {
        const key = path.join("-");
        if (expandedPaths.has(key)) {
            expandedPaths.delete(key);
        } else {
            expandedPaths.add(key);
        }
        expandedPaths = expandedPaths;
    }

    function isExpanded(path: number[]): boolean {
        return expandedPaths.has(path.join("-"));
    }

    function getItemAtPath(items: MenuItem[], path: number[]): MenuItem | null {
        if (path.length === 0) return null;
        let current: MenuItem | undefined = items[path[0]];
        for (let i = 1; i < path.length; i++) {
            if (!current?.children) return null;
            current = current.children[path[i]];
        }
        return current || null;
    }

    function setItemAtPath(
        items: MenuItem[],
        path: number[],
        newItem: MenuItem,
    ): MenuItem[] {
        const newItems = [...items];
        if (path.length === 1) {
            newItems[path[0]] = newItem;
            return newItems;
        }
        const parentPath = path.slice(0, -1);
        const parent = getItemAtPath(newItems, parentPath);
        if (parent && parent.children) {
            parent.children[path[path.length - 1]] = newItem;
        }
        return newItems;
    }

    function deleteItemAtPath(items: MenuItem[], path: number[]): MenuItem[] {
        const newItems = [...items];
        if (path.length === 1) {
            newItems.splice(path[0], 1);
            return newItems;
        }
        const parentPath = path.slice(0, -1);
        const parent = getItemAtPath(newItems, parentPath);
        if (parent && parent.children) {
            parent.children.splice(path[path.length - 1], 1);
        }
        return newItems;
    }

    function addItem(parentPath: number[] = []) {
        if (!selectedMenu) return;
        const newItem: MenuItem = { label: "New Item", href: "#" };

        if (parentPath.length === 0) {
            selectedMenu.items = [...selectedMenu.items, newItem];
        } else {
            const parent = getItemAtPath(selectedMenu.items, parentPath);
            if (parent) {
                parent.children = [...(parent.children || []), newItem];
                selectedMenu.items = [...selectedMenu.items];
                expandedPaths.add(parentPath.join("-"));
                expandedPaths = expandedPaths;
            }
        }
    }

    function deleteItem(path: number[]) {
        if (!selectedMenu) return;
        selectedMenu.items = deleteItemAtPath(selectedMenu.items, path);
    }

    function startEdit(path: number[]) {
        const item = getItemAtPath(selectedMenu?.items || [], path);
        if (item) {
            editingItem = { path, item: { ...item } };
        }
    }

    function saveEdit() {
        if (!editingItem || !selectedMenu) return;
        selectedMenu.items = setItemAtPath(
            selectedMenu.items,
            editingItem.path,
            editingItem.item,
        );
        editingItem = null;
    }

    function cancelEdit() {
        editingItem = null;
    }

    function moveItem(path: number[], direction: "up" | "down") {
        if (!selectedMenu) return;
        const items = [...selectedMenu.items];

        if (path.length === 1) {
            const idx = path[0];
            const newIdx = direction === "up" ? idx - 1 : idx + 1;
            if (newIdx < 0 || newIdx >= items.length) return;
            [items[idx], items[newIdx]] = [items[newIdx], items[idx]];
            selectedMenu.items = items;
        } else {
            const parentPath = path.slice(0, -1);
            const parent = getItemAtPath(items, parentPath);
            if (parent?.children) {
                const idx = path[path.length - 1];
                const newIdx = direction === "up" ? idx - 1 : idx + 1;
                if (newIdx < 0 || newIdx >= parent.children.length) return;
                [parent.children[idx], parent.children[newIdx]] = [
                    parent.children[newIdx],
                    parent.children[idx],
                ];
                selectedMenu.items = [...items];
            }
        }
    }
</script>

<svelte:head>
    <title>Navigation | Settings | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-5xl">
    <!-- Header -->
    <div class="relative overflow-hidden rounded-2xl p-6 mb-8">
        <div
            class="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-indigo-500/10 to-violet-600/20"
        ></div>
        <div class="absolute inset-0 backdrop-blur-3xl"></div>
        <div
            class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent"
        ></div>

        <div class="relative flex items-center justify-between">
            <div class="flex items-center gap-4">
                <a
                    href="/settings"
                    class="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                    <ArrowLeft class="w-5 h-5" />
                </a>
                <div
                    class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center"
                >
                    <Menu class="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 class="text-2xl font-bold">Navigation Menus</h1>
                    <p class="text-[var(--text-secondary)]">
                        Manage your site's header and footer navigation
                    </p>
                </div>
            </div>
            <LiquidButton
                variant="primary"
                on:click={saveMenu}
                disabled={isSaving || !selectedMenu}
                loading={isSaving}
            >
                <Save class="w-4 h-4 mr-2" />
                Save Changes
            </LiquidButton>
        </div>
    </div>

    {#if isLoading}
        <div class="flex items-center justify-center py-20">
            <div
                class="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-primary)]"
            ></div>
        </div>
    {:else}
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <!-- Menu List Sidebar -->
            <GlassCard className="p-4 lg:col-span-1">
                <h2
                    class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4"
                >
                    Menus
                </h2>
                <div class="space-y-2">
                    {#each menus as menu}
                        <button
                            class="w-full text-left px-4 py-3 rounded-lg transition-all {selectedMenu?.id ===
                            menu.id
                                ? 'bg-[var(--accent-primary)]/20 border border-[var(--accent-primary)]/30'
                                : 'hover:bg-white/5 border border-transparent'}"
                            on:click={() => (selectedMenu = menu)}
                        >
                            <div class="font-medium">{menu.name}</div>
                            <div class="text-xs text-[var(--text-tertiary)]">
                                {menu.location}
                            </div>
                        </button>
                    {/each}
                </div>
            </GlassCard>

            <!-- Menu Editor -->
            <GlassCard className="p-6 lg:col-span-3">
                {#if selectedMenu}
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-lg font-semibold">
                            {selectedMenu.name}
                        </h2>
                        <LiquidButton
                            variant="secondary"
                            size="sm"
                            on:click={() => addItem()}
                        >
                            <Plus class="w-4 h-4 mr-1" />
                            Add Item
                        </LiquidButton>
                    </div>

                    {#if selectedMenu.items.length === 0}
                        <div
                            class="text-center py-12 text-[var(--text-secondary)]"
                        >
                            <Menu class="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No menu items yet</p>
                            <p class="text-sm mt-1">
                                Click "Add Item" to create your first navigation
                                item
                            </p>
                        </div>
                    {:else}
                        <div class="space-y-2">
                            {#each selectedMenu.items as item, idx}
                                {@const path = [idx]}
                                <div
                                    class="border border-[var(--border-default)] rounded-lg overflow-hidden"
                                >
                                    <!-- Item Row -->
                                    <div
                                        class="flex items-center gap-2 px-4 py-3 bg-[var(--bg-surface)]"
                                    >
                                        <GripVertical
                                            class="w-4 h-4 text-[var(--text-tertiary)] cursor-grab"
                                        />

                                        {#if item.children && item.children.length > 0}
                                            <button
                                                class="p-1 hover:bg-white/10 rounded"
                                                on:click={() =>
                                                    toggleExpand(path)}
                                            >
                                                {#if isExpanded(path)}
                                                    <ChevronDown
                                                        class="w-4 h-4"
                                                    />
                                                {:else}
                                                    <ChevronRight
                                                        class="w-4 h-4"
                                                    />
                                                {/if}
                                            </button>
                                        {:else}
                                            <div class="w-6"></div>
                                        {/if}

                                        <div class="flex-1 min-w-0">
                                            <div class="font-medium truncate">
                                                {item.label}
                                            </div>
                                            <div
                                                class="text-xs text-[var(--text-tertiary)] truncate flex items-center gap-1"
                                            >
                                                {item.href}
                                                {#if item.external}
                                                    <ExternalLink
                                                        class="w-3 h-3"
                                                    />
                                                {/if}
                                            </div>
                                        </div>

                                        <div class="flex items-center gap-1">
                                            <button
                                                class="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                on:click={() => addItem(path)}
                                                title="Add child item"
                                            >
                                                <Plus class="w-4 h-4" />
                                            </button>
                                            <button
                                                class="p-2 hover:bg-white/10 rounded-lg transition-colors"
                                                on:click={() => startEdit(path)}
                                                title="Edit item"
                                            >
                                                <Edit2 class="w-4 h-4" />
                                            </button>
                                            <button
                                                class="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                                                on:click={() =>
                                                    deleteItem(path)}
                                                title="Delete item"
                                            >
                                                <Trash2 class="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Children -->
                                    {#if item.children && item.children.length > 0 && isExpanded(path)}
                                        <div
                                            class="border-t border-[var(--border-default)] bg-[var(--bg-base)] pl-8"
                                        >
                                            {#each item.children as child, childIdx}
                                                {@const childPath = [
                                                    ...path,
                                                    childIdx,
                                                ]}
                                                <div
                                                    class="flex items-center gap-2 px-4 py-2 border-b border-[var(--border-default)] last:border-b-0"
                                                >
                                                    <GripVertical
                                                        class="w-4 h-4 text-[var(--text-tertiary)] cursor-grab"
                                                    />

                                                    {#if child.children && child.children.length > 0}
                                                        <button
                                                            class="p-1 hover:bg-white/10 rounded"
                                                            on:click={() =>
                                                                toggleExpand(
                                                                    childPath,
                                                                )}
                                                        >
                                                            {#if isExpanded(childPath)}
                                                                <ChevronDown
                                                                    class="w-4 h-4"
                                                                />
                                                            {:else}
                                                                <ChevronRight
                                                                    class="w-4 h-4"
                                                                />
                                                            {/if}
                                                        </button>
                                                    {:else}
                                                        <div class="w-6"></div>
                                                    {/if}

                                                    <div class="flex-1 min-w-0">
                                                        <div
                                                            class="text-sm truncate"
                                                        >
                                                            {child.label}
                                                        </div>
                                                        <div
                                                            class="text-xs text-[var(--text-tertiary)] truncate"
                                                        >
                                                            {child.href}
                                                        </div>
                                                    </div>

                                                    <div
                                                        class="flex items-center gap-1"
                                                    >
                                                        <button
                                                            class="p-1.5 hover:bg-white/10 rounded transition-colors"
                                                            on:click={() =>
                                                                addItem(
                                                                    childPath,
                                                                )}
                                                            title="Add child item"
                                                        >
                                                            <Plus
                                                                class="w-3 h-3"
                                                            />
                                                        </button>
                                                        <button
                                                            class="p-1.5 hover:bg-white/10 rounded transition-colors"
                                                            on:click={() =>
                                                                startEdit(
                                                                    childPath,
                                                                )}
                                                            title="Edit item"
                                                        >
                                                            <Edit2
                                                                class="w-3 h-3"
                                                            />
                                                        </button>
                                                        <button
                                                            class="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                                            on:click={() =>
                                                                deleteItem(
                                                                    childPath,
                                                                )}
                                                            title="Delete item"
                                                        >
                                                            <Trash2
                                                                class="w-3 h-3"
                                                            />
                                                        </button>
                                                    </div>
                                                </div>

                                                <!-- Level 3 children -->
                                                {#if child.children && child.children.length > 0 && isExpanded(childPath)}
                                                    <div
                                                        class="pl-8 bg-[var(--bg-elevated)]"
                                                    >
                                                        {#each child.children as grandchild, grandchildIdx}
                                                            {@const grandchildPath =
                                                                [
                                                                    ...childPath,
                                                                    grandchildIdx,
                                                                ]}
                                                            <div
                                                                class="flex items-center gap-2 px-4 py-2 border-b border-[var(--border-default)] last:border-b-0"
                                                            >
                                                                <div
                                                                    class="w-4"
                                                                ></div>
                                                                <div
                                                                    class="flex-1 min-w-0"
                                                                >
                                                                    <div
                                                                        class="text-sm truncate"
                                                                    >
                                                                        {grandchild.label}
                                                                    </div>
                                                                    <div
                                                                        class="text-xs text-[var(--text-tertiary)] truncate"
                                                                    >
                                                                        {grandchild.href}
                                                                    </div>
                                                                </div>
                                                                <div
                                                                    class="flex items-center gap-1"
                                                                >
                                                                    <button
                                                                        class="p-1.5 hover:bg-white/10 rounded transition-colors"
                                                                        on:click={() =>
                                                                            startEdit(
                                                                                grandchildPath,
                                                                            )}
                                                                    >
                                                                        <Edit2
                                                                            class="w-3 h-3"
                                                                        />
                                                                    </button>
                                                                    <button
                                                                        class="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                                                        on:click={() =>
                                                                            deleteItem(
                                                                                grandchildPath,
                                                                            )}
                                                                    >
                                                                        <Trash2
                                                                            class="w-3 h-3"
                                                                        />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        {/each}
                                                    </div>
                                                {/if}
                                            {/each}
                                        </div>
                                    {/if}
                                </div>
                            {/each}
                        </div>
                    {/if}
                {:else}
                    <div class="text-center py-12 text-[var(--text-secondary)]">
                        <Menu class="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Select a menu to edit</p>
                    </div>
                {/if}
            </GlassCard>
        </div>
    {/if}
</div>

<!-- Edit Modal -->
{#if editingItem}
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
            class="absolute inset-0 bg-black/50 backdrop-blur-sm"
            on:click={cancelEdit}
            on:keydown={(e) => e.key === "Escape" && cancelEdit()}
            role="button"
            tabindex="0"
        ></div>
        <div
            class="relative bg-[var(--bg-surface)] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-[var(--border-default)]"
        >
            <h3 class="text-lg font-semibold mb-4">Edit Menu Item</h3>

            <div class="space-y-4">
                <GlossInput
                    id="edit-label"
                    label="Label"
                    placeholder="Menu item label"
                    bind:value={editingItem.item.label}
                />

                <GlossInput
                    id="edit-href"
                    label="URL"
                    placeholder="/page-url or https://..."
                    bind:value={editingItem.item.href}
                />

                <label class="flex items-center gap-3 cursor-pointer">
                    <input
                        type="checkbox"
                        bind:checked={editingItem.item.external}
                        class="w-4 h-4 rounded accent-violet-500"
                    />
                    <span class="text-sm">Open in new tab (external link)</span>
                </label>

                <GlossInput
                    id="edit-image"
                    label="Image URL (optional)"
                    placeholder="https://... or /images/..."
                    bind:value={editingItem.item.image}
                />
            </div>

            <div class="flex justify-end gap-3 mt-6">
                <LiquidButton variant="ghost" on:click={cancelEdit}>
                    <X class="w-4 h-4 mr-1" />
                    Cancel
                </LiquidButton>
                <LiquidButton variant="primary" on:click={saveEdit}>
                    <Check class="w-4 h-4 mr-1" />
                    Save
                </LiquidButton>
            </div>
        </div>
    </div>
{/if}
