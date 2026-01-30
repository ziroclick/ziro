<script lang="ts">
  import {
    FileText,
    FolderOpen,
    Image,
    Globe,
    Upload,
    Wand2,
    ArrowDownToLine,
  } from "lucide-svelte";

  const actions: Array<{
    icon: typeof FileText;
    label: string;
    href: string;
    color: keyof typeof colorClasses;
  }> = [
    { icon: FileText, label: "New Post", href: "/posts/new", color: "blue" },
    { icon: FolderOpen, label: "New Page", href: "/pages/new", color: "green" },
    {
      icon: Image,
      label: "Upload Media",
      href: "/media?upload=true",
      color: "purple",
    },
    { icon: Globe, label: "Add Language", href: "/i18n/add", color: "orange" },
    { icon: Wand2, label: "AI Assistant", href: "/ai", color: "pink" },
    {
      icon: ArrowDownToLine,
      label: "Import from WP",
      href: "/import",
      color: "cyan",
    },
  ];

  const colorClasses = {
    blue: "from-blue-500/20 to-blue-600/5 hover:from-blue-500/30 text-blue-500",
    green:
      "from-green-500/20 to-green-600/5 hover:from-green-500/30 text-green-500",
    purple:
      "from-purple-500/20 to-purple-600/5 hover:from-purple-500/30 text-purple-500",
    orange:
      "from-orange-500/20 to-orange-600/5 hover:from-orange-500/30 text-orange-500",
    pink: "from-pink-500/20 to-pink-600/5 hover:from-pink-500/30 text-pink-500",
    cyan: "from-cyan-500/20 to-cyan-600/5 hover:from-cyan-500/30 text-cyan-500",
  };
</script>

<div class="glass-card p-5">
  <h2 class="font-semibold mb-4">Quick Actions</h2>

  <div class="space-y-2">
    {#each actions as action}
      <a
        href={action.href}
        class="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r {colorClasses[
          action.color
        ]} transition-all"
      >
        <svelte:component this={action.icon} class="w-5 h-5" />
        <span class="font-medium text-[var(--text-primary)]"
          >{action.label}</span
        >
      </a>
    {/each}
  </div>
</div>
