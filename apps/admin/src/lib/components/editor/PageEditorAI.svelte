<script lang="ts" context="module">
    // Component module context
</script>

<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import {
        MessageCircle,
        X,
        Send,
        Loader2,
        Sparkles,
        CheckCircle2,
        AlertCircle,
    } from "lucide-svelte";

    export let pageId: string;
    export let currentWidgets: {
        type: string;
        props: Record<string, unknown>;
    }[] = [];
    export let isOpen = false;

    const dispatch = createEventDispatcher();

    interface ChatMessage {
        role: "user" | "assistant";
        content: string;
        actions?: { tool: string; params: Record<string, unknown> }[];
        status?: "pending" | "success" | "error";
    }

    let messages: ChatMessage[] = [];
    let inputValue = "";
    let isLoading = false;

    async function sendMessage() {
        if (!inputValue.trim() || isLoading) return;

        const userMessage = inputValue.trim();
        inputValue = "";

        // Add user message
        messages = [...messages, { role: "user", content: userMessage }];

        isLoading = true;

        try {
            const response = await fetch("/api/ai/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage,
                    pageId,
                    currentWidgets,
                }),
            });

            const data = await response.json();

            if (data.success && data.data) {
                // Add assistant message
                messages = [
                    ...messages,
                    {
                        role: "assistant",
                        content: data.data.response,
                        actions: data.data.actions,
                        status: "pending",
                    },
                ];

                // If there are actions, execute them
                if (data.data.actions && data.data.actions.length > 0) {
                    await executeActions(data.data.actions);
                }
            } else {
                messages = [
                    ...messages,
                    {
                        role: "assistant",
                        content:
                            data.error ||
                            "Something went wrong. Please try again.",
                        status: "error",
                    },
                ];
            }
        } catch (error) {
            console.error("Chat error:", error);
            messages = [
                ...messages,
                {
                    role: "assistant",
                    content: "Network error. Please check your connection.",
                    status: "error",
                },
            ];
        } finally {
            isLoading = false;
        }
    }

    async function executeActions(
        actions: { tool: string; params: Record<string, unknown> }[],
    ) {
        for (const action of actions) {
            try {
                const response = await fetch("/api/mcp/execute", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        tool: action.tool,
                        parameters: { pageId, ...action.params },
                    }),
                });

                const result = await response.json();

                if (result.success) {
                    // Update last message status
                    messages = messages.map((m, i) =>
                        i === messages.length - 1
                            ? { ...m, status: "success" }
                            : m,
                    );

                    // Notify parent to refresh widgets
                    dispatch("refresh");
                } else {
                    messages = messages.map((m, i) =>
                        i === messages.length - 1
                            ? { ...m, status: "error" }
                            : m,
                    );
                }
            } catch (e) {
                console.error("Action execution error:", e);
                messages = messages.map((m, i) =>
                    i === messages.length - 1 ? { ...m, status: "error" } : m,
                );
            }
        }
    }

    function toggle() {
        isOpen = !isOpen;
        dispatch("toggle", isOpen);
    }

    function close() {
        isOpen = false;
        dispatch("toggle", false);
    }
</script>

<!-- Floating Toggle Button -->
{#if !isOpen}
    <button
        on:click={toggle}
        class="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50"
        title="AI Assistant"
    >
        <Sparkles size={24} />
    </button>
{/if}

<!-- Chat Panel -->
{#if isOpen}
    <div
        class="fixed right-0 top-0 h-full w-96 bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col"
    >
        <!-- Header -->
        <div
            class="p-4 border-b border-gray-100 bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex items-center justify-between"
        >
            <div class="flex items-center gap-2">
                <Sparkles size={20} />
                <span class="font-bold">AI Page Assistant</span>
            </div>
            <button
                on:click={close}
                class="hover:bg-white/20 rounded p-1 transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        <!-- Messages -->
        <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {#if messages.length === 0}
                <div class="text-center text-gray-400 py-12">
                    <MessageCircle size={48} class="mx-auto mb-4 opacity-30" />
                    <p class="font-medium">How can I help you?</p>
                    <p class="text-sm mt-2">
                        Try: "Add a hero section" or "Change the title"
                    </p>
                </div>
            {/if}

            {#each messages as message}
                <div
                    class="flex {message.role === 'user'
                        ? 'justify-end'
                        : 'justify-start'}"
                >
                    <div
                        class="max-w-[85%] rounded-2xl px-4 py-2 {message.role ===
                        'user'
                            ? 'bg-purple-600 text-white rounded-br-sm'
                            : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm'}"
                    >
                        <p class="text-sm">{message.content}</p>

                        {#if message.actions && message.actions.length > 0}
                            <div
                                class="mt-2 pt-2 border-t {message.role ===
                                'user'
                                    ? 'border-purple-400'
                                    : 'border-gray-100'}"
                            >
                                <div
                                    class="flex items-center gap-1 text-xs {message.role ===
                                    'user'
                                        ? 'text-purple-200'
                                        : 'text-gray-400'}"
                                >
                                    {#if message.status === "pending"}
                                        <Loader2
                                            size={12}
                                            class="animate-spin"
                                        />
                                        <span>Executing...</span>
                                    {:else if message.status === "success"}
                                        <CheckCircle2
                                            size={12}
                                            class="text-green-500"
                                        />
                                        <span class="text-green-600">Done</span>
                                    {:else if message.status === "error"}
                                        <AlertCircle
                                            size={12}
                                            class="text-red-500"
                                        />
                                        <span class="text-red-600">Failed</span>
                                    {/if}
                                </div>
                            </div>
                        {/if}
                    </div>
                </div>
            {/each}

            {#if isLoading}
                <div class="flex justify-start">
                    <div
                        class="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm"
                    >
                        <div class="flex items-center gap-2 text-gray-400">
                            <Loader2 size={16} class="animate-spin" />
                            <span class="text-sm">Thinking...</span>
                        </div>
                    </div>
                </div>
            {/if}
        </div>

        <!-- Input -->
        <div class="p-4 border-t border-gray-200 bg-white">
            <form on:submit|preventDefault={sendMessage} class="flex gap-2">
                <input
                    type="text"
                    bind:value={inputValue}
                    placeholder="Ask me anything..."
                    class="flex-1 px-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 text-sm"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={!inputValue.trim() || isLoading}
                    class="w-10 h-10 flex items-center justify-center rounded-full bg-purple-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-purple-700 transition-colors"
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    </div>
{/if}
