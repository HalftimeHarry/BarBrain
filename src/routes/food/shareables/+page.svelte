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

  export let form:
    | {
        action?: string;
        message?: string;
      }
    | null
    | undefined;

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#2f1408"/><stop offset="100%" stop-color="#131313"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#fff4db" fill-opacity="0.9">Food Image Pending</text></svg>`
  )}`;

  type FoodListItem = {
    id: string;
    dbId: string;
    name: string;
    course: string;
    notes: string;
    price: number | null;
    imageCandidates: string[];
  };

  let filterQuery = '';
  let editModeEnabled = false;
  let activeEditItem: FoodListItem | null = null;
  let selectedImageName = '';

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
      dbId: dbFood?.id ?? '',
      name: dbFood?.name || seedRecord?.name || label,
      course: dbFood?.course || seedRecord?.category || 'Food',
      notes: dbFood?.notes || seedRecord?.notes || '',
      price: typeof seedRecord?.price === 'number' ? seedRecord.price : null,
      imageCandidates: dbFood?.imageUrl ? [dbFood.imageUrl, ...imageCandidates] : imageCandidates
    };
  }

  $: foodItems = items.map(createFoodListItem);
  $: normalizedFilter = filterQuery.trim().toLowerCase();
  $: filteredFoodItems = normalizedFilter
    ? foodItems.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedFilter) ||
          item.course.toLowerCase().includes(normalizedFilter) ||
          item.notes.toLowerCase().includes(normalizedFilter)
      )
    : foodItems;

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

  function toggleEditMode() {
    editModeEnabled = !editModeEnabled;
    if (!editModeEnabled) {
      activeEditItem = null;
      selectedImageName = '';
    }
  }

  function openEditModal(item: FoodListItem) {
    if (!editModeEnabled) return;
    activeEditItem = item;
    selectedImageName = '';
  }

  function closeEditModal() {
    activeEditItem = null;
    selectedImageName = '';
  }

  function onModalBackdropClick(event: MouseEvent) {
    if (event.currentTarget === event.target) closeEditModal();
  }

  function handleModalKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') closeEditModal();
  }

  function handleFileChange(event: Event) {
    const input = event.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    selectedImageName = input.files?.[0]?.name ?? '';
  }
</script>

<svelte:head>
  <title>Food - Shareables - BarBrain</title>
</svelte:head>

<section class="py-4 sm:py-8">
  <div class="max-w-4xl space-y-4 sm:space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Food DB fallback active: {data.loadError}
      </p>
    {/if}

    {#if form?.message}
      <p class={`rounded-2xl border px-4 py-3 text-sm ${form.action === 'uploadImage' ? 'border-red-400/30 bg-red-500/10 text-red-100' : 'border-emerald-300/30 bg-emerald-500/10 text-emerald-100'}`}>
        {form.message}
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
            <a href={withView('/food')} class="transition hover:text-white">Food</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-amber-100" aria-current="page">Shareables</li>
        </ol>
      </nav>
      <div class="flex items-center justify-between gap-3">
        <h1 class="text-xl font-semibold tracking-tight text-white sm:text-3xl">Shareables</h1>
        <button
          type="button"
          class={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] transition ${editModeEnabled ? 'border-amber-300/60 bg-amber-300/20 text-amber-100' : 'border-white/20 bg-white/5 text-stone-200 hover:bg-white/10'}`}
          aria-pressed={editModeEnabled}
          on:click={toggleEditMode}
        >
          Edit Image
        </button>
      </div>
      <p class="max-w-3xl text-sm leading-5 text-stone-300 sm:text-base sm:leading-7">Guild shareables from the current menu.</p>
      <label class="block max-w-md" for="shareables-filter">
        <input
          id="shareables-filter"
          type="search"
          bind:value={filterQuery}
          placeholder="Filter shareables..."
          aria-label="Filter shareables"
            class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
    </div>

    <div class="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3">
      {#if filteredFoodItems.length === 0}
        <p class="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 sm:col-span-2">
          No shareables match that filter.
        </p>
      {/if}

      {#each filteredFoodItems as item}
        <article class="overflow-hidden rounded-xl border border-white/10 bg-white/5 text-white sm:rounded-[1.5rem]">
          <button
            type="button"
            class={`block w-full text-left ${editModeEnabled ? 'cursor-pointer hover:bg-white/5' : 'cursor-default'}`}
            on:click={() => openEditModal(item)}
            aria-label={editModeEnabled ? `Edit ${item.name} image` : item.name}
            disabled={!editModeEnabled}
          >
            <img
              src={item.imageCandidates[0] ?? fallbackImage}
              alt={item.name}
              loading="lazy"
              data-image-index="0"
              on:error={(event) => handleImageError(event, item.imageCandidates)}
              class="h-20 w-full object-cover sm:h-40"
            />
            <div class="space-y-1 p-2 sm:space-y-2 sm:p-4">
              <p class="text-sm font-semibold leading-tight sm:text-base">{item.name}</p>
              <div class="flex items-center justify-between gap-2">
                <p class="text-[0.65rem] uppercase tracking-[0.16em] text-stone-300 sm:text-xs sm:tracking-[0.2em]">{item.course}</p>
                <p class="text-[0.7rem] font-medium text-amber-100 sm:text-sm">{formatPrice(item.price)}</p>
              </div>
              {#if item.notes}
                <p class="hidden text-sm text-stone-200 sm:block">{item.notes}</p>
              {/if}
              {#if editModeEnabled}
                <p class="hidden text-xs uppercase tracking-[0.18em] text-amber-100/85 sm:block">Tap card to edit image</p>
              {/if}
            </div>
          </button>
        </article>
      {/each}
    </div>
  </div>
</section>

{#if activeEditItem}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6"
    role="dialog"
    aria-modal="true"
    aria-label={`Edit ${activeEditItem.name} image`}
    tabindex="-1"
    on:click={onModalBackdropClick}
    on:keydown={handleModalKeydown}
  >
    <div class="w-full max-w-xl rounded-3xl border border-white/15 bg-[#111214] p-5 text-white shadow-2xl shadow-black/60">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-amber-200/80">Image editor</p>
          <h2 class="mt-1 text-xl font-semibold">{activeEditItem.name}</h2>
        </div>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-stone-100 hover:bg-black/55"
          on:click={closeEditModal}
          aria-label="Close image editor"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <p class="mt-3 text-sm text-stone-300">Upload a new image from your phone or computer.</p>

      <img
        src={activeEditItem.imageCandidates[0] ?? fallbackImage}
        alt={`${activeEditItem.name} current image`}
        class="mt-4 h-52 w-full rounded-2xl border border-white/10 object-cover"
      />

      <form method="POST" action="?/uploadImage" enctype="multipart/form-data" class="mt-4 space-y-3">
        <input type="hidden" name="foodId" value={activeEditItem.dbId} />
        <input type="hidden" name="redirectTo" value={withView('/food/shareables')} />

        <label class="block">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Select image</span>
          <input
            type="file"
            name="image"
            accept="image/*"
            required
            on:change={handleFileChange}
            class="block w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-amber-300/20 file:px-3 file:py-1 file:text-amber-100 hover:file:bg-amber-300/30"
          />
        </label>

        {#if selectedImageName}
          <p class="text-xs text-stone-300">Selected: {selectedImageName}</p>
        {/if}

        {#if !activeEditItem.dbId}
          <p class="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-100">
            This item does not have a database record yet, so its image cannot be updated.
          </p>
        {/if}

        <div class="flex justify-end gap-2 pt-1">
          <button
            type="button"
            class="rounded-xl border border-white/20 bg-black/35 px-4 py-2 text-sm text-stone-200 hover:bg-black/55"
            on:click={closeEditModal}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!activeEditItem.dbId}
            class="rounded-xl border border-amber-300/50 bg-amber-300/20 px-4 py-2 text-sm font-medium text-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Save image
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
