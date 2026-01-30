<script lang="ts">
  import {
    Mail,
    MapPin,
    Clock,
    Send,
    Loader2,
    CheckCircle,
  } from "lucide-svelte";
  import { PUBLIC_API_URL } from "$env/static/public";

  let form = {
    name: "",
    email: "",
    subject: "",
    message: "",
  };

  let isSubmitting = false;
  let isSubmitted = false;
  let error = "";

  async function handleSubmit() {
    if (!form.name || !form.email || !form.message) {
      error = "Please fill in all required fields";
      return;
    }

    error = "";
    isSubmitting = true;

    try {
      const apiUrl = PUBLIC_API_URL || "";
      const response = await fetch(`${apiUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        isSubmitted = true;
        form = { name: "", email: "", subject: "", message: "" };
      } else {
        error = data.error?.message || "Failed to send message";
      }
    } catch (err) {
      error = "Failed to connect to server. Please try again.";
    } finally {
      isSubmitting = false;
    }
  }
</script>

<svelte:head>
  <title>Contact | ZIRO</title>
  <meta name="description" content="Get in touch with the ZIRO team." />
</svelte:head>

<div class="py-20">
  <div class="container-page">
    <!-- Header -->
    <div class="text-center mb-12">
      <h1 class="text-4xl font-bold">Get in Touch</h1>
      <p class="mt-4 text-lg text-[var(--color-text-secondary)]">
        Have a question or want to learn more? We'd love to hear from you.
      </p>
    </div>

    <div class="grid lg:grid-cols-3 gap-12">
      <!-- Contact Info -->
      <div class="space-y-6">
        <div class="card">
          <div class="flex items-start gap-4">
            <div
              class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0"
            >
              <Mail class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-semibold">Email</h3>
              <p class="text-[var(--color-text-secondary)] mt-1">
                hello@ziro.cms
              </p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-start gap-4">
            <div
              class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0"
            >
              <MapPin class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-semibold">Location</h3>
              <p class="text-[var(--color-text-secondary)] mt-1">
                Distributed team, worldwide
              </p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-start gap-4">
            <div
              class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0"
            >
              <Clock class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-semibold">Response Time</h3>
              <p class="text-[var(--color-text-secondary)] mt-1">
                Usually within 24 hours
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Contact Form -->
      <div class="lg:col-span-2">
        <div class="card">
          {#if isSubmitted}
            <div class="text-center py-8">
              <CheckCircle class="w-16 h-16 mx-auto text-green-500 mb-4" />
              <h3 class="text-xl font-semibold">Message Sent!</h3>
              <p class="text-[var(--color-text-secondary)] mt-2">
                Thank you for reaching out. We'll get back to you soon.
              </p>
              <button
                class="btn-secondary mt-6"
                on:click={() => (isSubmitted = false)}
              >
                Send Another Message
              </button>
            </div>
          {:else}
            <form on:submit|preventDefault={handleSubmit} class="space-y-6">
              {#if error}
                <div
                  class="p-4 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm"
                >
                  {error}
                </div>
              {/if}

              <div class="grid sm:grid-cols-2 gap-6">
                <div>
                  <label for="name" class="block text-sm font-medium mb-2"
                    >Name *</label
                  >
                  <input
                    type="text"
                    id="name"
                    class="input"
                    placeholder="Your name"
                    bind:value={form.name}
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label for="email" class="block text-sm font-medium mb-2"
                    >Email *</label
                  >
                  <input
                    type="email"
                    id="email"
                    class="input"
                    placeholder="you@example.com"
                    bind:value={form.email}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label for="subject" class="block text-sm font-medium mb-2"
                  >Subject</label
                >
                <input
                  type="text"
                  id="subject"
                  class="input"
                  placeholder="What's this about?"
                  bind:value={form.subject}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label for="message" class="block text-sm font-medium mb-2"
                  >Message *</label
                >
                <textarea
                  id="message"
                  class="input min-h-[150px] resize-y"
                  placeholder="Your message..."
                  bind:value={form.message}
                  disabled={isSubmitting}
                ></textarea>
              </div>

              <button
                type="submit"
                class="btn-primary w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {#if isSubmitting}
                  <Loader2 class="w-4 h-4 animate-spin" />
                  Sending...
                {:else}
                  <Send class="w-4 h-4" />
                  Send Message
                {/if}
              </button>
            </form>
          {/if}
        </div>
      </div>
    </div>
  </div>
</div>
