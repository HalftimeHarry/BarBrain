<script lang="ts">
  import { page } from '$app/stores';
  import { buildCocktailImageCandidates } from '$lib/cocktails/image-map';

  type CocktailDbView = {
    id: string;
    slug: string;
    name: string;
    category: string;
    imageUrl: string;
  };

  export let data: {
    cocktailsFromDb: CocktailDbView[];
    loadError: string;
  };

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#3b1604"/><stop offset="100%" stop-color="#111114"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#fff7ed" fill-opacity="0.9">Cocktail Image Pending</text></svg>`
  )}`;

  type CocktailCategoryCard = {
    label: string;
    id: string;
    sourceCategories: string[];
    imageCandidates: string[];
  };

  let filterQuery = '';

  $: activeView = $page.url.searchParams.get('view');

  function createCategoryCard(label: string, id: string, sourceCategories: string[]): CocktailCategoryCard {
    const representative = data.cocktailsFromDb.find((item) =>
      sourceCategories.some((category) => category.toLowerCase() === item.category.toLowerCase())
    );
    const fallbackCandidates = buildCocktailImageCandidates({ id, name: label });

    return {
      label,
      id,
      sourceCategories,
      imageCandidates: representative?.imageUrl ? [representative.imageUrl, ...fallbackCandidates] : fallbackCandidates
    };
  }

  $: categoryCards = [
    createCategoryCard('Classic Favorites', 'classic-favorites', ['Classic American Bar Favorites']),
    createCategoryCard('Guild Cocktails', 'guild-cocktails', ['The Guild Bar Cocktails']),
    createCategoryCard('Pick Me Ups', 'pick-me-ups', ['Pick Me Ups', 'The Guild Bar Cocktails'])
  ];

  $: normalizedFilter = filterQuery.trim().toLowerCase();
  $: filteredCategoryCards = normalizedFilter
    ? categoryCards.filter((card) => card.label.toLowerCase().includes(normalizedFilter))
    : categoryCards;

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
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
  <title>Cocktails - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Cocktail DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-2 sm:space-y-3">
      <nav aria-label="Breadcrumb" class="text-sm text-stone-300">
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li>
            <a href={withView('/cocktails')} class="transition hover:text-white">Cocktails</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-amber-100" aria-current="page">Categories</li>
        </ol>
      </nav>
      <p class="max-w-3xl text-sm leading-5 text-stone-300 sm:text-base sm:leading-7">Recipes, specs, and prep notes in one place.</p>
      <label class="block max-w-md" for="cocktail-category-filter">
        <input
          id="cocktail-category-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter categories..."
          aria-label="Filter cocktail categories"
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3">
      {#if filteredCategoryCards.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No cocktail categories match that filter.
        </p>
      {/if}

      {#each filteredCategoryCards as card}
        <a
          href={withView(`/cocktails/${card.id}`)}
          class={`group rounded-xl border p-2 transition hover:-translate-y-0.5 sm:rounded-[1.5rem] sm:p-4 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/45 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <img
            src={card.imageCandidates[0] ?? fallbackImage}
            alt={card.label}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, card.imageCandidates)}
            class="h-20 w-full rounded-lg object-cover sm:h-28 sm:rounded-xl"
          />
          <p class="mt-2 text-sm font-medium leading-tight sm:mt-3 sm:text-base">{card.label}</p>
          <p class={`mt-1 text-[0.65rem] uppercase tracking-[0.16em] sm:mt-2 sm:text-xs sm:tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open category</p>
        </a>
      {/each}
    </div>
  </div>
</section>
