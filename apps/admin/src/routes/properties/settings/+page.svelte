<script lang="ts">
    import { Home, Save } from "lucide-svelte";
    import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
    import GlossInput from "$lib/components/ui/glass/GlossInput.svelte";
    import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

    let areaUnit = "sqft";
</script>

<div class="space-y-6 animate-in">
    <div class="flex items-center justify-between">
        <h1
            class="text-3xl font-bold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent"
        >
            Properties Settings
        </h1>
    </div>

    <GlassCard className="p-6">
        <h2 class="text-lg font-semibold flex items-center gap-2 mb-6">
            <Home class="w-5 h-5" />
            Real Estate Configuration
        </h2>

        <div class="grid gap-6 sm:grid-cols-2">
            <div class="space-y-2">
                <label for="area" class="text-sm font-medium">Area Unit</label>
                <select
                    id="area"
                    class="w-full p-2 rounded-xl bg-white/50 border border-gray-200"
                    bind:value={areaUnit}
                >
                    <option value="sqm">Square Meters (m²)</option>
                    <option value="sqft">Square Feet (ft²)</option>
                </select>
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
