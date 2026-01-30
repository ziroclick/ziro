<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import {
    X,
    Save,
    Loader2,
    AlertTriangle,
    Trash2,
    Twitter,
    Instagram,
    Facebook,
    Linkedin,
    Youtube,
    Globe,
    MessageCircle,
    Video,
    Image as ImageIcon,
    Edit3,
    ExternalLink,
    Copy,
    Check,
    CheckCircle,
    Circle,
    ArrowRight,
  } from "lucide-svelte";
  import { PLATFORM_SPECS } from "$lib/stores";
  import type { Platform } from "$lib/stores";

  // Helper to safely access PLATFORM_SPECS with string key
  function getPlatformSpec(key: string) {
    return (PLATFORM_SPECS as Record<string, { name: string; color: string }>)[
      key
    ];
  }

  export let show = false;
  export let post: {
    id: string;
    original_content: string;
    link?: string | null;
    platforms: Array<{
      id: string;
      platform: string;
      adapted_content?: string | null;
      platform_post_url?: string | null;
      status: string;
    }>;
  } | null = null;

  const dispatch = createEventDispatcher<{
    close: void;
    saved: { id: string };
    deleted: { id: string; platforms: Record<string, boolean> };
  }>();

  // Platform icons
  const platformIcons: Record<string, typeof Twitter> = {
    twitter: Twitter,
    linkedin: Linkedin,
    instagram: Instagram,
    facebook: Facebook,
    tiktok: Video,
    youtube: Youtube,
    bluesky: Globe,
    threads: MessageCircle,
    pinterest: ImageIcon,
  };

  // Platform-specific URLs for managing posts
  const PLATFORM_MANAGE_URLS: Record<string, string> = {
    twitter: "https://twitter.com/compose/tweet",
    linkedin: "https://www.linkedin.com/feed/",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    tiktok: "https://www.tiktok.com/upload",
    youtube: "https://studio.youtube.com/",
    bluesky: "https://bsky.app/",
    threads: "https://www.threads.net/",
    pinterest: "https://www.pinterest.com/",
  };

  // Platforms that support native edit/delete
  const EDITABLE_PLATFORMS = ["facebook"];
  const DELETABLE_PLATFORMS = ["twitter", "linkedin", "facebook", "bluesky"];

  // State
  let editedContent = "";
  let isSaving = false;
  let isDeleting = false;
  let activeTab: "edit" | "delete" = "edit";
  let selectedPlatformsToDelete: Set<string> = new Set();
  let deleteConfirmText = "";

  // Manual action tracking (checklist)
  let manualStepsCompleted: Record<string, boolean> = {};

  // Initialize content when post changes
  $: if (post) {
    editedContent = post.original_content;
    manualStepsCompleted = {};
  }

  // Platforms needing manual action
  $: manualEditPlatforms =
    post?.platforms.filter((p) => !EDITABLE_PLATFORMS.includes(p.platform)) ||
    [];
  $: manualDeletePlatforms = Array.from(selectedPlatformsToDelete).filter(
    (p) => !DELETABLE_PLATFORMS.includes(p),
  );
  $: autoDeletePlatforms = Array.from(selectedPlatformsToDelete).filter((p) =>
    DELETABLE_PLATFORMS.includes(p),
  );

  // Check if all manual steps are done
  $: allManualEditStepsDone = manualEditPlatforms.every(
    (p) => manualStepsCompleted[`edit_${p.platform}`],
  );
  $: allManualDeleteStepsDone = manualDeletePlatforms.every(
    (p) => manualStepsCompleted[`delete_${p}`],
  );

  function close() {
    show = false;
    dispatch("close");
  }

  function isNativelyEditable(platform: string): boolean {
    return EDITABLE_PLATFORMS.includes(platform);
  }

  function isNativelyDeletable(platform: string): boolean {
    return DELETABLE_PLATFORMS.includes(platform);
  }

  async function copyToClipboard(text: string) {
    await navigator.clipboard.writeText(text);
  }

  function openPlatform(platform: string, url?: string | null) {
    window.open(url || PLATFORM_MANAGE_URLS[platform], "_blank");
  }

  function toggleManualStep(key: string) {
    manualStepsCompleted[key] = !manualStepsCompleted[key];
    manualStepsCompleted = manualStepsCompleted;
  }

  async function saveEdit() {
    if (!post || !editedContent.trim()) return;

    isSaving = true;

    try {
      // Update local record
      await fetch(`/api/social/history/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editedContent }),
      });

      // For Facebook (native edit)
      for (const platform of post.platforms) {
        if (
          isNativelyEditable(platform.platform) &&
          platform.platform_post_url
        ) {
          await fetch(`/api/social/edit/${platform.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: editedContent }),
          });
        }
      }

      dispatch("saved", { id: post.id });
      close();
    } catch (error) {
      console.error("Failed to save edit:", error);
    } finally {
      isSaving = false;
    }
  }

  async function deleteEverywhere() {
    if (!post || deleteConfirmText !== "DELETE") return;

    isDeleting = true;

    try {
      const response = await fetch(
        `/api/social/history/${post.id}/delete-everywhere`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platforms: Array.from(selectedPlatformsToDelete),
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        dispatch("deleted", { id: post.id, platforms: data.data.platforms });
        close();
      }
    } catch (error) {
      console.error("Failed to delete:", error);
    } finally {
      isDeleting = false;
    }
  }

  function togglePlatformDelete(platform: string) {
    if (selectedPlatformsToDelete.has(platform)) {
      selectedPlatformsToDelete.delete(platform);
    } else {
      selectedPlatformsToDelete.add(platform);
    }
    selectedPlatformsToDelete = selectedPlatformsToDelete;
  }

  function selectAllForDelete() {
    if (post) {
      post.platforms.forEach((p) => selectedPlatformsToDelete.add(p.platform));
      selectedPlatformsToDelete = selectedPlatformsToDelete;
    }
  }
