<script lang="ts" context="module">
  // This ensures the component is properly recognized as a module
</script>

<script lang="ts">
  import { createEventDispatcher } from "svelte";
  import { Sparkles, Loader2, Plus, X } from "lucide-svelte";
  import { renderBlock } from "$lib/blocks";

  export let isOpen = false;

  const dispatch = createEventDispatcher();

  let prompt = "";
  let isGenerating = false;
  let error = "";
  let generatedWidget: any = null;

  async function generateWidget() {
    if (!prompt.trim()) return;

    isGenerating = true;
    error = "";
    generatedWidget = null;

    try {
      const response = await fetch("/api/ai/generate-widget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (data.success) {
        generatedWidget = data.data;
      } else {
        error = data.error || "Failed to generate widget";
      }
    } catch (e) {
      error = "Network error occurred";
      console.error(e);
    } finally {
      isGenerating = false;
    }
  }

  function confirmWidget() {
    if (generatedWidget) {
      dispatch("add", generatedWidget);
      close();
    }
  }

  function close() {
    isOpen = false;
    prompt = "";
    generatedWidget = null;
    error = "";
    dispatch("close");
  }
</script>

{#if isOpen}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
  >
    <div
      class="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
    >
      <!-- Header -->
      <div
        class="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"
      >
        <div class="flex items-center gap-2 text-purple-600">
          <Sparkles size={20} />
          <h2 class="font-bold text-lg">AI Widget Builder</h2>
        </div>
        <button
          on:click={close}
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto p-6 bg-gray-50">
        <!-- Input Section -->
        <div
          class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6 transition-all duration-300 {generatedWidget
            ? ''
            : 'flex flex-col h-full justify-center items-center min-h-[300px]'}"
        >
          {#if !generatedWidget}
            <div class="w-full max-w-2xl text-center space-y-6">
              <h3 class="text-2xl font-bold text-gray-900">
                What do you want to build?
              </h3>
              <p class="text-gray-500">
                Describe the section you need, and I'll design it for you.
              </p>

              <div class="relative">
                <textarea
                  bind:value={prompt}
                  placeholder="e.g., 'A hero section for a bakery with a warm, inviting image and a button to view the menu'"
                  class="w-full p-4 pr-14 rounded-xl border-2 border-purple-100 focus:border-purple-500 focus:ring-4 focus:ring-purple-50 resize-none h-32 text-lg shadow-inner outline-none transition-all"
                  on:keydown={(e) =>
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    (e.preventDefault(), generateWidget())}
                  disabled={isGenerating}
                ></textarea>

                <button
                  on:click={generateWidget}
                  disabled={!prompt.trim() || isGenerating}
                  class="absolute bottom-3 right-3 bg-purple-600 text-white p-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md group"
                >
                  {#if isGenerating}
                    <Loader2 size={20} class="animate-spin" />
                  {:else}
                    <Sparkles
                      size={20}
                      class="group-hover:scale-110 transition-transform"
                    />
                  {/if}
                </button>
              </div>

              <div
                class="flex gap-2 justify-center flex-wrap text-sm text-gray-400"
              >
                <span class="bg-gray-100 px-3 py-1 rounded-full"
                  >Pricing table</span
                >
                <span class="bg-gray-100 px-3 py-1 rounded-full"
                  >Contact form with map</span
                >
                <span class="bg-gray-100 px-3 py-1 rounded-full"
                  >Feature grid (3 cols)</span
                >
              </div>

              {#if error}
                <div class="text-red-500 bg-red-50 p-3 rounded-lg text-sm">
                  {error}
                </div>
              {/if}
            </div>
          {/if}

          <!-- Preview Section (Visible after generation) -->
          {#if generatedWidget}
            <div
              class="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500"
            >
              <div class="flex justify-between items-center">
                <h4 class="font-bold text-gray-700 flex items-center gap-2">
                  <span
                    class="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded uppercase font-bold tracking-wider"
                    >{generatedWidget.type.replace("ziro:", "")}</span
                  >
                  PREVIEW
                </h4>
                <button
                  on:click={() => (generatedWidget = null)}
                  class="text-sm text-gray-500 hover:text-purple-600 underline"
                >
                  Try again
                </button>
              </div>

              <div
                class="border-2 border-purple-100 rounded-xl overflow-hidden shadow-lg bg-white relative group"
              >
                <!-- Actual Component Preview -->
                <div class="pointer-events-none select-none">
                  <!-- Pointer events none to prevent interaction during preview -->
                  <svelte:component
                    this={renderBlock(generatedWidget.type)}
                    {...generatedWidget.props}
                  />
                </div>

                <div
                  class="absolute inset-0 bg-purple-900/0 group-hover:bg-purple-900/5 transition-colors pointer-events-none"
                ></div>
              </div>

              <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  on:click={() => (generatedWidget = null)}
                  class="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                >
                  Discard
                </button>
                <button
                  on:click={confirmWidget}
                  class="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold shadow-lg hover:bg-purple-700 hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <Plus size={18} />
                  Add to Page
                </button>
              </div>
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}
