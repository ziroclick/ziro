<script lang="ts">
  import {
    Upload,
    Download,
    Globe,
    FileText,
    Image,
    Users,
    Tags,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ArrowRight,
    Sparkles,
  } from "lucide-svelte";

  type ImportStep = "select" | "configure" | "progress" | "complete";

  let currentStep: ImportStep = "select";
  let importSource: "file" | "url" | null = null;
  let importFile: File | null = null;
  let importUrl = "";
  let importing = false;
  let jobId: string | null = null;
  let errorMessage = "";

  // Progress tracking
  let progress = {
    posts: { total: 0, done: 0 },
    pages: { total: 0, done: 0 },
    media: { total: 0, done: 0 },
    users: { total: 0, done: 0 },
    terms: { total: 0, done: 0 },
  };

  let overallProgress = 0;
  let issues: Array<{ type: "warning" | "error"; message: string }> = [];

  // Import options
  let importPosts = true;
  let importPages = true;
  let importMedia = true;
  let importUsers = false;
  let importTerms = true;
  let importSeo = true;
  let importRedirects = true;

  function handleFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      importFile = input.files[0];
      importSource = "file";
      currentStep = "configure";
    }
  }

  async function startImport() {
    importing = true;
    currentStep = "progress";
    errorMessage = "";

    try {
      // Create form data
      const formData = new FormData();

      if (importFile) {
        formData.append("file", importFile);
      } else if (importUrl) {
        formData.append("url", importUrl);
      } else {
        throw new Error("No file or URL provided");
      }

      // Start import job
      const response = await fetch("/api/import/wordpress", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to start import");
      }

      const result = await response.json();
      jobId = result.data?.jobId;

      if (!jobId) {
        throw new Error("No job ID returned");
      }

      // Poll for status
      await pollImportStatus(jobId);
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : "Import failed";
      importing = false;
      issues = [{ type: "error", message: errorMessage }];
      currentStep = "complete";
    }
  }

  async function pollImportStatus(id: string) {
    let pollCount = 0;
    const maxPolls = 120; // 10 minutes max

    const poll = async () => {
      try {
        const response = await fetch(`/api/import/status/${id}`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to get import status");
        }

        const result = await response.json();
        const job = result.data;

        // Update progress
        overallProgress = job.progress || 0;

        if (job.stats) {
          const stats = job.stats;
          progress = {
            posts: stats.posts || { total: 0, done: 0 },
            pages: stats.pages || { total: 0, done: 0 },
            media: stats.media || { total: 0, done: 0 },
            users: { total: 0, done: 0 },
            terms: stats.terms || { total: 0, done: 0 },
          };

          // Convert to done format
          if (typeof (progress.posts as any).imported === "number") {
            progress.posts.done = (progress.posts as any).imported;
          }
          if (typeof (progress.pages as any).imported === "number") {
            progress.pages.done = (progress.pages as any).imported;
          }
          if (typeof (progress.media as any).imported === "number") {
            progress.media.done = (progress.media as any).imported;
          }
          if (typeof (progress.terms as any).imported === "number") {
            progress.terms.done = (progress.terms as any).imported;
          }
        }

        if (job.issues && Array.isArray(job.issues)) {
          issues = job.issues.map((i: any) => ({
            type:
              i.severity === "error" || i.severity === "critical"
                ? "error"
                : "warning",
            message: i.message,
          }));
        }

        if (job.status === "completed") {
          importing = false;
          currentStep = "complete";
          return;
        }

        if (job.status === "failed") {
          importing = false;
          errorMessage = "Import failed";
          currentStep = "complete";
          return;
        }

        // Continue polling
        pollCount++;
        if (pollCount < maxPolls) {
          setTimeout(poll, 3000);
        } else {
          importing = false;
          errorMessage = "Import timed out";
          currentStep = "complete";
        }
      } catch (error) {
        console.error("Poll error:", error);
        pollCount++;
        if (pollCount < maxPolls) {
          setTimeout(poll, 5000);
        } else {
          importing = false;
          errorMessage = "Lost connection to import job";
          currentStep = "complete";
        }
      }
    };

    // Start polling
    await poll();
  }

  function getProgressPercent() {
    if (overallProgress > 0) return overallProgress;
    const total = Object.values(progress).reduce((acc, v) => acc + v.total, 0);
    const done = Object.values(progress).reduce((acc, v) => acc + v.done, 0);
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }
</script>

<svelte:head>
  <title>Import from WordPress | ZIRO Admin</title>
</svelte:head>

