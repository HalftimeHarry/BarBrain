<script lang="ts">
  import { page } from '$app/stores';
  import { buildCocktailImageCandidates } from '$lib/cocktails/image-map';
  import { pickMeUps } from '$lib/cocktails/catalog';

  type CocktailDbView = {
    id: string;
    slug: string;
    name: string;
    category: string;
    imageUrl: string;
  };

  type CocktailListItem = (typeof pickMeUps)[number] & {
    imageCandidates: string[];
  };

  export let data: {
    cocktailsFromDb: CocktailDbView[];
    loadError: string;
  };

  let filterQuery = '';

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

  function recordForItem(item: (typeof pickMeUps)[number]) {
    return data.cocktailsFromDb.find((record) =>
      record.slug === item.slug || normalizeValue(record.name) === normalizeValue(item.name)
    );
  }

  $: cocktailItems = pickMeUps.map((item): CocktailListItem => {
    const dbRecord = recordForItem(item);
    const fallbackCandidates = buildCocktailImageCandidates({ id: item.slug, name: item.name });
    return {
      ...item,
      imageCandidates: dbRecord?.imageUrl ? [dbRecord.imageUrl, ...fallbackCandidates] : fallbackCandidates
    };
  });

  $: normalizedFilter = filterQuery.trim().toLowerCase();
  $: filteredCocktailItems = normalizedFilter
    ? cocktailItems.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedFilter) ||
          item.profile.toLowerCase().includes(normalizedFilter) ||
          item.service.toLowerCase().includes(normalizedFilter)
      )
    : cocktailItems;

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
  <title>Cocktails - Pick Me Ups - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Cocktail DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-2 sm:space-y-3">
      <nav aria-label="Breadcrumb" class={`text-sm ${activeView === 'quick' ? 'text-emerald-50/90' : 'text-stone-300'}`}>
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li>
            <a href={withView('/cocktails')} class="transition hover:text-white">Cocktails</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class={`font-medium ${activeView === 'quick' ? 'text-emerald-100' : 'text-amber-100'}`} aria-current="page">Pick Me Ups</li>
        </ol>
      </nav>
      <h1 class="text-xl font-semibold tracking-tight text-white sm:text-3xl">Pick Me Ups</h1>
      <p class={`max-w-3xl text-sm leading-5 ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'} sm:text-base sm:leading-7`}>Coffee-forward and savory pick-me-up cocktail options.</p>
      <label class="block max-w-md" for="pick-me-ups-filter">
        <input
          id="pick-me-ups-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter pick me ups..."
          aria-label="Filter pick me ups"
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3">
      {#if filteredCocktailItems.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No pick-me-up cocktails match that filter.
        </p>
      {/if}

      {#each filteredCocktailItems as item}
        <a
          href={withView(`/cocktails/pick-me-ups/${item.slug}`)}
          class={`group rounded-xl border p-2 transition hover:-translate-y-0.5 sm:rounded-[1.5rem] sm:p-4 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <img
            src={item.imageCandidates[0] ?? fallbackImage}
            alt={item.name}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, item.imageCandidates)}
            class="h-20 w-full rounded-lg object-cover sm:h-28 sm:rounded-xl"
          />
          <div class="mt-2 space-y-1 sm:mt-3">
            <p class="text-sm font-semibold leading-tight sm:text-base">{item.name}</p>
            <p class={`text-[0.65rem] uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Pick Me Ups</p>
            <p class={`hidden text-sm sm:block ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-200'}`}>{item.profile}</p>
            <p class={`text-[0.65rem] uppercase tracking-[0.16em] sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open recipe</p>
          </div>
        </a>
      {/each}
    </div>
  </div>
</section>
