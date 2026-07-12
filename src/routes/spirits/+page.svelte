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
  let expandedSpiritIds: string[] = [];
  let imageModalSpirit: SpiritView | null = null;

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

  function toggleDetails(spiritId: string) {
    expandedSpiritIds = expandedSpiritIds.includes(spiritId)
      ? expandedSpiritIds.filter((id) => id !== spiritId)
      : [...expandedSpiritIds, spiritId];
  }

  function openImageModal(spirit: SpiritView) {
    imageModalSpirit = spirit;
  }

  function closeImageModal() {
    imageModalSpirit = null;
  }

  function onWindowKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && imageModalSpirit) {
      closeImageModal();
    }
  }

  $: activeCategory = activeCategoryFromHash();
  $: visibleCategories = activeCategory ? focusCategories.filter((category) => category === activeCategory) : focusCategories;
</script>

<svelte:head>
  <title>Spirits - BarBrain</title>
</svelte:head>

<svelte:window on:keydown={onWindowKeydown} />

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

    {#if !activeCategory}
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
    {/if}

    {#if activeCategory}
      <div class="rounded-2xl border border-emerald-400/30 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-100">
        Showing {activeCategory} only.
        <a href="#" class="ml-2 underline decoration-emerald-200/60 underline-offset-2 hover:text-white">
          Show all categories
        </a>
      </div>
    {/if}

    <div class={`grid gap-4 ${activeCategory ? 'grid-cols-1' : 'lg:grid-cols-2'}`}>
      {#each visibleCategories as category}
        {@const spirits = categorySpirits(category)}
        <section id={slug(category)} class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white">{category}</h2>
            <div class="flex items-center gap-2">
              <p class="text-xs uppercase tracking-[0.2em] text-stone-400">{spirits.length} bottles</p>
              <a
                href={`/admin/import?focus=spirits&action=new&category=${encodeURIComponent(category)}`}
                class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-300/15 text-emerald-100 transition hover:bg-emerald-300/25 hover:text-white"
                aria-label={`Create new spirit in ${category}`}
                title={`Create new spirit in ${category}`}
              >
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" class="h-4 w-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10 4v12" />
                  <path d="M4 10h12" />
                </svg>
              </a>
            </div>
          </div>

          {#if spirits.length === 0}
            <p class="text-sm text-stone-400">No bottles imported yet.</p>
          {:else}
            <div class={viewMode === 'grid' ? `grid gap-3 sm:grid-cols-2 ${activeCategory ? 'lg:grid-cols-3 xl:grid-cols-4' : 'xl:grid-cols-3'}` : 'space-y-2'}>
              {#each spirits as spirit}
                <div class={viewMode === 'grid' ? 'overflow-hidden rounded-xl border border-white/10 bg-black/20' : 'rounded-xl border border-white/10 bg-black/20 px-3 py-2'}>
                  {#if spirit.imageUrl}
                    <button
                      type="button"
                      class={viewMode === 'grid' ? 'block w-full' : 'mb-2 block w-fit'}
                      on:click={() => openImageModal(spirit)}
                      aria-label={`Open larger image for ${spirit.name}`}
                      title={`View larger image for ${spirit.name}`}
                    >
                      <img
                        src={spirit.imageUrl}
                        alt={`${spirit.name} bottle`}
                        loading="lazy"
                        class={viewMode === 'grid' ? 'h-36 w-full object-cover' : 'h-16 w-16 rounded-lg object-cover'}
                      />
                    </button>
                  {/if}

                  <div class={viewMode === 'grid' ? 'px-3 py-2' : ''}>
                    <p class="text-sm font-medium text-white">{spirit.name}</p>
                    <div class="mt-1 flex items-center justify-between gap-2">
                      <p class="text-xs text-stone-400">
                        {spirit.brand || 'Unknown brand'}
                        {#if spirit.proof !== null}
                          · {spirit.proof} proof
                        {/if}
                      </p>
                      <div class="flex items-center gap-1.5">
                        <a
                          href={`/admin/import?focus=spirits&action=edit&id=${encodeURIComponent(spirit.id)}`}
                          class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/35 text-stone-300 transition hover:border-amber-300/40 hover:bg-amber-300/20 hover:text-white"
                          aria-label={`Edit ${spirit.name}`}
                          title={`Edit ${spirit.name}`}
                        >
                          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" class="h-4 w-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M3 14.5V17h2.5L15.8 6.7l-2.5-2.5L3 14.5z" />
                            <path d="M12.8 4.2l2.5 2.5" />
                          </svg>
                        </a>
                        <button
                          type="button"
                          class="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/35 text-stone-300 transition hover:border-amber-300/40 hover:bg-amber-300/20 hover:text-white"
                          on:click={() => toggleDetails(spirit.id)}
                          aria-label={`Show details for ${spirit.name}`}
                          aria-expanded={expandedSpiritIds.includes(spirit.id)}
                          title={`Show details for ${spirit.name}`}
                        >
                          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" class="h-4 w-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="10" cy="10" r="7" />
                            <path d="M10 8v5" />
                            <circle cx="10" cy="5.8" r="0.6" fill="currentColor" stroke="none" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {#if expandedSpiritIds.includes(spirit.id)}
                      <div class="mt-2 rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-stone-300">
                        <p><span class="text-stone-400">Category:</span> {spirit.category}</p>
                        <p><span class="text-stone-400">Record ID:</span> {spirit.id}</p>
                        <p><span class="text-stone-400">Notes:</span> {spirit.notes || 'No notes'}</p>
                        <p>
                          <span class="text-stone-400">Tags:</span>
                          {spirit.tags.length ? spirit.tags.join(', ') : 'No tags'}
                        </p>
                      </div>
                    {/if}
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

{#if imageModalSpirit}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6"
    role="dialog"
    aria-modal="true"
    aria-label={`${imageModalSpirit.name} image preview`}
    on:click={closeImageModal}
  >
    <div class="relative w-full max-w-5xl" on:click|stopPropagation>
      <button
        type="button"
        class="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-stone-100 transition hover:bg-black/75"
        on:click={closeImageModal}
        aria-label="Close image preview"
        title="Close"
      >
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" class="h-4 w-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M5 5l10 10" />
          <path d="M15 5L5 15" />
        </svg>
      </button>

      <img
        src={imageModalSpirit.imageUrl}
        alt={`${imageModalSpirit.name} bottle enlarged`}
        class="max-h-[82vh] w-full rounded-2xl border border-white/15 bg-black/40 object-contain"
      />
      <div class="mt-3 rounded-2xl border border-white/10 bg-black/35 p-4 text-sm text-stone-200">
        <p class="text-base font-semibold text-white">{imageModalSpirit.name}</p>
        <div class="mt-2 grid gap-2 sm:grid-cols-2">
          <p><span class="text-stone-400">Brand:</span> {imageModalSpirit.brand || 'Unknown brand'}</p>
          <p>
            <span class="text-stone-400">Proof:</span>
            {imageModalSpirit.proof !== null ? imageModalSpirit.proof : 'Not listed'}
          </p>
          <p><span class="text-stone-400">Category:</span> {imageModalSpirit.category}</p>
          <p>
            <span class="text-stone-400">Tags:</span>
            {imageModalSpirit.tags.length ? imageModalSpirit.tags.join(', ') : 'No tags'}
          </p>
        </div>
        <p class="mt-3 text-sm">
          <span class="text-stone-400">Notes:</span>
          {imageModalSpirit.notes || 'No notes available.'}
        </p>
      </div>
    </div>
  </div>
{/if}
