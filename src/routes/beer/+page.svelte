<script lang="ts">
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

  let searchQuery = '';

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

  $: normalizedQuery = normalizeSearchValue(searchQuery);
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

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Beer DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-3 sm:p-4">
      <label for="beer-search" class="text-xs uppercase tracking-[0.25em] text-stone-400">Search beer list</label>
      <input
        id="beer-search"
        type="search"
        bind:value={searchQuery}
        placeholder="Search name, style, brewery..."
        class="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none placeholder:text-stone-500"
      />
      <p class="mt-2 text-xs uppercase tracking-[0.2em] text-stone-400">{filteredBeers.length} results</p>
    </div>

    <div class="flex flex-col gap-3">
      {#if filteredBeers.length === 0}
        <p class="rounded-[1.5rem] border border-white/10 bg-white/5 px-4 py-5 text-sm text-stone-300">
          No beers matched "{searchQuery.trim()}".
        </p>
      {/if}

      {#each filteredBeers as beer}
        <article class="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 text-white">
          <div class="flex items-stretch">
            <img
              src={beer.imageCandidates[0] ?? fallbackImage}
              alt={beer.name}
              loading="lazy"
              data-image-index="0"
              on:error={(event) => handleImageError(event, beer.imageCandidates)}
              class="h-auto w-32 min-w-32 object-cover sm:w-40 sm:min-w-40"
            />

            <div class="p-4">
              <p class="text-base font-medium">{beer.name}</p>
              <p class="mt-1 text-xs uppercase tracking-[0.2em] text-stone-400">{beer.style}</p>
              {#if beer.brewery && beer.brewery.toLowerCase() !== beer.style.toLowerCase()}
                <p class="mt-2 text-sm text-stone-300">{beer.brewery}</p>
              {/if}

              <div class="mt-4 inline-flex rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                <p class="text-sm font-medium text-white">{formatPrice(beer.price)}</p>
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
