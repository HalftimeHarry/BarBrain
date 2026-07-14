<script lang="ts">
  import { page } from '$app/stores';
  import { buildFoodImageCandidates } from '$lib/food/image-map';

  type FoodDbView = {
    id: string;
    slug: string;
    name: string;
    course: string;
    notes: string;
    imageUrl: string;
  };

  export let data: {
    foodFromDb: FoodDbView[];
    loadError: string;
  };

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#2f1408"/><stop offset="100%" stop-color="#131313"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#fff4db" fill-opacity="0.9">Food Image Pending</text></svg>`
  )}`;

  type FoodCategoryCard = {
    label: string;
    id: string;
    imageCandidates: string[];
  };

  let filterQuery = '';

  $: activeView = $page.url.searchParams.get('view');

  function matchesCourse(course: string, candidates: string[]) {
    const normalized = course.trim().toLowerCase();
    return candidates.some((candidate) => candidate.toLowerCase() === normalized);
  }

  function createCategoryCard(label: string, id: string, courses: string[]) {
    const representative = data.foodFromDb.find((item) => matchesCourse(item.course, courses));
    const fallbackCandidates = buildFoodImageCandidates({ id: `food-${id}`, name: label });

    return {
      label,
      id,
      imageCandidates: representative?.imageUrl ? [representative.imageUrl, ...fallbackCandidates] : fallbackCandidates
    } as FoodCategoryCard;
  }

  $: categoryCards = [
    createCategoryCard('Shareables', 'shareables', ['Shareables', 'Appetizer', 'Side', 'Board']),
    createCategoryCard('Salads', 'salads', ['Salad']),
    createCategoryCard('Entrees', 'entrees', ['Entree', 'Main', 'Burger', 'Pasta', 'Sandwich', 'Seafood'])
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
  <title>Food - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Food DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="space-y-3">
      <nav aria-label="Breadcrumb" class="text-sm text-stone-300">
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-amber-100" aria-current="page">Food</li>
        </ol>
      </nav>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Categories</h1>
      <label class="block max-w-md" for="food-category-filter">
        <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Filter list</span>
        <input
          id="food-category-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter categories..."
          class="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-sm text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25"
        />
      </label>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#if filteredCategoryCards.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No food categories match that filter.
        </p>
      {/if}

      {#each filteredCategoryCards as card}
        <a
          id={card.id}
          href={withView(`/food/${card.id}`)}
          class="group rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white transition hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-amber-300/10"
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
          <p class="mt-2 text-xs uppercase tracking-[0.2em] text-stone-400 group-hover:text-amber-100">Open category</p>
        </a>
      {/each}
    </div>
  </div>
</section>

