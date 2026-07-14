<script lang="ts">
  import { page } from '$app/stores';
  import { beerSeed } from '$lib/seed/beer';
  import { buildBeerImageCandidates } from '$lib/beer/image-map';

  type BeerDbView = {
    id: string;
    slug: string;
    name: string;
    brewery: string;
    style: string;
    imageUrl: string;
  };

  export let data: {
    beerFromDb: BeerDbView[];
    loadError: string;
  };

  let filterQuery = '';

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#102629"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#f8fafc" fill-opacity="0.88">Beer Image Pending</text></svg>`
  )}`;

  type BeerListItem = {
    id: string;
    name: string;
    brewery: string;
    style: string;
    price: number | null;
    imageCandidates: string[];
  };

  function createBeerListItem(record: (typeof beerSeed)[number]): BeerListItem {
    const slug = record.id.replace(/^beer-/, '');
    const dbBeer = data.beerFromDb.find((item) => item.slug === slug);
    const imageCandidates = buildBeerImageCandidates({ id: record.id, name: record.name });

    return {
      id: record.id,
      name: dbBeer?.name || record.name,
      brewery: dbBeer?.brewery || '',
      style: dbBeer?.style || record.category,
      price: typeof record.price === 'number' ? record.price : null,
      imageCandidates: dbBeer?.imageUrl ? [dbBeer.imageUrl, ...imageCandidates] : imageCandidates
    };
  }

  $: activeView = $page.url.searchParams.get('view');
  $: beers = beerSeed.map(createBeerListItem);

  function normalizeSearchValue(value: string) {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function sortWeight(item: BeerListItem, query: string) {
    if (!query) return 0;

    const name = normalizeSearchValue(item.name);
    const style = normalizeSearchValue(item.style);
    const brewery = normalizeSearchValue(item.brewery);

    if (name === query) return 0;
    if (name.startsWith(query)) return 1;
    if (style.startsWith(query)) return 2;
    if (brewery.startsWith(query)) return 3;
    return 4;
  }

  $: normalizedQuery = normalizeSearchValue(filterQuery);
  $: filteredBeers = beers
    .filter((beer) => {
      if (!normalizedQuery) return true;
      const searchable = [beer.name, beer.style, beer.brewery].map(normalizeSearchValue).join(' ');
      return searchable.includes(normalizedQuery);
    })
    .sort((a, b) => {
      const weightA = sortWeight(a, normalizedQuery);
      const weightB = sortWeight(b, normalizedQuery);
      if (weightA !== weightB) return weightA - weightB;
      return a.name.localeCompare(b.name);
    });

  function formatPrice(value: number | null) {
    return value === null ? '-' : `$${value}`;
  }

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
  <title>Beer - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Beer DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-2 sm:space-y-3">
      <nav aria-label="Breadcrumb" class="text-sm text-stone-300">
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-amber-100" aria-current="page">Beer</li>
        </ol>
      </nav>
      <h1 class="text-xl font-semibold tracking-tight text-white sm:text-3xl">Selection</h1>
      <p class="max-w-3xl text-sm leading-5 text-stone-300 sm:text-base sm:leading-7">Fast beer lookup for service with style, brewery, and price.</p>
      <label class="block max-w-md" for="beer-filter">
        <input
          id="beer-filter"
        type="search"
          bind:value={filterQuery}
          placeholder="Filter beer..."
          aria-label="Filter beer"
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:gap-3">
      {#if filteredBeers.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No beers match that filter.
        </p>
      {/if}

      {#each filteredBeers as beer}
        <article class={`overflow-hidden rounded-xl border p-2 sm:rounded-[1.5rem] sm:p-4 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50' : 'border-white/10 bg-white/5 text-white'}`}>
          <img
            src={beer.imageCandidates[0] ?? fallbackImage}
            alt={beer.name}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, beer.imageCandidates)}
            class="h-20 w-full rounded-lg object-cover sm:h-28 sm:rounded-xl"
          />
          <div class="mt-2 space-y-1 sm:mt-3">
            <p class="text-sm font-semibold leading-tight sm:text-base">{beer.name}</p>
            <p class={`text-[0.65rem] uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90' : 'text-stone-400'}`}>{beer.style}</p>
            {#if beer.brewery && beer.brewery.toLowerCase() !== beer.style.toLowerCase()}
              <p class={`hidden text-sm sm:block ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>{beer.brewery}</p>
            {/if}
            <p class={`inline-flex rounded-lg border px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] sm:text-xs ${activeView === 'quick' ? 'border-emerald-200/35 bg-emerald-950/70 text-emerald-50' : 'border-white/15 bg-black/20 text-white'}`}>{formatPrice(beer.price)}</p>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
