<script lang="ts">
  import { page } from '$app/stores';
  import { wineSeed } from '$lib/seed/wine';
  import { buildWineImageCandidates } from '$lib/wine/image-map';

  type WineDbView = {
    id: string;
    slug: string;
    name: string;
    producer: string;
    varietal: string;
    region: string;
    vintage: number | null;
    imageUrl: string;
  };

  export let data: {
    wineFromDb: WineDbView[];
    loadError: string;
  };
  let filterQuery = '';
  let lastAppliedQueryParam = '';

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#2b0c1f"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><g fill="none" stroke="#fbbf24" stroke-opacity="0.5" stroke-width="8"><path d="M315 72h10"/><path d="M300 85h40"/><path d="M307 95h26v78l-8 32v94h20v14h-50v-14h20v-94l-8-32z"/></g><text x="50%" y="78%" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#f8fafc" fill-opacity="0.85">Wine Image Pending</text></svg>`
  )}`;

  type WineListItem = {
    id: string;
    slug: string;
    name: string;
    varietal: string;
    region: string;
    vintage: string;
    producer: string;
    glassPrice: number | null;
    bottlePrice: number | null;
    imageCandidates: string[];
  };

  function extractPrice(tags: string[], prefix: 'glass-' | 'bottle-') {
    const tag = tags.find((item) => item.startsWith(prefix));
    if (!tag) return null;
    const value = Number(tag.slice(prefix.length));
    return Number.isFinite(value) ? value : null;
  }

  function createWineListItem(record: (typeof wineSeed)[number]): WineListItem {
    const slug = record.id.replace(/^wine-/, '');
    const dbWine = data.wineFromDb.find((item) => item.slug === slug);
    const vintageMatch = record.name.match(/\b(19|20)\d{2}\b/);
    const seedVintage = vintageMatch?.[0] ?? 'NV';
    const seedProducer = record.name.split(/[\u2013-]/)[0]?.trim() ?? record.name;
    const imageCandidates = buildWineImageCandidates({ id: record.id, name: record.name });

    return {
      id: record.id,
      slug,
      name: dbWine?.name || record.name,
      varietal: dbWine?.varietal || record.category,
      region: dbWine?.region || record.notes || 'Region pending',
      vintage: dbWine?.vintage ? String(dbWine.vintage) : seedVintage,
      producer: dbWine?.producer || seedProducer,
      glassPrice: extractPrice(record.tags, 'glass-'),
      bottlePrice: extractPrice(record.tags, 'bottle-'),
      imageCandidates: dbWine?.imageUrl ? [dbWine.imageUrl, ...imageCandidates] : imageCandidates
    };
  }

  $: activeView = $page.url.searchParams.get('view');
  $: filterQueryParam = ($page.url.searchParams.get('q') ?? '').trim();
  $: if (filterQueryParam !== lastAppliedQueryParam) {
    filterQuery = filterQueryParam;
    lastAppliedQueryParam = filterQueryParam;
  }
  $: wines = wineSeed.map(createWineListItem);
  $: effectiveFilterQuery = filterQueryParam || filterQuery;
  $: normalizedFilter = effectiveFilterQuery.trim().toLowerCase();
  $: filteredWines = normalizedFilter
    ? wines.filter(
        (wine) =>
          wine.name.toLowerCase().includes(normalizedFilter) ||
          wine.varietal.toLowerCase().includes(normalizedFilter) ||
          wine.region.toLowerCase().includes(normalizedFilter) ||
          wine.producer.toLowerCase().includes(normalizedFilter)
      )
    : wines;

  function formatPrice(value: number | null) {
    return value === null ? '-' : `$${value}`;
  }

  function handleImageError(event: Event, wine: WineListItem) {
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;

    const candidates = wine.imageCandidates;
    const currentIndex = Number(img.dataset.imageIndex ?? '0');
    const nextIndex = currentIndex + 1;

    if (nextIndex < candidates.length) {
      img.dataset.imageIndex = String(nextIndex);
      img.src = candidates[nextIndex];
      return;
    }

    if (img.src !== fallbackImage) {
      img.src = fallbackImage;
    }
  }
</script>

<svelte:head>
  <title>Wine - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Wine DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-2 sm:space-y-3">
      <div class="flex items-center gap-3">
        <p class={`text-sm uppercase tracking-[0.35em] ${activeView === 'quick' ? 'text-emerald-100/85' : 'text-amber-200/70'}`}>Wine</p>
        <h1 class="text-xl font-semibold tracking-tight text-white sm:text-3xl">Selection</h1>
      </div>
      <p class={`max-w-3xl text-sm leading-5 ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'} sm:text-base sm:leading-7`}>Fast lookup by varietal, region, producer, and service pricing.</p>
      <label class="block max-w-md" for="wine-filter">
        <input
          id="wine-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter wine..."
          aria-label="Filter wine"
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:gap-3">
      {#if filteredWines.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No wines match that filter.
        </p>
      {/if}

      {#each filteredWines as wine}
        <article class={`overflow-hidden rounded-xl border p-2 sm:rounded-[1.5rem] sm:p-4 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50' : 'border-white/10 bg-white/5 text-white'}`}>
          <img
            src={wine.imageCandidates[0] ?? fallbackImage}
            alt={wine.name}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, wine)}
            class="h-20 w-full rounded-lg object-cover sm:h-28 sm:rounded-xl"
          />

          <div class="mt-2 space-y-1 sm:mt-3">
            <p class="text-sm font-semibold leading-tight sm:text-base">{wine.name}</p>
            <p class={`text-[0.65rem] uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90' : 'text-stone-400'}`}>{wine.varietal}</p>
            <p class={`hidden text-sm sm:block ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>{wine.region}</p>
            <p class={`hidden text-sm sm:block ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>{wine.producer}</p>

            <div class="grid grid-cols-2 gap-1 sm:gap-2">
              <div class={`rounded-lg border px-2 py-1 sm:rounded-xl sm:px-3 sm:py-2 ${activeView === 'quick' ? 'border-emerald-200/35 bg-emerald-950/70' : 'border-white/10 bg-black/20'}`}>
                <p class="text-[0.62rem] uppercase tracking-[0.16em] text-stone-400 sm:text-[0.65rem] sm:tracking-[0.2em]">Glass</p>
                <p class="mt-0.5 text-[0.72rem] font-medium text-white sm:mt-1 sm:text-sm">{formatPrice(wine.glassPrice)}</p>
              </div>
              <div class={`rounded-lg border px-2 py-1 sm:rounded-xl sm:px-3 sm:py-2 ${activeView === 'quick' ? 'border-emerald-200/35 bg-emerald-950/70' : 'border-white/10 bg-black/20'}`}>
                <p class="text-[0.62rem] uppercase tracking-[0.16em] text-stone-400 sm:text-[0.65rem] sm:tracking-[0.2em]">Bottle</p>
                <p class="mt-0.5 text-[0.72rem] font-medium text-white sm:mt-1 sm:text-sm">{formatPrice(wine.bottlePrice)}</p>
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
