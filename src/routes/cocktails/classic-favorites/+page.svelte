<script lang="ts">
  import { page } from '$app/stores';
  import { buildCocktailImageCandidates } from '$lib/cocktails/image-map';
  import { classicFavorites } from '$lib/cocktails/catalog';

  type CocktailDbView = {
    id: string;
    slug: string;
    name: string;
    category: string;
    imageUrl: string;
  };

  type CocktailListItem = (typeof classicFavorites)[number] & {
    imageCandidates: string[];
  };

  export let data: {
    cocktailsFromDb: CocktailDbView[];
    loadError: string;
  };

  type ViewMode = 'grid' | 'list';
  let viewMode: ViewMode = 'grid';

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#3b1604"/><stop offset="100%" stop-color="#111114"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#fff7ed" fill-opacity="0.9">Cocktail Image Pending</text></svg>`
  )}`;

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }

  function normalizeValue(value: string) {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function recordForItem(item: (typeof classicFavorites)[number]) {
    return data.cocktailsFromDb.find((record) =>
      record.slug === item.slug || normalizeValue(record.name) === normalizeValue(item.name)
    );
  }

  $: cocktailItems = classicFavorites.map((item): CocktailListItem => {
    const dbRecord = recordForItem(item);
    const fallbackCandidates = buildCocktailImageCandidates({ id: item.slug, name: item.name });
    return {
      ...item,
      imageCandidates: dbRecord?.imageUrl ? [dbRecord.imageUrl, ...fallbackCandidates] : fallbackCandidates
    };
  });

  function handleImageError(event: Event, candidates: string[]) {
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;

    const currentIndex = Number(img.dataset.imageIndex ?? '0');
    const nextIndex = currentIndex + 1;

    if (nextIndex < candidates.length) {
      img.dataset.imageIndex = String(nextIndex);
      img.src = candidates[nextIndex];
      return;
    }

    if (img.src !== fallbackImage) img.src = fallbackImage;
  }

</script>

<svelte:head>
  <title>Cocktails - Classic Favorites - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Cocktail DB fallback active: {data.loadError}
      </p>
    {/if}

    <a
      href={withView('/cocktails')}
      class={`inline-flex items-center gap-2 text-sm ${activeView === 'quick' ? 'text-emerald-100 hover:text-emerald-50' : 'text-stone-300 hover:text-white'}`}
    >
      <span aria-hidden="true">←</span>
      Back to Cocktails
    </a>

    <div class="space-y-3">
      <p class={`text-sm uppercase tracking-[0.35em] ${activeView === 'quick' ? 'text-emerald-100/85' : 'text-amber-200/70'}`}>Cocktails</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Classic Favorites</h1>
      <p class={`max-w-3xl text-base leading-7 ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>Classic American bar standards from the Guild list.</p>
    </div>

    <div class="flex items-center justify-end">
      <div class="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/25 p-1" role="group" aria-label="Display mode">
        <button
          type="button"
          aria-label="Grid view"
          aria-pressed={viewMode === 'grid'}
          on:click={() => (viewMode = 'grid')}
          class={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${viewMode === 'grid' ? 'border-emerald-200/70 bg-emerald-400/20 text-emerald-50' : 'border-transparent text-stone-300 hover:bg-white/10 hover:text-white'}`}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <rect x="3" y="3" width="5" height="5" rx="0.8"></rect>
            <rect x="12" y="3" width="5" height="5" rx="0.8"></rect>
            <rect x="3" y="12" width="5" height="5" rx="0.8"></rect>
            <rect x="12" y="12" width="5" height="5" rx="0.8"></rect>
          </svg>
        </button>
        <button
          type="button"
          aria-label="List view"
          aria-pressed={viewMode === 'list'}
          on:click={() => (viewMode = 'list')}
          class={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${viewMode === 'list' ? 'border-emerald-200/70 bg-emerald-400/20 text-emerald-50' : 'border-transparent text-stone-300 hover:bg-white/10 hover:text-white'}`}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" class="h-4 w-4" aria-hidden="true">
            <line x1="4" y1="5" x2="16" y2="5"></line>
            <line x1="4" y1="10" x2="16" y2="10"></line>
            <line x1="4" y1="15" x2="16" y2="15"></line>
          </svg>
        </button>
      </div>
    </div>

    <div class={`gap-3 ${viewMode === 'grid' ? 'grid sm:grid-cols-2' : 'flex flex-col'}`}>
      {#each cocktailItems as item}
        <a
          href={withView(`/cocktails/classic-favorites/${item.slug}`)}
          class={`group rounded-[1.5rem] border p-4 transition hover:-translate-y-0.5 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <img
            src={item.imageCandidates[0] ?? fallbackImage}
            alt={item.name}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, item.imageCandidates)}
            class={`${viewMode === 'grid' ? 'h-28 w-full' : 'h-14 w-14'} rounded-xl object-cover`}
          />
          <p>{item.name}</p>
          <p class={`mt-2 text-xs uppercase tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open recipe</p>
        </a>
      {/each}
    </div>
  </div>
</section>
