<script lang="ts">
  import { onMount } from "svelte";
  import {
    Globe,
    Check,
    AlertCircle,
    Loader2,
    Copy,
    ExternalLink,
    RefreshCw,
    Trash2,
    CheckCircle2,
    Clock,
    Sparkles,
  } from "lucide-svelte";
  import { api } from "$lib/api/client";
  import { toastStore } from "$lib/stores/toast";
  import GlassCard from "$lib/components/ui/glass/GlassCard.svelte";
  import LiquidButton from "$lib/components/ui/glass/LiquidButton.svelte";

  interface DomainStatus {
    subdomain: string;
    customDomain: string | null;
    customDomainVerified: boolean;
    cnameTarget: string;
  }

  let domainStatus: DomainStatus | null = null;
  let loading = true;
  let newDomain = "";
  let addingDomain = false;
  let verifying = false;
  let removing = false;
  let copiedField = "";

  onMount(async () => {
    await fetchDomainStatus();
    loading = false;
  });

  async function fetchDomainStatus() {
    try {
      const response = await api.get<{ success: boolean; data: DomainStatus }>(
        "/domains/status",
      );
      if (response.success && response.data) {
        domainStatus = response.data;
      }
    } catch (error) {
      console.error("Failed to fetch domain status:", error);
    }
  }

  async function addDomain() {
    if (!newDomain.trim()) return;
    addingDomain = true;
    try {
      const response = await api.post<{
        success: boolean;
        error?: { message: string };
      }>("/domains/add", { domain: newDomain.trim() });
      if (response.success) {
        toastStore.success("Domain added! Configure DNS below.");
        await fetchDomainStatus();
        newDomain = "";
      } else {
        toastStore.error(response.error?.message || "Failed to add domain");
      }
    } catch (error) {
      toastStore.error("Failed to add domain");
    } finally {
      addingDomain = false;
    }
  }

  async function verifyDomain() {
    verifying = true;
    try {
      const response = await api.post<{
        success: boolean;
        error?: { message: string };
      }>("/domains/verify");
      if (response.success) {
        toastStore.success("Domain verified!");
        await fetchDomainStatus();
      } else {
        toastStore.error(response.error?.message || "Verification failed");
      }
    } catch (error) {
      toastStore.error("Verification failed");
    } finally {
      verifying = false;
    }
  }

  async function removeDomain() {
    if (!confirm("Remove custom domain?")) return;
    removing = true;
    try {
      await api.delete("/domains/remove");
      toastStore.success("Domain removed");
      await fetchDomainStatus();
    } catch (error) {
      toastStore.error("Failed to remove domain");
    } finally {
      removing = false;
    }
  }

  function copyToClipboard(text: string, field: string) {
    navigator.clipboard.writeText(text);
    copiedField = field;
    setTimeout(() => (copiedField = ""), 2000);
  }
</script>

<svelte:head>
  <title>Domain Settings | ZIRO Admin</title>
</svelte:head>

