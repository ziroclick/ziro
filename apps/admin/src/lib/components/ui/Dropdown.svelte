<script lang="ts">
  export let open = false;
  export let align: 'left' | 'right' = 'left';
</script>

<div class="relative">
  <slot name="trigger" />
  
  {#if open}
    <div 
      class="absolute {align === 'right' ? 'right-0' : 'left-0'} top-full mt-2 min-w-48 glass-card py-2 animate-in z-50"
    >
      <slot />
    </div>
  {/if}
</div>
