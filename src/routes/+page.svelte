<script lang="ts">
  const categories = [
    { href: '/spirits', icon: '🥃', label: 'Spirits' },
    { href: '/cocktails', icon: '🍸', label: 'Cocktails' },
    { href: '/beer', icon: '🍺', label: 'Beer' },
    { href: '/wine', icon: '🍷', label: 'Wine' },
    { href: '/food', icon: '🍽', label: 'Food' },
    { href: '/desserts', icon: '🍰', label: 'Desserts' },
    { href: '/library', icon: '⭐', label: 'Favorites' },
    { href: '/admin/import', icon: '📥', label: 'Import Data' }
  ];
</script>

<section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl flex-col justify-center py-8 sm:py-12">
  <div class="rounded-[2.5rem] border border-white/10 bg-black/30 p-5 shadow-2xl shadow-black/40 backdrop-blur sm:p-8">
    <div class="text-center">
      <p class="text-sm uppercase tracking-[0.45em] text-amber-200/70">BarBrain</p>
      <h1 class="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Visual Bartender Reference</h1>
    </div>

    <div class="mt-8 rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-4 shadow-inner shadow-black/20">
      <label class="sr-only" for="search-everything">Search Everything</label>
      <input
        id="search-everything"
        type="search"
        inputmode="search"
        placeholder="Search Everything..."
        class="w-full bg-transparent text-base text-white outline-none placeholder:text-stone-400"
      />
    </div>

    <div class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {#each categories as category}
        <a
          href={category.href}
          class="group rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10"
        >
          <div class="text-2xl">{category.icon}</div>
          <div class="mt-3 text-sm font-medium text-white">{category.label}</div>
        </a>
      {/each}
    </div>
  </div>
</section>
