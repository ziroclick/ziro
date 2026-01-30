<script lang="ts">
  import { onMount } from "svelte";

  // Platform adapters simulate AI transformation
  const platformAdapters = {
    instagram: (text: string) => {
      const emojis = ["🔥", "✨", "💪", "🚀", "💯"];
      const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      const lines = text.split(/[.!?]+/).filter((s) => s.trim());
      const shortened = lines.slice(0, 2).join("! ");
      return `${randomEmoji} ${shortened.toUpperCase()}!\n\n📸 Link in bio →\n#ContentCreator #Growth`;
    },
    twitter: (text: string) => {
      const shortened =
        text.length > 200 ? text.substring(0, 197) + "..." : text;
      return `${shortened}\n\n🧵 Thread below 👇`;
    },
    linkedin: (text: string) => {
      const formal = text
        .replace(/!/g, ".")
        .replace(/awesome|cool|great/gi, "excellent")
        .replace(/hey|hi/gi, "Hello");
      return `I'm excited to share:\n\n${formal}\n\nThoughts? 💭`;
    },
  };

  let userInput = "";
  let outputs = {
    instagram: "",
    twitter: "",
    linkedin: "",
  };
  let isTyping = {
    instagram: false,
    twitter: false,
    linkedin: false,
  };

  const defaultText =
    "Excited to announce our new fitness coaching program! 8 weeks of personalized plans and 1-on-1 support. Limited spots available - DM me to join!";

  onMount(() => {
    userInput = defaultText;
    adaptContent();
  });

  async function typeText(
    platform: "instagram" | "twitter" | "linkedin",
    text: string,
  ) {
    isTyping[platform] = true;
    outputs[platform] = "";

    for (let i = 0; i <= text.length; i++) {
      outputs[platform] = text.substring(0, i);
      await new Promise((r) => setTimeout(r, 15));
    }

    isTyping[platform] = false;
  }

  async function adaptContent() {
    if (!userInput.trim()) return;

    // Stagger the typing animations
    typeText("instagram", platformAdapters.instagram(userInput));
    await new Promise((r) => setTimeout(r, 300));
    typeText("twitter", platformAdapters.twitter(userInput));
    await new Promise((r) => setTimeout(r, 300));
    typeText("linkedin", platformAdapters.linkedin(userInput));
  }

  // Debounce input changes
  let debounceTimer: ReturnType<typeof setTimeout>;
  function handleInput() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(adaptContent, 500);
  }
</script>

<div class="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
  <!-- Input Area -->
  <div
    class="flex flex-col h-full min-h-[400px] bg-[var(--bg-surface)] backdrop-blur-xl rounded-2xl border border-[var(--border-default)] p-6 shadow-2xl"
  >
    <div
      class="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--border-default)]"
    >
      <div
        class="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
      ></div>
      <span
        class="text-xs font-bold tracking-widest text-[var(--text-secondary)]"
        >YOUR POST</span
      >
    </div>
    <textarea
      bind:value={userInput}
      on:input={handleInput}
      class="w-full flex-1 bg-transparent border-none focus:ring-0 text-lg sm:text-xl text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] resize-none p-0 leading-relaxed font-secondary"
      placeholder="Write your content here and watch AI adapt it for each platform..."
    ></textarea>
  </div>

  <!-- Outputs Area -->
  <div class="flex flex-col gap-4">
    <!-- Instagram -->
    <div
      class="bg-white/5 backdrop-blur-md rounded-xl p-5 border border-white/10 transition-all duration-300"
      class:border-purple-500={isTyping.instagram}
      class:shadow-[0_0_20px_rgba(168,85,247,0.1)]={isTyping.instagram}
    >
      <div
        class="flex items-center gap-2 mb-3 text-sm font-medium text-pink-500"
      >
        <span>📸 Instagram</span>
      </div>
      <p
        class="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed animate-in fade-in duration-300 min-h-[3rem]"
      >
        {outputs.instagram || (isTyping.instagram ? "|" : "")}
      </p>
    </div>

    <!-- Twitter -->
    <div
      class="bg-white/5 backdrop-blur-md rounded-xl p-5 border border-white/10 transition-all duration-300"
      class:border-blue-500={isTyping.twitter}
      class:shadow-[0_0_20px_rgba(59,130,246,0.1)]={isTyping.twitter}
    >
      <div
        class="flex items-center gap-2 mb-3 text-sm font-medium text-blue-400"
      >
        <span>𝕏 Twitter</span>
      </div>
      <p
        class="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed animate-in fade-in duration-300 min-h-[3rem]"
      >
        {outputs.twitter || (isTyping.twitter ? "|" : "")}
      </p>
    </div>

    <!-- LinkedIn -->
    <div
      class="bg-white/5 backdrop-blur-md rounded-xl p-5 border border-white/10 transition-all duration-300"
      class:border-blue-700={isTyping.linkedin}
      class:shadow-[0_0_20px_rgba(29,78,216,0.1)]={isTyping.linkedin}
    >
      <div
        class="flex items-center gap-2 mb-3 text-sm font-medium text-blue-600"
      >
        <span>💼 LinkedIn</span>
      </div>
      <p
        class="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed animate-in fade-in duration-300 min-h-[3rem]"
      >
        {outputs.linkedin || (isTyping.linkedin ? "|" : "")}
      </p>
    </div>
  </div>
</div>
