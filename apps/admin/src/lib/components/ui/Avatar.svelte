<script lang="ts">
  export let name: string;
  export let src: string | null = null;
  export let size: 'sm' | 'md' | 'lg' = 'md';
  
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };
  
  function getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  
  // Generate consistent color from name
  function getColor(name: string): string {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-green-500 to-green-600',
      'from-orange-500 to-orange-600',
      'from-teal-500 to-teal-600',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
</script>

{#if src}
  <img 
    {src} 
    alt={name}
    class="{sizes[size]} rounded-full object-cover"
  />
{:else}
  <div 
    class="{sizes[size]} rounded-full bg-gradient-to-br {getColor(name)} flex items-center justify-center text-white font-medium"
  >
    {getInitials(name)}
  </div>
{/if}
