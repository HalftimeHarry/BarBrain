<script lang="ts">
  import { page } from '$app/stores';

  const dessertSections = [
    { label: 'Flourless Chocolate Cake', id: 'flourless-chocolate-cake', description: 'Signature chocolate dessert.' },
    { label: 'Cakes', id: 'cakes', description: 'Layered and plated cake selections.' },
    { label: 'Pastries', id: 'pastries', description: 'Quick-service pastry options.' },
    { label: 'Dessert Cocktails', id: 'dessert-cocktails', description: 'Sweet cocktail pairings.' },
    { label: 'Seasonal', id: 'seasonal', description: 'Rotating seasonal specials.' },
    { label: 'Exotic', id: 'exotic', description: 'Unique global-style desserts.' }
  ];

  let filterQuery = '';

  $: activeView = $page.url.searchParams.get('view');
  $: normalizedFilter = filterQuery.trim().toLowerCase();
  $: filteredSections = normalizedFilter
    ? dessertSections.filter(
        (section) =>
          section.label.toLowerCase().includes(normalizedFilter) ||
          section.description.toLowerCase().includes(normalizedFilter)
      )
    : dessertSections;

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }
</script>

<svelte:head>
  <title>Desserts - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    <div class="space-y-2 sm:space-y-3">
      <div class="flex items-center gap-3">
        <p class={`text-sm uppercase tracking-[0.35em] ${activeView === 'quick' ? 'text-emerald-100/85' : 'text-amber-200/70'}`}>Desserts</p>
        <h1 class="text-xl font-semibold tracking-tight text-white sm:text-3xl">Categories</h1>
      </div>
      <p class={`max-w-3xl text-sm leading-5 ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'} sm:text-base sm:leading-7`}>Pastries, cakes, and sweet pairings organized for quick service lookup.</p>
      <label class="block max-w-md" for="dessert-category-filter">
        <input
          id="dessert-category-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter dessert categories..."
          aria-label="Filter dessert categories"
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:gap-3">
      {#if filteredSections.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No dessert categories match that filter.
        </p>
      {/if}

      {#each filteredSections as section}
        <a
          href={withView(`/desserts/${section.id}`)}
          class={`group rounded-xl border p-2 transition hover:-translate-y-0.5 sm:rounded-[1.5rem] sm:p-4 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/45 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <p class="text-sm font-medium leading-tight sm:text-base">{section.label}</p>
          <p class={`mt-1 hidden text-sm sm:block ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>{section.description}</p>
          <p class={`mt-1 text-[0.65rem] uppercase tracking-[0.16em] sm:mt-2 sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open category</p>
        </a>
      {/each}
    </div>
  </div>
</section>
