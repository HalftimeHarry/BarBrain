<script lang="ts">
  import { page } from '$app/stores';
  import { foodSeed } from '$lib/seed/food';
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

  type FoodListItem = {
    id: string;
    name: string;
    course: string;
    notes: string;
    price: number | null;
    imageCandidates: string[];
  };

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }

  const items = [
    'Mezze Board',
    'Cheese and Charcuterie Board',
    'House Bread',
    'Blinis',
    'Chilled Oysters',
    'Mexican Ceviche',
    'Beef Tartare',
    'Chicken Tenders',
    'Mac and Cheese',
    'Patatas Bravas',
    'Truffle Fries',
    'Fried Spanish Sausage',
    'Grilled Double Lamb Chop'
  ];

  function normalizeText(value: string) {
    return value
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function slugify(value: string) {
    return value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase();
  }

  function findDbFood(label: string) {
    const targetSlug = slugify(label);
    const bySlug = data.foodFromDb.find((item) => item.slug === targetSlug);
    if (bySlug) return bySlug;

    const normalizedTarget = normalizeText(label);
    return data.foodFromDb.find((item) => normalizeText(item.name) === normalizedTarget);
  }

  function createFoodListItem(label: string): FoodListItem {
    const normalizedLabel = normalizeText(label);
    const seedRecord = foodSeed.find((item) => normalizeText(item.name) === normalizedLabel);
    const dbFood = findDbFood(label);
    const id = seedRecord?.id || `food-${slugify(label)}`;

    const imageCandidates = buildFoodImageCandidates({
      id,
      name: dbFood?.name || seedRecord?.name || label
    });

    return {
      id,
      name: dbFood?.name || seedRecord?.name || label,
      course: dbFood?.course || seedRecord?.category || 'Food',
      notes: dbFood?.notes || seedRecord?.notes || '',
      price: typeof seedRecord?.price === 'number' ? seedRecord.price : null,
      imageCandidates: dbFood?.imageUrl ? [dbFood.imageUrl, ...imageCandidates] : imageCandidates
    };
  }

  $: foodItems = items.map(createFoodListItem);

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
  <title>Food - Shareables - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Food DB fallback active: {data.loadError}
      </p>
    {/if}

    <a href={withView('/food')} class="inline-flex items-center gap-2 text-sm text-stone-300 hover:text-white">
      <span aria-hidden="true">←</span>
      Back to Food
    </a>

    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Food</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Shareables</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">Guild shareables from the current menu.</p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each foodItems as item}
        <article class="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/5 text-white">
          <img
            src={item.imageCandidates[0] ?? fallbackImage}
            alt={item.name}
            loading="lazy"
            data-image-index="0"
            on:error={(event) => handleImageError(event, item.imageCandidates)}
            class="h-40 w-full object-cover"
          />
          <div class="space-y-2 p-4">
            <p class="text-base font-semibold">{item.name}</p>
            <p class="text-xs uppercase tracking-[0.2em] text-stone-300">{item.course}</p>
            {#if item.notes}
              <p class="text-sm text-stone-200">{item.notes}</p>
            {/if}
            <p class="text-sm font-medium text-amber-100">{formatPrice(item.price)}</p>
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
