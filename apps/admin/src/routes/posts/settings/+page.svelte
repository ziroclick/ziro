<script lang="ts">
    import { FileText, Save } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

    let commentsEnabled = true;
    let postsPerPage = 10;
</script>

<div class="space-y-6 animate-in">
    <div class="flex items-center justify-between">
        <h1
            class="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent"
        >
            Blog Settings
        </h1>
    </div>

    <GlassCard className="p-6">
        <h2 class="text-lg font-semibold flex items-center gap-2 mb-6">
            <FileText class="w-5 h-5" />
            Content Configuration
        </h2>

        <div class="grid gap-6 sm:grid-cols-2">
            <GlossInput
                id="perPage"
                label="Posts Per Page"
                type="number"
                bind:value={postsPerPage}
            />

            <div
                class="flex items-center justify-between p-4 bg-white/50 rounded-xl border border-gray-200"
            >
                <div>
                    <span class="block font-medium">Enable Comments</span>
                    <span class="text-xs text-gray-500"
                        >Allow users to comment on posts</span
                    >
                </div>
                <label class="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        bind:checked={commentsEnabled}
                        class="sr-only peer"
                    />
                    <div
                        class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-[var(--accent-primary)]"
                    ></div>
                </label>
            </div>
        </div>

        <div class="mt-6 flex justify-end">
            <LiquidButton variant="primary">
                <Save class="w-4 h-4 mr-2" />
                Save Changes
            </LiquidButton>
        </div>
    </GlassCard>
</div>
