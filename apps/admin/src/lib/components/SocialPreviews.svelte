<script lang="ts">
  import {
    Twitter,
    Instagram,
    Facebook,
    Linkedin,
    Youtube,
    MessageCircle,
    Globe,
    Heart,
    MessageSquare,
    Repeat2,
    Share,
    Bookmark,
    ThumbsUp,
    Send as SendIcon,
  } from "lucide-svelte";

  // Import new preview components
  import TikTokPreview from "./social/previews/TikTokPreview.svelte";
  import YouTubePreview from "./social/previews/YouTubePreview.svelte";
  import DevtoPreview from "./social/previews/DevtoPreview.svelte";
  import MediumPreview from "./social/previews/MediumPreview.svelte";
  import HashnodePreview from "./social/previews/HashnodePreview.svelte";

  export let content: string = "";
  export let image: string | null = null;
  export let link: string = "";
  export let platform:
    | "twitter"
    | "instagram"
    | "facebook"
    | "linkedin"
    | "threads"
    | "bluesky"
    | "tiktok"
    | "youtube"
    | "devto"
    | "medium"
    | "hashnode"
    | "pinterest" = "twitter";
  export let username: string = "@ziro_cms";
  export let displayName: string = "ZIRO CMS";
  export let avatar: string = "";
  export let hashtags: string[] = [];
  export let title: string = "Your Post Title";
  export let tags: string[] = ["webdev", "javascript"];

  $: fullContent =
    hashtags.length > 0
      ? content + "\n\n" + hashtags.map((h) => `#${h}`).join(" ")
      : content;

  $: truncatedContent =
    platform === "twitter" && fullContent.length > 280
      ? fullContent.slice(0, 277) + "..."
      : fullContent;

  const now = new Date();
  const timeAgo = "Just now";
</script>

