<script lang="ts">
  import '../app.css';

  const navigation = [
    { href: '/', label: 'Home' },
    { href: '/library', label: 'Library' },
    { href: '/inventory', label: 'Inventory' },
    { href: '/admin/import', label: 'Import' }
  ];
</script>

<svelte:head>
  <title>BarBrain</title>
  <meta
    name="description"
    content="BarBrain is a bartender reference platform for spirits, cocktails, food, and inventory workflows."
  />
</svelte:head>

<div class="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(196,142,55,0.16),_transparent_32%),linear-gradient(180deg,_#070708_0%,_#0d0d11_40%,_#111114_100%)] text-stone-100">
  <header class="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
    <a href="/" class="flex items-center gap-3">
      <div class="grid h-11 w-11 overflow-hidden rounded-2xl border border-amber-400/30 bg-[#0c0c0f] shadow-[0_0_30px_rgba(245,158,11,0.2)]">
        <img
          src="/images/assests/Bar%20Brain.png"
          alt="BarBrain logo"
          class="h-full w-full object-cover"
        />
      </div>
      <div>
        <p class="text-sm uppercase tracking-[0.3em] text-amber-200/70">BarBrain</p>
        <p class="text-xs text-stone-400">Bartender reference system</p>
      </div>
    </a>

    <nav class="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur">
      {#each navigation as item}
        <a
          href={item.href}
          class="rounded-full px-4 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </header>

  <main class="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
    <slot />
  </main>
</div>
