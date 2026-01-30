<script lang="ts">
  import { onMount, onDestroy, createEventDispatcher } from "svelte";
  import { Editor } from "@tiptap/core";
  import StarterKit from "@tiptap/starter-kit";
  import Link from "@tiptap/extension-link";
  import Image from "@tiptap/extension-image";
  import Placeholder from "@tiptap/extension-placeholder";
  import TextAlign from "@tiptap/extension-text-align";
  import Underline from "@tiptap/extension-underline";
  import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Strikethrough,
    Code,
    Link as LinkIcon,
    Image as ImageIcon,
    List,
    ListOrdered,
    Quote,
    Minus,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    Heading1,
    Heading2,
    Heading3,
    Undo,
    Redo,
    Pilcrow,
  } from "lucide-svelte";

  export let content = "";
  export let placeholder = "Start writing your masterpiece...";
  export let editable = true;

  const dispatch = createEventDispatcher();

  let element: HTMLDivElement;
  let editor: Editor;

  onMount(() => {
    editor = new Editor({
      element,
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
        Link.configure({
          openOnClick: false,
          HTMLAttributes: { class: "text-[var(--accent-primary)] underline" },
        }),
        Image.configure({
          HTMLAttributes: { class: "rounded-lg max-w-full" },
        }),
        Placeholder.configure({ placeholder }),
        TextAlign.configure({ types: ["heading", "paragraph"] }),
        Underline,
      ],
      content,
      editable,
      onUpdate: ({ editor }) => {
        dispatch("update", { html: editor.getHTML(), json: editor.getJSON() });
      },
      editorProps: {
        attributes: {
          class:
            "prose prose-lg max-w-none focus:outline-none min-h-[400px] px-4 py-3",
        },
      },
    });
  });

  onDestroy(() => {
    if (editor) editor.destroy();
  });

  function setLink() {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }

  function addImage() {
    const url = window.prompt("Enter image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  }

  $: isActive = (
    name: string | Record<string, unknown>,
    attrs?: Record<string, unknown>,
  ) => {
    if (typeof name === "object") {
      // When passing an object like { textAlign: 'left' }
      return editor?.isActive(name) ?? false;
    }
    return editor?.isActive(name, attrs) ?? false;
  };
</script>

<div class="editor-wrapper glass-card overflow-hidden">
  <!-- Toolbar -->
  {#if editor}
    <div
      class="toolbar flex flex-wrap items-center gap-1 p-2 border-b border-[var(--border-default)] bg-[var(--bg-elevated)]"
    >
      <!-- History -->
      <div
        class="flex items-center gap-0.5 pr-2 border-r border-[var(--border-default)]"
      >
        <button
          class="toolbar-btn"
          on:click={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <Undo class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          on:click={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <Redo class="w-4 h-4" />
        </button>
      </div>

      <!-- Headings -->
      <div
        class="flex items-center gap-0.5 pr-2 border-r border-[var(--border-default)]"
      >
        <button
          class="toolbar-btn"
          class:active={isActive("heading", { level: 1 })}
          on:click={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="Heading 1"
        >
          <Heading1 class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("heading", { level: 2 })}
          on:click={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Heading 2"
        >
          <Heading2 class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("heading", { level: 3 })}
          on:click={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Heading 3"
        >
          <Heading3 class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("paragraph")}
          on:click={() => editor.chain().focus().setParagraph().run()}
          title="Paragraph"
        >
          <Pilcrow class="w-4 h-4" />
        </button>
      </div>

      <!-- Text formatting -->
      <div
        class="flex items-center gap-0.5 pr-2 border-r border-[var(--border-default)]"
      >
        <button
          class="toolbar-btn"
          class:active={isActive("bold")}
          on:click={() => editor.chain().focus().toggleBold().run()}
          title="Bold (⌘B)"
        >
          <Bold class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("italic")}
          on:click={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (⌘I)"
        >
          <Italic class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("underline")}
          on:click={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline (⌘U)"
        >
          <UnderlineIcon class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("strike")}
          on:click={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <Strikethrough class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("code")}
          on:click={() => editor.chain().focus().toggleCode().run()}
          title="Inline Code"
        >
          <Code class="w-4 h-4" />
        </button>
      </div>

      <!-- Alignment -->
      <div
        class="flex items-center gap-0.5 pr-2 border-r border-[var(--border-default)]"
      >
        <button
          class="toolbar-btn"
          class:active={isActive({ textAlign: "left" })}
          on:click={() => editor.chain().focus().setTextAlign("left").run()}
          title="Align Left"
        >
          <AlignLeft class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive({ textAlign: "center" })}
          on:click={() => editor.chain().focus().setTextAlign("center").run()}
          title="Align Center"
        >
          <AlignCenter class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive({ textAlign: "right" })}
          on:click={() => editor.chain().focus().setTextAlign("right").run()}
          title="Align Right"
        >
          <AlignRight class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive({ textAlign: "justify" })}
          on:click={() => editor.chain().focus().setTextAlign("justify").run()}
          title="Justify"
        >
          <AlignJustify class="w-4 h-4" />
        </button>
      </div>

      <!-- Lists & blocks -->
      <div
        class="flex items-center gap-0.5 pr-2 border-r border-[var(--border-default)]"
      >
        <button
          class="toolbar-btn"
          class:active={isActive("bulletList")}
          on:click={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <List class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("orderedList")}
          on:click={() => editor.chain().focus().toggleOrderedList().run()}
          title="Numbered List"
        >
          <ListOrdered class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          class:active={isActive("blockquote")}
          on:click={() => editor.chain().focus().toggleBlockquote().run()}
          title="Quote"
        >
          <Quote class="w-4 h-4" />
        </button>
        <button
          class="toolbar-btn"
          on:click={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
        >
          <Minus class="w-4 h-4" />
        </button>
      </div>

      <!-- Links & Media -->
      <div class="flex items-center gap-0.5">
        <button
          class="toolbar-btn"
          class:active={isActive("link")}
          on:click={setLink}
          title="Add Link"
        >
          <LinkIcon class="w-4 h-4" />
        </button>
        <button class="toolbar-btn" on:click={addImage} title="Add Image">
          <ImageIcon class="w-4 h-4" />
        </button>
      </div>
    </div>
  {/if}

  <!-- Editor Content -->
  <div bind:this={element} class="editor-content bg-[var(--bg-elevated)]" />
</div>

<style>
  .toolbar-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 6px;
    color: var(--text-secondary);
    transition: all 0.15s ease;
  }

  .toolbar-btn:hover:not(:disabled) {
    background: var(--bg-surface);
    color: var(--text-primary);
  }

  .toolbar-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .toolbar-btn.active {
    background: var(--accent-primary);
    color: white;
  }

  :global(.editor-content .ProseMirror) {
    min-height: 400px;
    padding: 1rem;
  }

  :global(.editor-content .ProseMirror:focus) {
    outline: none;
  }

  :global(.editor-content .ProseMirror p.is-editor-empty:first-child::before) {
    content: attr(data-placeholder);
    float: left;
    color: var(--text-tertiary);
    pointer-events: none;
    height: 0;
  }

  :global(.editor-content .ProseMirror h1) {
    font-size: 2em;
    font-weight: 700;
    margin: 1em 0 0.5em;
  }

  :global(.editor-content .ProseMirror h2) {
    font-size: 1.5em;
    font-weight: 600;
    margin: 1em 0 0.5em;
  }

  :global(.editor-content .ProseMirror h3) {
    font-size: 1.25em;
    font-weight: 600;
    margin: 1em 0 0.5em;
  }

  :global(.editor-content .ProseMirror blockquote) {
    border-left: 3px solid var(--accent-primary);
    padding-left: 1em;
    margin: 1em 0;
    color: var(--text-secondary);
    font-style: italic;
  }

  :global(.editor-content .ProseMirror code) {
    background: var(--bg-surface);
    padding: 0.2em 0.4em;
    border-radius: 4px;
    font-family: "SF Mono", monospace;
    font-size: 0.9em;
  }

  :global(.editor-content .ProseMirror pre) {
    background: var(--bg-surface);
    padding: 1em;
    border-radius: 8px;
    overflow-x: auto;
  }

  :global(.editor-content .ProseMirror ul),
  :global(.editor-content .ProseMirror ol) {
    padding-left: 1.5em;
    margin: 0.5em 0;
  }

  :global(.editor-content .ProseMirror li) {
    margin: 0.25em 0;
  }

  :global(.editor-content .ProseMirror hr) {
    border: none;
    border-top: 2px solid var(--border-default);
    margin: 2em 0;
  }

  :global(.editor-content .ProseMirror img) {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 1em 0;
  }
</style>