<div class="max-w-4xl mx-auto space-y-8">
  <header>
    <div class="flex items-center gap-3 mb-2">
      <div
        class="p-2.5 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20"
      >
        <Globe class="w-6 h-6 text-violet-400" />
      </div>
      <h1 class="text-2xl font-bold text-[var(--text-primary)]">
        Domain Settings
      </h1>
    </div>
    <p class="text-[var(--text-secondary)]">
      Connect your custom domain to your ZIRO site
    </p>
  </header>

  {#if loading}
    <div class="flex items-center justify-center py-20">
      <Loader2 class="w-8 h-8 animate-spin text-violet-500" />
    </div>
  {:else if domainStatus}
    <GlassCard padding="p-6">
      <h2
        class="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4"
      >
        Your Domains
      </h2>
      <div class="space-y-3">
        <div
          class="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20"
        >
          <div class="flex items-center gap-3">
            <CheckCircle2 class="w-5 h-5 text-green-400" />
            <div>
              <p class="font-medium text-[var(--text-primary)]">
                {domainStatus.subdomain}
              </p>
              <p class="text-xs text-[var(--text-tertiary)]">
                ZIRO subdomain (always active)
              </p>
            </div>
          </div>
          <a
            href="https://{domainStatus.subdomain}"
            target="_blank"
            rel="noopener"
            class="text-sm text-violet-400 hover:text-violet-300 flex items-center gap-1"
          >
            <ExternalLink class="w-4 h-4" /> Visit
          </a>
        </div>

        {#if domainStatus.customDomain}
          <div
            class="flex items-center justify-between p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
          >
            <div class="flex items-center gap-3">
              {#if domainStatus.customDomainVerified}
                <CheckCircle2 class="w-5 h-5 text-green-400" />
              {:else}
                <Clock class="w-5 h-5 text-amber-400" />
              {/if}
              <div>
                <p class="font-medium text-[var(--text-primary)]">
                  {domainStatus.customDomain}
                </p>
                <p
                  class="text-xs {domainStatus.customDomainVerified
                    ? 'text-green-400'
                    : 'text-amber-400'}"
                >
                  {domainStatus.customDomainVerified ? "Verified" : "Pending"}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              {#if domainStatus.customDomainVerified}
                <a
                  href="https://{domainStatus.customDomain}"
                  target="_blank"
                  rel="noopener"
                >
                  <LiquidButton variant="secondary" size="sm"
                    ><ExternalLink class="w-4 h-4 mr-2" /> Visit</LiquidButton
                  >
                </a>
              {:else}
                <LiquidButton
                  variant="primary"
                  size="sm"
                  on:click={verifyDomain}
                  disabled={verifying}
                >
                  {#if verifying}<Loader2
                      class="w-4 h-4 animate-spin mr-2"
                    />{:else}<RefreshCw class="w-4 h-4 mr-2" />{/if}
                  Verify
                </LiquidButton>
              {/if}
              <button
                class="p-2 text-[var(--text-tertiary)] hover:text-red-400"
                on:click={removeDomain}
                disabled={removing}
              >
                {#if removing}<Loader2
                    class="w-4 h-4 animate-spin"
                  />{:else}<Trash2 class="w-4 h-4" />{/if}
              </button>
            </div>
          </div>
        {/if}
      </div>
    </GlassCard>

    {#if domainStatus.customDomain && !domainStatus.customDomainVerified}
      <GlassCard padding="p-6">
        <h2
          class="text-lg font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2"
        >
          <AlertCircle class="w-5 h-5 text-violet-400" /> DNS Configuration Required
        </h2>
        <p class="text-[var(--text-secondary)] mb-6">
          Add this CNAME record to your domain's DNS settings:
        </p>
        <div
          class="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)]"
        >
          <div class="flex items-center justify-between mb-3">
            <span
              class="text-xs font-semibold text-violet-400 uppercase tracking-wider"
              >CNAME Record</span
            >
            <button
              class="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)] flex items-center gap-1"
              on:click={() =>
                copyToClipboard(domainStatus?.cnameTarget || "", "cname")}
            >
              {#if copiedField === "cname"}<Check class="w-3 h-3" /> Copied{:else}<Copy
                  class="w-3 h-3"
                /> Copy{/if}
            </button>
          </div>
          <div class="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p class="text-[var(--text-tertiary)] text-xs mb-1">Type</p>
              <p class="font-mono font-medium">CNAME</p>
            </div>
            <div>
              <p class="text-[var(--text-tertiary)] text-xs mb-1">Name</p>
              <p class="font-mono font-medium">{domainStatus.customDomain}</p>
            </div>
            <div>
              <p class="text-[var(--text-tertiary)] text-xs mb-1">Target</p>
              <p class="font-mono font-medium text-violet-400">
                {domainStatus.cnameTarget}
              </p>
            </div>
          </div>
        </div>
        <div
          class="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
        >
          <h3 class="font-medium text-blue-400 mb-2 flex items-center gap-2">
            <Sparkles class="w-4 h-4" /> Tips
          </h3>
          <ul class="text-sm text-[var(--text-secondary)] space-y-1">
            <li>• DNS changes can take up to 48 hours</li>
            <li>• Using Cloudflare? Enable the proxy (orange cloud)</li>
          </ul>
        </div>
        <LiquidButton
          className="mt-6"
          variant="primary"
          on:click={verifyDomain}
          disabled={verifying}
        >
          {#if verifying}<Loader2 class="w-4 h-4 animate-spin mr-2" /> Verifying...{:else}<Check
              class="w-4 h-4 mr-2"
            /> Verify Domain{/if}
        </LiquidButton>
      </GlassCard>
    {/if}

    {#if !domainStatus.customDomain}
      <GlassCard padding="p-6">
        <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-4">
          Add Custom Domain
        </h2>
        <div class="flex gap-3">
          <input
            type="text"
            class="flex-1 px-4 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-violet-500"
            placeholder="yourdomain.com"
            bind:value={newDomain}
            on:keydown={(e) => e.key === "Enter" && addDomain()}
          />
          <LiquidButton
            variant="primary"
            on:click={addDomain}
            disabled={addingDomain || !newDomain.trim()}
          >
            {#if addingDomain}<Loader2
                class="w-4 h-4 animate-spin mr-2"
              />{:else}<Globe class="w-4 h-4 mr-2" />{/if}
            Add Domain
          </LiquidButton>
        </div>
        <p class="text-sm text-[var(--text-tertiary)] mt-3">
          Enter domain without http:// (e.g., <code
            class="px-1 py-0.5 rounded bg-[var(--bg-surface)] text-violet-400"
            >myblog.com</code
          >)
        </p>
      </GlassCard>
    {/if}

    <GlassCard padding="p-6">
      <h2 class="text-lg font-semibold text-[var(--text-primary)] mb-6">
        How It Works
      </h2>
      <div class="grid md:grid-cols-3 gap-6">
        <div class="text-center">
          <div
            class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mx-auto mb-3"
          >
            <span class="text-lg font-bold text-blue-400">1</span>
          </div>
          <h3 class="font-semibold text-[var(--text-primary)] mb-2">
            Add Domain
          </h3>
          <p class="text-sm text-[var(--text-secondary)]">
            Enter your custom domain
          </p>
        </div>
        <div class="text-center">
          <div
            class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20 flex items-center justify-center mx-auto mb-3"
          >
            <span class="text-lg font-bold text-purple-400">2</span>
          </div>
          <h3 class="font-semibold text-[var(--text-primary)] mb-2">
            Configure DNS
          </h3>
          <p class="text-sm text-[var(--text-secondary)]">
            Add CNAME at your registrar
          </p>
        </div>
        <div class="text-center">
          <div
            class="w-12 h-12 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center mx-auto mb-3"
          >
            <span class="text-lg font-bold text-green-400">3</span>
          </div>
          <h3 class="font-semibold text-[var(--text-primary)] mb-2">
            Verify & Go Live
          </h3>
          <p class="text-sm text-[var(--text-secondary)]">
            Click verify for SSL activation
          </p>
        </div>
      </div>
    </GlassCard>
  {/if}
</div>
