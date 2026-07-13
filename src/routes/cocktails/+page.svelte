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

  $: activeView = $page.url.searchParams.get('view');

  function createCategoryCard(label: string, id: string, sourceCategories: string[]): CocktailCategoryCard {
    const representative = data.cocktailsFromDb.find((item) =>
      sourceCategories.some((category) => category.toLowerCase() === item.category.toLowerCase())
    );

    return {
      label,
      id,
      sourceCategories,
      imageCandidates: representative?.imageUrl ? [representative.imageUrl] : []
    };
  }

  $: categoryCards = [
    createCategoryCard('Classic Favorites', 'classic-favorites', ['Classic American Bar Favorites']),
    createCategoryCard('Guild Cocktails', 'guild-cocktails', ['The Guild Bar Cocktails']),
    createCategoryCard('Pick Me Ups', 'pick-me-ups', ['Pick Me Ups', 'The Guild Bar Cocktails'])
  ];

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

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Cocktail DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Cocktails</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Recipes, specs, and prep notes in one place.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Cocktails will store recipes, garnish rules, glassware, and batch prep notes for quick service reference.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each categoryCards as card}
        <a
          href={withView(`/cocktails/${card.id}`)}
          class={`group rounded-[1.5rem] border p-4 transition hover:-translate-y-0.5 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/45 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <img
            src={card.imageCandidates[0] ?? fallbackImage}
            alt={card.label}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, card.imageCandidates)}
            class="h-28 w-full rounded-xl object-cover"
          />
          <p class="mt-3 font-medium">{card.label}</p>
          <p class={`mt-2 text-xs uppercase tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open category</p>
        </a>
      {/each}
    </div>
  </div>
</section>
