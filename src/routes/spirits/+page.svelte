<script lang="ts">
  import { page } from '$app/stores';

  type SpiritView = {
    id: string;
    name: string;
    brand: string;
    category: string;
    proof: number | null;
    notes: string;
    tags: string[];
    imageUrl: string;
  };

  export let data: {
    spirits: SpiritView[];
    categories: string[];
    loadError: string;
  };

  const focusCategories = ['Bourbon', 'Tequila', 'Gin', 'Rum'];
  let viewMode: 'grid' | 'list' = 'grid';

  function slug(value: string) {
    return value.trim().toLowerCase().replace(/\s+/g, '-');
  }

  function activeCategoryFromHash() {
    const hash = $page.url.hash.replace(/^#/, '').trim();
    if (!hash) return '';

    const match = focusCategories.find((category) => slug(category) === hash);
    return match ?? '';
  }

  function categorySpirits(category: string) {
    const target = category.trim().toLowerCase();
    return data.spirits.filter((item) => item.category.trim().toLowerCase() === target);
  }

  $: activeCategory = activeCategoryFromHash();
  $: visibleCategories = activeCategory ? focusCategories.filter((category) => category === activeCategory) : focusCategories;
</script>

<svelte:head>
  <title>Spirits - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-6xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Unable to load spirits: {data.loadError}
      </p>
    {/if}

    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div class="text-sm text-stone-300">
        {#if activeCategory}
          Showing {activeCategory}
        {:else}
          Spirits catalog
        {/if}
      </div>
      <div class="inline-flex items-center rounded-full border border-white/10 bg-black/20 p-1">
        <button
          type="button"
          class={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'grid'
            ? 'bg-amber-300/20 text-amber-100'
            : 'text-stone-300 hover:text-white'}`}
          on:click={() => (viewMode = 'grid')}
        >
          Grid
        </button>
        <button
          type="button"
          class={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'list'
            ? 'bg-amber-300/20 text-amber-100'
            : 'text-stone-300 hover:text-white'}`}
          on:click={() => (viewMode = 'list')}
        >
          List
        </button>
      </div>
    </div>

    <div class="grid gap-2 sm:grid-cols-5">
      <a
        href="#"
        class={`rounded-[1.5rem] border px-4 py-4 text-center transition ${activeCategory === '' ? 'border-emerald-400/40 bg-emerald-300/10 text-white' : 'border-white/10 bg-white/5 text-stone-300 hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10 hover:text-white'}`}
      >
        All
      </a>
      {#each focusCategories as category}
        <a
          href={`#${slug(category)}`}
          class={`rounded-[1.5rem] border px-4 py-4 text-center transition ${activeCategory === category ? 'border-emerald-400/40 bg-emerald-300/10 text-white' : 'border-white/10 bg-white/5 text-stone-300 hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10 hover:text-white'}`}
        >
          {category}
        </a>
      {/each}
    </div>

    {#if activeCategory}
      <div class="rounded-2xl border border-emerald-400/30 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
        Showing {activeCategory} only
      </div>
    {/if}

    <div class="grid gap-4 lg:grid-cols-2">
      {#each visibleCategories as category}
        {@const spirits = categorySpirits(category)}
        <section id={slug(category)} class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white">{category}</h2>
            <p class="text-xs uppercase tracking-[0.2em] text-stone-400">{spirits.length} bottles</p>
          </div>

          {#if spirits.length === 0}
            <p class="text-sm text-stone-400">No bottles imported yet.</p>
          {:else}
            <div class={viewMode === 'grid' ? 'grid gap-3 sm:grid-cols-2' : 'space-y-2'}>
              {#each spirits as spirit}
                <div class={viewMode === 'grid' ? 'overflow-hidden rounded-xl border border-white/10 bg-black/20' : 'rounded-xl border border-white/10 bg-black/20 px-3 py-2'}>
                  {#if spirit.imageUrl}
                    <img
                      src={spirit.imageUrl}
                      alt={`${spirit.name} bottle`}
                      loading="lazy"
                      class={viewMode === 'grid' ? 'h-36 w-full object-cover' : 'mb-2 h-16 w-16 rounded-lg object-cover'}
                    />
                  {/if}

                  <div class={viewMode === 'grid' ? 'px-3 py-2' : ''}>
                    <p class="text-sm font-medium text-white">{spirit.name}</p>
                    <p class="text-xs text-stone-400">
                      {spirit.brand || 'Unknown brand'}
                      {#if spirit.proof !== null}
                        · {spirit.proof} proof
                      {/if}
                    </p>
                  </div>
                </div>
              {/each}
            </div>
          {/if}
        </section>
      {/each}
    </div>
  </div>
</section>