</script>

{#if show && post}
  <div
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    role="button"
    tabindex="0"
    on:click|self={close}
    on:keydown={(e) => e.key === "Escape" && close()}
  >
    <div
      class="card max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
    >
      <!-- Header -->
      <div
        class="px-6 py-4 border-b border-[var(--border-default)] flex items-center justify-between"
      >
        <h2 class="text-lg font-semibold text-[var(--text-primary)]">
          Manage Post
        </h2>
        <button
          class="p-2 rounded-lg hover:bg-[var(--bg-surface)] text-[var(--text-tertiary)]"
          on:click={close}
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Tabs -->
      <div class="flex border-b border-[var(--border-default)]">
        <button
          class="flex-1 px-4 py-3 text-sm font-medium transition-colors {activeTab ===
          'edit'
            ? 'text-violet-500 border-b-2 border-violet-500'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'}"
          on:click={() => (activeTab = "edit")}
        >
          <Edit3 class="w-4 h-4 inline mr-2" />
          Edit Post
        </button>
        <button
          class="flex-1 px-4 py-3 text-sm font-medium transition-colors {activeTab ===
          'delete'
            ? 'text-red-500 border-b-2 border-red-500'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'}"
          on:click={() => (activeTab = "delete")}
        >
          <Trash2 class="w-4 h-4 inline mr-2" />
          Delete Everywhere
        </button>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6">
        {#if activeTab === "edit"}
          <!-- Edit Tab -->
          <div class="space-y-5">
            <!-- Content Editor -->
            <div>
              <label
                for="edit-content"
                class="text-sm font-medium text-[var(--text-secondary)] mb-2 block"
                >New Content</label
              >
              <textarea
                id="edit-content"
                bind:value={editedContent}
                class="input w-full min-h-[120px] resize-none"
                placeholder="Edit your post content..."
              ></textarea>
              <div class="flex justify-end mt-2">
                <button
                  class="text-xs text-violet-500 hover:underline flex items-center gap-1"
                  on:click={() => copyToClipboard(editedContent)}
                >
                  <Copy class="w-3 h-3" />
                  Copy to clipboard
                </button>
              </div>
            </div>

            <!-- Platform Status & Manual Steps -->
            <div>
              <span
                class="text-sm font-medium text-[var(--text-secondary)] mb-3 block"
                >Update on each platform</span
              >

              <!-- Auto-editable platforms -->
              {#each post.platforms.filter( (p) => isNativelyEditable(p.platform), ) as platform}
                {@const spec = getPlatformSpec(platform.platform)}
                <div
                  class="flex items-center justify-between p-3 bg-green-500/5 border border-green-500/20 rounded-lg mb-2"
                >
                  <div class="flex items-center gap-3">
                    <svelte:component
                      this={platformIcons[platform.platform] || Globe}
                      class="w-5 h-5"
                      style="color: {spec?.color || '#666'}"
                    />
                    <span class="text-sm font-medium text-[var(--text-primary)]"
                      >{spec?.name || platform.platform}</span
                    >
                  </div>
                  <span
                    class="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-600 flex items-center gap-1"
                  >
                    <CheckCircle class="w-3 h-3" />
                    Auto-edit
                  </span>
                </div>
              {/each}

              <!-- Manual edit platforms with checklist -->
              {#if manualEditPlatforms.length > 0}
                <div
                  class="mt-4 p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg"
                >
                  <div class="flex items-start gap-3 mb-3">
                    <AlertTriangle class="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <p class="text-sm font-medium text-amber-600">
                        Manual update required
                      </p>
                      <p class="text-xs text-[var(--text-secondary)]">
                        These platforms don't support auto-edit. Follow the
                        steps below:
                      </p>
                    </div>
                  </div>

                  <div class="space-y-2">
                    {#each manualEditPlatforms as platform}
                      {@const spec = getPlatformSpec(platform.platform)}
                      {@const stepKey = `edit_${platform.platform}`}
                      {@const isDone = manualStepsCompleted[stepKey]}

                      <div
                        class="bg-[var(--bg-card)] rounded-lg p-3 border border-[var(--border-default)]"
                      >
                        <div class="flex items-center justify-between mb-2">
                          <div class="flex items-center gap-2">
                            <svelte:component
                              this={platformIcons[platform.platform] || Globe}
                              class="w-4 h-4"
                              style="color: {spec?.color || '#666'}"
                            />
                            <span class="text-sm font-medium">{spec?.name}</span
                            >
                          </div>
                          <button
                            class="flex items-center gap-1 text-xs {isDone
                              ? 'text-green-500'
                              : 'text-[var(--text-tertiary)]'}"
                            on:click={() => toggleManualStep(stepKey)}
                          >
                            {#if isDone}
                              <CheckCircle class="w-4 h-4" />
                              Done
                            {:else}
                              <Circle class="w-4 h-4" />
                              Mark done
                            {/if}
                          </button>
                        </div>

                        <ol
                          class="text-xs text-[var(--text-secondary)] space-y-1 ml-6 list-decimal"
                        >
                          <li>Delete the original post</li>
                          <li>Create a new post with the updated content</li>
                        </ol>

                        <div class="flex gap-2 mt-3">
                          <button
                            class="flex-1 btn-small"
                            on:click={() => copyToClipboard(editedContent)}
                          >
                            <Copy class="w-3 h-3" />
                            Copy content
                          </button>
                          <button
                            class="flex-1 btn-small"
                            on:click={() =>
                              openPlatform(
                                platform.platform,
                                platform.platform_post_url,
                              )}
                          >
                            <ExternalLink class="w-3 h-3" />
                            Open {spec?.name}
                          </button>
                        </div>
                      </div>
                    {/each}
                  </div>
                </div>
              {/if}
            </div>
          </div>
        {:else}
          <!-- Delete Tab -->
          <div class="space-y-4">
            <!-- Platform Selection -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-sm font-medium text-[var(--text-secondary)]"
                  >Select platforms to delete from</span
                >
                <button
                  class="text-xs text-violet-500 hover:underline"
                  on:click={selectAllForDelete}
                >
                  Select all
                </button>
              </div>
              <div class="space-y-2">
                {#each post.platforms as platform}
                  {@const spec = getPlatformSpec(platform.platform)}
                  {@const isSelected = selectedPlatformsToDelete.has(
                    platform.platform,
                  )}
                  {@const isAuto = isNativelyDeletable(platform.platform)}
                  <button
                    class="w-full flex items-center justify-between p-3 rounded-lg border transition-colors {isSelected
                      ? 'border-red-500 bg-red-500/5'
                      : 'border-[var(--border-default)] hover:border-[var(--border-hover)]'}"
                    on:click={() => togglePlatformDelete(platform.platform)}
                  >
                    <div class="flex items-center gap-3">
                      <svelte:component
                        this={platformIcons[platform.platform] || Globe}
                        class="w-5 h-5"
                        style="color: {spec?.color || '#666'}"
                      />
                      <span
                        class="text-sm font-medium text-[var(--text-primary)]"
                        >{spec?.name || platform.platform}</span
                      >
                      {#if isAuto}
                        <span
                          class="text-xs px-1.5 py-0.5 rounded bg-green-500/10 text-green-600"
                          >Auto</span
                        >
                      {:else}
                        <span
                          class="text-xs px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600"
                          >Manual</span
                        >
                      {/if}
                    </div>
                    <div
                      class="w-5 h-5 rounded-full border-2 flex items-center justify-center {isSelected
                        ? 'border-red-500 bg-red-500'
                        : 'border-[var(--border-default)]'}"
                    >
                      {#if isSelected}
                        <span class="text-white text-xs">✓</span>
                      {/if}
                    </div>
                  </button>
                {/each}
              </div>
            </div>

            <!-- Auto Delete Section -->
            {#if autoDeletePlatforms.length > 0 && selectedPlatformsToDelete.size > 0}
              <div
                class="p-3 bg-green-500/5 border border-green-500/20 rounded-lg"
              >
                <p class="text-sm text-green-600 flex items-center gap-2">
                  <CheckCircle class="w-4 h-4" />
                  <strong>{autoDeletePlatforms.length}</strong> platform(s) will be
                  deleted automatically
                </p>
              </div>
            {/if}

            <!-- Manual Delete Steps -->
            {#if manualDeletePlatforms.length > 0}
              <div
                class="p-4 bg-amber-500/5 border border-amber-500/20 rounded-lg"
              >
                <div class="flex items-start gap-3 mb-3">
                  <AlertTriangle class="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <p class="text-sm font-medium text-amber-600">
                      Manual deletion required
                    </p>
                    <p class="text-xs text-[var(--text-secondary)]">
                      These platforms require you to delete manually:
                    </p>
                  </div>
                </div>

                <div class="space-y-2">
                  {#each manualDeletePlatforms as platformId}
                    {@const platform = post.platforms.find(
                      (p) => p.platform === platformId,
                    )}
                    {@const spec = getPlatformSpec(platformId)}
                    {@const stepKey = `delete_${platformId}`}
                    {@const isDone = manualStepsCompleted[stepKey]}

                    <div
                      class="bg-[var(--bg-card)] rounded-lg p-3 border border-[var(--border-default)]"
                    >
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          <svelte:component
                            this={platformIcons[platformId] || Globe}
                            class="w-4 h-4"
                            style="color: {spec?.color || '#666'}"
                          />
                          <span class="text-sm font-medium">{spec?.name}</span>
                        </div>
                        <div class="flex items-center gap-2">
                          <button
                            class="btn-small"
                            on:click={() =>
                              openPlatform(
                                platformId,
                                platform?.platform_post_url,
                              )}
                          >
                            <ExternalLink class="w-3 h-3" />
                            Open & Delete
                          </button>
                          <button
                            class="flex items-center gap-1 text-xs px-2 py-1 rounded {isDone
                              ? 'bg-green-500/10 text-green-500'
                              : 'bg-[var(--bg-surface)] text-[var(--text-tertiary)]'}"
                            on:click={() => toggleManualStep(stepKey)}
                          >
                            {#if isDone}
                              <Check class="w-3 h-3" />
                            {:else}
                              <Circle class="w-3 h-3" />
                            {/if}
                            Done
                          </button>
                        </div>
                      </div>
                    </div>
                  {/each}
                </div>
              </div>
            {/if}

            <!-- Confirmation -->
            {#if selectedPlatformsToDelete.size > 0}
              <div class="pt-4 border-t border-[var(--border-default)]">
                <!-- Warning -->
                <div
                  class="p-3 rounded-lg bg-red-500/5 border border-red-500/20 flex items-start gap-3 mb-4"
                >
                  <AlertTriangle class="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div class="text-sm">
                    <p class="font-medium text-red-600">
                      ⚠️ This action cannot be undone
                    </p>
                    <p class="text-[var(--text-secondary)]">
                      Posts will be permanently removed from selected platforms.
                    </p>
                  </div>
                </div>

                <label
                  for="delete-confirm"
                  class="text-sm text-[var(--text-secondary)] mb-2 block"
                >
                  Type <strong>DELETE</strong> to confirm
                </label>
                <input
                  id="delete-confirm"
                  type="text"
                  bind:value={deleteConfirmText}
                  class="input w-full"
                  placeholder="Type DELETE to confirm"
                />
              </div>
            {/if}
          </div>
        {/if}
      </div>

      <!-- Footer Actions -->
      <div
        class="px-6 py-4 border-t border-[var(--border-default)] flex items-center justify-between"
      >
        <div class="text-xs text-[var(--text-tertiary)]">
          {#if activeTab === "edit" && manualEditPlatforms.length > 0}
            {#if allManualEditStepsDone}
              <span class="text-green-500 flex items-center gap-1">
                <CheckCircle class="w-3 h-3" />
                All manual steps completed
              </span>
            {:else}
              {Object.values(manualStepsCompleted).filter((v) => v).length} / {manualEditPlatforms.length}
              manual steps done
            {/if}
          {:else if activeTab === "delete" && manualDeletePlatforms.length > 0}
            {#if allManualDeleteStepsDone}
              <span class="text-green-500 flex items-center gap-1">
                <CheckCircle class="w-3 h-3" />
                All manual deletions confirmed
              </span>
            {:else}
              {manualDeletePlatforms.filter(
                (p) => manualStepsCompleted[`delete_${p}`],
              ).length} / {manualDeletePlatforms.length} deleted manually
            {/if}
          {/if}
        </div>

        <div class="flex items-center gap-3">
          <button class="btn-ghost" on:click={close}>Cancel</button>

          {#if activeTab === "edit"}
            <button
              class="btn-primary"
              disabled={isSaving || !editedContent.trim()}
              on:click={saveEdit}
            >
              {#if isSaving}
                <Loader2 class="w-4 h-4 animate-spin" />
              {:else}
                <Save class="w-4 h-4" />
              {/if}
              Save Changes
            </button>
          {:else}
            <button
              class="btn-danger"
              disabled={isDeleting ||
                selectedPlatformsToDelete.size === 0 ||
                deleteConfirmText !== "DELETE"}
              on:click={deleteEverywhere}
            >
              {#if isDeleting}
                <Loader2 class="w-4 h-4 animate-spin" />
              {:else}
                <Trash2 class="w-4 h-4" />
              {/if}
              Delete ({selectedPlatformsToDelete.size})
            </button>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-default);
    border-radius: 1rem;
  }

  .input {
    width: 100%;
    padding: 0.75rem 1rem;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    border-radius: 0.5rem;
    color: var(--text-primary);
    font-size: 0.875rem;
  }
  .input:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px var(--accent-primary-light);
  }

  .btn-ghost {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
    background: var(--bg-surface);
  }
  .btn-ghost:hover {
    background: var(--bg-hover);
  }

  .btn-small {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0.375rem 0.75rem;
    border-radius: 0.375rem;
    font-size: 0.75rem;
    color: var(--text-secondary);
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
  }
  .btn-small:hover {
    background: var(--bg-hover);
  }

  .btn-primary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    background: var(--accent-primary);
    color: white;
  }
  .btn-primary:hover:not(:disabled) {
    opacity: 0.9;
  }
  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-danger {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    background: #ef4444;
    color: white;
  }
  .btn-danger:hover:not(:disabled) {
    background: #dc2626;
  }
  .btn-danger:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