<!-- Twitter Preview -->
{#if platform === "twitter"}
  <div
    class="bg-black text-white rounded-2xl overflow-hidden max-w-[400px] font-['Inter',sans-serif]"
  >
    <div class="p-4">
      <div class="flex gap-3">
        <!-- Avatar -->
        <div
          class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0"
        >
          {#if avatar}
            <img src={avatar} alt="" class="w-full h-full rounded-full" />
          {:else}
            Z
          {/if}
        </div>

        <div class="flex-1 min-w-0">
          <!-- Header -->
          <div class="flex items-center gap-1 text-sm">
            <span class="font-bold truncate">{displayName}</span>
            <svg
              class="w-4 h-4 text-[#1D9BF0]"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path
                d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z"
              />
            </svg>
            <span class="text-gray-500">{username}</span>
            <span class="text-gray-500">·</span>
            <span class="text-gray-500">{timeAgo}</span>
          </div>

          <!-- Content -->
          <p class="mt-1 text-[15px] whitespace-pre-wrap break-words">
            {truncatedContent}
          </p>

          <!-- Image -->
          {#if image}
            <div
              class="mt-3 rounded-2xl overflow-hidden border border-gray-800"
            >
              <img src={image} alt="" class="w-full h-48 object-cover" />
            </div>
          {:else if link}
            <div
              class="mt-3 rounded-2xl overflow-hidden border border-gray-800"
            >
              <div class="bg-gray-900 p-3">
                <p class="text-gray-500 text-xs">{new URL(link).hostname}</p>
                <p class="text-sm font-medium mt-1">Link Preview</p>
              </div>
            </div>
          {/if}

          <!-- Actions -->
          <div class="flex justify-between mt-3 max-w-[300px] text-gray-500">
            <button
              class="flex items-center gap-1 hover:text-[#1D9BF0] transition-colors"
            >
              <MessageSquare class="w-4 h-4" />
              <span class="text-xs">12</span>
            </button>
            <button
              class="flex items-center gap-1 hover:text-green-500 transition-colors"
            >
              <Repeat2 class="w-4 h-4" />
              <span class="text-xs">48</span>
            </button>
            <button
              class="flex items-center gap-1 hover:text-pink-500 transition-colors"
            >
              <Heart class="w-4 h-4" />
              <span class="text-xs">256</span>
            </button>
            <button
              class="flex items-center gap-1 hover:text-[#1D9BF0] transition-colors"
            >
              <Bookmark class="w-4 h-4" />
            </button>
            <button
              class="flex items-center gap-1 hover:text-[#1D9BF0] transition-colors"
            >
              <Share class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Instagram Preview -->
{:else if platform === "instagram"}
  <div
    class="bg-black text-white rounded-xl overflow-hidden max-w-[400px] font-['Inter',sans-serif]"
  >
    <!-- Header -->
    <div class="flex items-center gap-3 p-3 border-b border-gray-800">
      <div
        class="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600 p-0.5"
      >
        <div
          class="w-full h-full rounded-full bg-black flex items-center justify-center text-xs font-bold"
        >
          Z
        </div>
      </div>
      <span class="font-semibold text-sm">{username.replace("@", "")}</span>
      <span class="ml-auto text-gray-500">•••</span>
    </div>

    <!-- Image (required for Instagram) -->
    <div class="aspect-square bg-gray-900 flex items-center justify-center">
      {#if image}
        <img src={image} alt="" class="w-full h-full object-cover" />
      {:else}
        <div class="text-center text-gray-500 p-8">
          <Instagram class="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p class="text-sm">Add an image to preview</p>
        </div>
      {/if}
    </div>

    <!-- Actions -->
    <div class="p-3">
      <div class="flex items-center gap-4 mb-2">
        <Heart class="w-6 h-6" />
        <MessageSquare class="w-6 h-6" />
        <SendIcon class="w-6 h-6" />
        <Bookmark class="w-6 h-6 ml-auto" />
      </div>
      <p class="font-semibold text-sm">1,234 likes</p>
      <p class="text-sm mt-1">
        <span class="font-semibold">{username.replace("@", "")}</span>
        {" "}{truncatedContent.slice(0, 100)}{truncatedContent.length > 100
          ? "..."
          : ""}
      </p>
      <p class="text-gray-500 text-xs mt-1">{timeAgo}</p>
    </div>
  </div>

  <!-- LinkedIn Preview -->
{:else if platform === "linkedin"}
  <div
    class="bg-white text-gray-900 rounded-lg overflow-hidden max-w-[400px] font-['Inter',sans-serif] shadow-lg"
  >
    <!-- Header -->
    <div class="p-4">
      <div class="flex gap-3">
        <div
          class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold"
        >
          Z
        </div>
        <div>
          <p class="font-semibold text-sm">{displayName}</p>
          <p class="text-gray-500 text-xs">Building the future of CMS</p>
          <p class="text-gray-400 text-xs">{timeAgo} • 🌐</p>
        </div>
      </div>

      <!-- Content -->
      <p class="mt-3 text-sm whitespace-pre-wrap">{truncatedContent}</p>
    </div>

    <!-- Image -->
    {#if image}
      <img src={image} alt="" class="w-full h-48 object-cover" />
    {:else if link}
      <div class="border-t border-b border-gray-200 bg-gray-50 p-4">
        <p class="text-xs text-gray-500">{link}</p>
        <p class="font-medium text-sm mt-1">Link Preview</p>
      </div>
    {/if}

    <!-- Stats -->
    <div
      class="px-4 py-2 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500"
    >
      <span>👍❤️ 156</span>
      <span class="ml-auto">24 comments • 12 reposts</span>
    </div>

    <!-- Actions -->
    <div class="flex border-t border-gray-100">
      <button
        class="flex-1 flex items-center justify-center gap-2 py-3 text-gray-600 hover:bg-gray-50 text-sm"
      >
        <ThumbsUp class="w-4 h-4" />
        Like
      </button>
      <button
        class="flex-1 flex items-center justify-center gap-2 py-3 text-gray-600 hover:bg-gray-50 text-sm"
      >
        <MessageSquare class="w-4 h-4" />
        Comment
      </button>
      <button
        class="flex-1 flex items-center justify-center gap-2 py-3 text-gray-600 hover:bg-gray-50 text-sm"
      >
        <Repeat2 class="w-4 h-4" />
        Repost
      </button>
      <button
        class="flex-1 flex items-center justify-center gap-2 py-3 text-gray-600 hover:bg-gray-50 text-sm"
      >
        <SendIcon class="w-4 h-4" />
        Send
      </button>
    </div>
  </div>

  <!-- Facebook Preview -->
{:else if platform === "facebook"}
  <div
    class="bg-white text-gray-900 rounded-lg overflow-hidden max-w-[400px] font-['Inter',sans-serif] shadow-lg"
  >
    <!-- Header -->
    <div class="p-3">
      <div class="flex gap-2">
        <div
          class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold"
        >
          Z
        </div>
        <div>
          <p class="font-semibold text-sm">{displayName}</p>
          <p class="text-gray-500 text-xs flex items-center gap-1">
            {timeAgo} • 🌐
          </p>
        </div>
      </div>

      <!-- Content -->
      <p class="mt-2 text-sm whitespace-pre-wrap">{truncatedContent}</p>
    </div>

    <!-- Image -->
    {#if image}
      <img src={image} alt="" class="w-full" />
    {:else if link}
      <div class="border-t border-b border-gray-200 bg-gray-100">
        <div class="h-32 bg-gray-200 flex items-center justify-center">
          <Globe class="w-8 h-8 text-gray-400" />
        </div>
        <div class="p-3">
          <p class="text-xs text-gray-500 uppercase">
            {new URL(link).hostname}
          </p>
          <p class="font-medium text-sm">Link Preview Title</p>
        </div>
      </div>
    {/if}

    <!-- Stats -->
    <div class="px-3 py-2 flex items-center text-xs text-gray-500">
      <span>👍❤️😮 234</span>
      <span class="ml-auto">56 comments · 23 shares</span>
    </div>

    <!-- Actions -->
    <div class="flex border-t border-gray-200 px-2">
      <button
        class="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-50 text-sm font-medium"
      >
        <ThumbsUp class="w-5 h-5" />
        Like
      </button>
      <button
        class="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-50 text-sm font-medium"
      >
        <MessageSquare class="w-5 h-5" />
        Comment
      </button>
      <button
        class="flex-1 flex items-center justify-center gap-2 py-2 text-gray-600 hover:bg-gray-50 text-sm font-medium"
      >
        <Share class="w-5 h-5" />
        Share
      </button>
    </div>
  </div>

  <!-- Threads Preview -->
{:else if platform === "threads"}
  <div
    class="bg-black text-white rounded-xl overflow-hidden max-w-[400px] font-['Inter',sans-serif]"
  >
    <div class="p-4">
      <div class="flex gap-3">
        <div
          class="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center font-bold text-sm"
        >
          Z
        </div>
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-sm"
              >{username.replace("@", "")}</span
            >
            <span class="text-gray-500 text-sm">{timeAgo}</span>
          </div>
          <p class="mt-1 text-[15px] whitespace-pre-wrap">{truncatedContent}</p>

          {#if image}
            <div class="mt-3 rounded-xl overflow-hidden">
              <img src={image} alt="" class="w-full" />
            </div>
          {/if}

          <div class="flex items-center gap-4 mt-3 text-gray-500">
            <Heart class="w-5 h-5" />
            <MessageSquare class="w-5 h-5" />
            <Repeat2 class="w-5 h-5" />
            <SendIcon class="w-5 h-5" />
          </div>

          <p class="text-gray-500 text-sm mt-2">123 likes · 45 replies</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Bluesky Preview -->
{:else if platform === "bluesky"}
  <div
    class="bg-[#0a1628] text-white rounded-xl overflow-hidden max-w-[400px] font-['Inter',sans-serif]"
  >
    <div class="p-4">
      <div class="flex gap-3">
        <div
          class="w-10 h-10 rounded-full bg-[#0085FF] flex items-center justify-center font-bold"
        >
          Z
        </div>
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="font-semibold">{displayName}</span>
            <span class="text-gray-400 text-sm">{username}</span>
            <span class="text-gray-500">·</span>
            <span class="text-gray-400 text-sm">{timeAgo}</span>
          </div>
          <p class="mt-2 text-[15px] whitespace-pre-wrap">{truncatedContent}</p>

          {#if image}
            <div class="mt-3 rounded-xl overflow-hidden">
              <img src={image} alt="" class="w-full" />
            </div>
          {/if}

          <div class="flex items-center gap-6 mt-3 text-gray-400">
            <button class="flex items-center gap-1 hover:text-[#0085FF]">
              <MessageSquare class="w-4 h-4" />
              <span class="text-sm">24</span>
            </button>
            <button class="flex items-center gap-1 hover:text-green-400">
              <Repeat2 class="w-4 h-4" />
              <span class="text-sm">12</span>
            </button>
            <button class="flex items-center gap-1 hover:text-pink-400">
              <Heart class="w-4 h-4" />
              <span class="text-sm">156</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- TikTok Preview -->
{:else if platform === "tiktok"}
  <TikTokPreview content={truncatedContent} {username} {displayName} {avatar} />

  <!-- YouTube Preview -->
{:else if platform === "youtube"}
  <YouTubePreview
    content={truncatedContent}
    username={displayName}
    {avatar}
    {image}
  />

  <!-- Dev.to Preview -->
{:else if platform === "devto"}
  <DevtoPreview
    content={truncatedContent}
    {title}
    username={username.replace("@", "")}
    {displayName}
    {avatar}
    {image}
    {tags}
  />

  <!-- Medium Preview -->
{:else if platform === "medium"}
  <MediumPreview
    content={truncatedContent}
    {title}
    username={displayName}
    {avatar}
    {image}
  />

  <!-- Hashnode Preview -->
{:else if platform === "hashnode"}
  <HashnodePreview
    content={truncatedContent}
    {title}
    username={displayName}
    {avatar}
    {image}
    {tags}
  />
{/if}
