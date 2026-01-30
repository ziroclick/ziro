<script lang="ts">
  import { Moon, Sun } from 'lucide-svelte';
  import { browser } from '$app/environment';
  
  let isDark = false;
  
  if (browser) {
    isDark = document.documentElement.classList.contains('dark');
  }
  
  function toggle() {
    isDark = !isDark;
    if (browser) {
      document.documentElement.classList.toggle('dark', isDark);
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }
  }
</script>

<button 
  class="btn-icon btn-ghost" 
  on:click={toggle}
  title="Toggle theme"
>
  {#if isDark}
    <Sun class="w-5 h-5" />
  {:else}
    <Moon class="w-5 h-5" />
  {/if}
</button>