<div class="space-y-6 animate-in max-w-4xl mx-auto">
  <!-- Header -->
  <div class="text-center">
    <div
      class="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-purple-500 flex items-center justify-center mb-4"
    >
      <Sparkles class="w-8 h-8 text-white" />
    </div>
    <h1 class="text-2xl font-semibold">AKIRA Import</h1>
    <p class="text-[var(--text-secondary)] mt-1">
      Migrate your WordPress site to ZIRO
    </p>
  </div>

  <!-- Progress Steps -->
  <div class="flex items-center justify-center gap-4">
    {#each ["Select Source", "Configure", "Import", "Complete"] as step, i}
      <div class="flex items-center gap-2">
        <div
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
          {i <=
          ['select', 'configure', 'progress', 'complete'].indexOf(currentStep)
            ? 'bg-[var(--accent-primary)] text-white'
            : 'bg-[var(--bg-surface)] text-[var(--text-tertiary)]'}"
        >
          {i + 1}
        </div>
        <span
          class="text-sm hidden sm:block {i <=
          ['select', 'configure', 'progress', 'complete'].indexOf(currentStep)
            ? ''
            : 'text-[var(--text-tertiary)]'}"
        >
          {step}
        </span>
        {#if i < 3}
          <ArrowRight class="w-4 h-4 text-[var(--text-tertiary)] mx-2" />
        {/if}
      </div>
    {/each}
  </div>

  <!-- Step Content -->
  <div class="glass-card p-8">
    {#if currentStep === "select"}
      <div class="space-y-6">
        <h2 class="text-lg font-semibold text-center">Select Import Source</h2>

        <div class="grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
          <!-- File Upload -->
          <label
            class="p-6 border-2 border-dashed rounded-xl cursor-pointer hover:border-[var(--accent-primary)] transition-colors
            {importSource === 'file'
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
              : 'border-[var(--border-default)]'}"
          >
            <input
              type="file"
              accept=".xml,.zip"
              class="hidden"
              on:change={handleFileSelect}
            />
            <div class="text-center">
              <Upload
                class="w-10 h-10 mx-auto text-[var(--text-tertiary)] mb-3"
              />
              <h3 class="font-medium">Upload Export File</h3>
              <p class="text-sm text-[var(--text-secondary)] mt-1">
                WordPress XML or AKIRA ZIP
              </p>
            </div>
          </label>

          <!-- URL Import -->
          <button
            class="p-6 border-2 border-dashed rounded-xl hover:border-[var(--accent-primary)] transition-colors text-left
              {importSource === 'url'
              ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5'
              : 'border-[var(--border-default)]'}"
            on:click={() => (importSource = "url")}
          >
            <div class="text-center">
              <Globe
                class="w-10 h-10 mx-auto text-[var(--text-tertiary)] mb-3"
              />
              <h3 class="font-medium">Import from URL</h3>
              <p class="text-sm text-[var(--text-secondary)] mt-1">
                Direct connection to WordPress
              </p>
            </div>
          </button>
        </div>

        {#if importSource === "url"}
          <div class="max-w-xl mx-auto">
            <label for="import-url" class="block text-sm font-medium mb-2"
              >WordPress Site URL</label
            >
            <div class="flex gap-2">
              <input
                id="import-url"
                type="url"
                class="input flex-1"
                placeholder="https://your-wordpress-site.com"
                bind:value={importUrl}
              />
              <button
                class="btn-primary"
                disabled={!importUrl}
                on:click={() => (currentStep = "configure")}
              >
                Connect
              </button>
            </div>
            <p class="text-xs text-[var(--text-tertiary)] mt-2">
              Requires AKIRA plugin installed on your WordPress site
            </p>
          </div>
        {/if}
      </div>
    {:else if currentStep === "configure"}
      <div class="space-y-6">
        <h2 class="text-lg font-semibold">Configure Import</h2>

        <div class="grid sm:grid-cols-2 gap-6">
          <!-- What to Import -->
          <div class="space-y-4">
            <h3 class="font-medium">Content to Import</h3>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importPosts}
              />
              <FileText class="w-5 h-5 text-[var(--text-secondary)]" />
              <span>Posts</span>
            </label>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importPages}
              />
              <FileText class="w-5 h-5 text-[var(--text-secondary)]" />
              <span>Pages</span>
            </label>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importMedia}
              />
              <Image class="w-5 h-5 text-[var(--text-secondary)]" />
              <span>Media Library</span>
            </label>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importTerms}
              />
              <Tags class="w-5 h-5 text-[var(--text-secondary)]" />
              <span>Categories & Tags</span>
            </label>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importUsers}
              />
              <Users class="w-5 h-5 text-[var(--text-secondary)]" />
              <span>Users (as authors)</span>
            </label>
          </div>

          <!-- Additional Options -->
          <div class="space-y-4">
            <h3 class="font-medium">Additional Data</h3>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input type="checkbox" class="rounded" bind:checked={importSeo} />
              <span>SEO Data (Yoast/RankMath)</span>
            </label>
            <label
              class="flex items-center gap-3 p-3 bg-[var(--bg-surface)] rounded-lg"
            >
              <input
                type="checkbox"
                class="rounded"
                bind:checked={importRedirects}
              />
              <span>Generate 301 Redirects</span>
            </label>

            <div class="p-4 bg-[var(--warning)]/10 rounded-lg mt-4">
              <h4
                class="font-medium text-[var(--warning)] flex items-center gap-2"
              >
                <AlertCircle class="w-4 h-4" />
                Detected Plugins
              </h4>
              <ul class="mt-2 text-sm text-[var(--text-secondary)] space-y-1">
                <li>• Elementor Pro (content will be converted)</li>
                <li>• Yoast SEO (meta data will be imported)</li>
                <li>• Contact Form 7 (forms will be created)</li>
                <li>• WPML (translations will be linked)</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="flex justify-between pt-4">
          <button class="btn-ghost" on:click={() => (currentStep = "select")}
            >Back</button
          >
          <button class="btn-primary" on:click={startImport}>
            Start Import
          </button>
        </div>
      </div>
    {:else if currentStep === "progress"}
      <div class="space-y-6 text-center">
        <Loader2
          class="w-12 h-12 mx-auto animate-spin text-[var(--accent-primary)]"
        />
        <h2 class="text-lg font-semibold">Importing Your Content</h2>
        <p class="text-[var(--text-secondary)]">
          Please don't close this page...
        </p>

        <!-- Overall Progress -->
        <div class="max-w-md mx-auto">
          <div class="flex justify-between text-sm mb-2">
            <span>Overall Progress</span>
            <span>{getProgressPercent()}%</span>
          </div>
          <div class="h-3 bg-[var(--bg-surface)] rounded-full overflow-hidden">
            <div
              class="h-full bg-[var(--accent-primary)] rounded-full transition-all duration-300"
              style="width: {getProgressPercent()}%"
            ></div>
          </div>
        </div>

        <!-- Individual Progress -->
        <div class="grid sm:grid-cols-2 gap-4 max-w-lg mx-auto text-left">
          {#each Object.entries(progress) as [key, value]}
            <div class="p-3 bg-[var(--bg-surface)] rounded-lg">
              <div class="flex justify-between text-sm mb-1">
                <span class="capitalize">{key}</span>
                <span>{value.done}/{value.total}</span>
              </div>
              <div
                class="h-1.5 bg-[var(--bg-base)] rounded-full overflow-hidden"
              >
                <div
                  class="h-full bg-[var(--success)] rounded-full transition-all"
                  style="width: {value.total > 0
                    ? (value.done / value.total) * 100
                    : 0}%"
                ></div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {:else if currentStep === "complete"}
      <div class="space-y-6 text-center">
        <CheckCircle2 class="w-16 h-16 mx-auto text-[var(--success)]" />
        <h2 class="text-lg font-semibold">Import Complete!</h2>
        <p class="text-[var(--text-secondary)]">
          Your WordPress content has been migrated to ZIRO
        </p>

        <!-- Stats -->
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4 max-w-2xl mx-auto">
          {#each Object.entries(progress) as [key, value]}
            <div class="p-4 bg-[var(--bg-surface)] rounded-lg">
              <div class="text-2xl font-bold">{value.done}</div>
              <div class="text-xs text-[var(--text-secondary)] capitalize">
                {key}
              </div>
            </div>
          {/each}
        </div>

        <!-- Issues -->
        {#if issues.length > 0}
          <div
            class="max-w-md mx-auto text-left p-4 bg-[var(--warning)]/10 rounded-lg"
          >
            <h3 class="font-medium text-[var(--warning)] mb-2">Issues Found</h3>
            <ul class="space-y-1 text-sm">
              {#each issues as issue}
                <li class="flex items-start gap-2">
                  <AlertCircle class="w-4 h-4 text-[var(--warning)] mt-0.5" />
                  <span class="text-[var(--text-secondary)]"
                    >{issue.message}</span
                  >
                </li>
              {/each}
            </ul>
          </div>
        {/if}

        <div class="flex justify-center gap-4 pt-4">
          <a href="/posts" class="btn-secondary">View Posts</a>
          <a href="/" class="btn-primary">Go to Dashboard</a>
        </div>
      </div>
    {/if}
  </div>
</div>
