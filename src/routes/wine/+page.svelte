<script lang="ts">
  import { browser } from '$app/environment';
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

  let lastImageDebugSnapshot = '';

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

  let selectedWine: WineListItem | null = null;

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
  $: debugImages = $page.url.searchParams.get('debugImages') === '1';
  $: wines = wineSeed.map(createWineListItem);

  $: if (browser && debugImages) {
    const snapshot = JSON.stringify(
      wines.map((wine) => ({
        id: wine.id,
        name: wine.name,
        candidates: wine.imageCandidates
      }))
    );
    if (snapshot !== lastImageDebugSnapshot) {
      lastImageDebugSnapshot = snapshot;
      console.info('[wine.images.debug] candidate map', JSON.parse(snapshot));
    }
  }

  function formatPrice(value: number | null) {
    return value === null ? '-' : `$${value}`;
  }

  function handleImageLoad(event: Event, wine: WineListItem) {
    if (!browser || !debugImages) return;
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;
    const index = Number(img.dataset.imageIndex ?? '0');
    console.info('[wine.images.debug] load', {
      id: wine.id,
      name: wine.name,
      candidateIndex: index,
      src: img.currentSrc || img.src
    });
  }

  function handleImageError(event: Event, wine: WineListItem) {
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;

    const candidates = wine.imageCandidates;
    const currentIndex = Number(img.dataset.imageIndex ?? '0');
    const nextIndex = currentIndex + 1;

    if (browser) {
      const payload = {
        id: wine.id,
        name: wine.name,
        failedIndex: currentIndex,
        failedSrc: img.currentSrc || img.src,
        nextCandidate: candidates[nextIndex] ?? null
      };

      if (debugImages) {
        console.warn('[wine.images.debug] error', payload);
      } else {
        console.warn('[wine.images] image load failed', payload);
      }
    }

    if (nextIndex < candidates.length) {
      img.dataset.imageIndex = String(nextIndex);
      img.src = candidates[nextIndex];
      return;
    }

    if (img.src !== fallbackImage) {
      if (browser) {
        const payload = {
          id: wine.id,
          name: wine.name,
          src: fallbackImage
        };

        if (debugImages) {
          console.warn('[wine.images.debug] fallback', payload);
        } else {
          console.warn('[wine.images] using fallback image', payload);
        }
      }
      img.src = fallbackImage;
    }
  }

  function openWineModal(wine: WineListItem) {
    selectedWine = wine;
  }

  function closeWineModal() {
    selectedWine = null;
  }

  function handleModalKeydown(event: KeyboardEvent) {
    if (!selectedWine) return;
    if (event.key === 'Escape') {
      closeWineModal();
    }
  }
</script>

<svelte:head>
  <title>Wine - BarBrain</title>
</svelte:head>

<svelte:window on:keydown={handleModalKeydown} />

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    {#if data.loadError}
      <p class="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
        Wine DB fallback active: {data.loadError}
      </p>
    {/if}

    <div class="flex items-center justify-between gap-3">
      <p class={`text-sm uppercase tracking-[0.35em] ${activeView === 'quick' ? 'text-emerald-100/85' : 'text-amber-200/70'}`}>Wine</p>
      <p class="text-xs uppercase tracking-[0.25em] text-stone-400">Tap any card for details</p>
    </div>

    <div class="flex flex-col gap-3">
      {#each wines as wine}
        <button
          type="button"
          class={`w-full overflow-hidden rounded-[1.5rem] border text-left transition hover:-translate-y-0.5 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
          on:click={() => openWineModal(wine)}
        >
          <div class="flex items-stretch">
            <img
              src={wine.imageCandidates[0] ?? fallbackImage}
              alt={wine.name}
              loading="lazy"
              data-image-index="0"
              on:load={(event) => handleImageLoad(event, wine)}
              on:error={(event) => handleImageError(event, wine)}
              class="h-auto w-32 min-w-32 object-cover sm:w-40 sm:min-w-40"
            />

            <div class="p-4">
              <p class="text-base font-medium">{wine.name}</p>
              <p class={`mt-1 text-xs uppercase tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90' : 'text-stone-400'}`}>{wine.varietal}</p>
              <p class={`mt-2 text-sm ${activeView === 'quick' ? 'text-emerald-50/90' : 'text-stone-300'}`}>{wine.region}</p>

              <div class="mt-4 grid grid-cols-2 gap-2">
                <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Glass</p>
                  <p class="mt-1 text-sm font-medium text-white">{formatPrice(wine.glassPrice)}</p>
                </div>
                <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Bottle</p>
                  <p class="mt-1 text-sm font-medium text-white">{formatPrice(wine.bottlePrice)}</p>
                </div>
              </div>
            </div>
          </div>
        </button>
      {/each}
    </div>
  </div>
</section>

{#if selectedWine}
  <div
    class="fixed inset-0 z-50 bg-black/70 p-4 backdrop-blur-sm"
    role="button"
    tabindex="0"
    aria-label="Close wine details modal"
    on:click={(event) => {
      if (event.currentTarget === event.target) closeWineModal();
    }}
    on:keydown={(event) => {
      if (event.currentTarget !== event.target) return;
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
        event.preventDefault();
        closeWineModal();
      }
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Wine details for ${selectedWine.name}`}
      tabindex="-1"
      class={`mx-auto mt-12 w-full max-w-3xl overflow-hidden rounded-[1.75rem] border shadow-2xl ${activeView === 'quick' ? 'border-emerald-200/40 bg-[#072019] text-emerald-50' : 'border-white/10 bg-[#111114] text-white'}`}
    >
      <div class="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <p class="text-xs uppercase tracking-[0.25em] text-stone-400">Wine details</p>
          <h2 class="mt-1 text-xl font-semibold">{selectedWine.name}</h2>
        </div>
        <button
          type="button"
          on:click={closeWineModal}
          class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-stone-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Close wine details"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div class="grid gap-4 p-5 sm:grid-cols-[0.95fr_1.05fr]">
        <img
          src={selectedWine.imageCandidates[0] ?? fallbackImage}
          alt={selectedWine.name}
          loading="eager"
          data-image-index="0"
          on:load={(event) => handleImageLoad(event, selectedWine!)}
          on:error={(event) => handleImageError(event, selectedWine!)}
          class="h-64 w-full rounded-2xl border border-white/10 object-cover"
        />

        <div class="space-y-3">
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Producer</p>
              <p class="mt-1 text-sm font-medium">{selectedWine.producer}</p>
            </div>
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Vintage</p>
              <p class="mt-1 text-sm font-medium">{selectedWine.vintage}</p>
            </div>
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Varietal</p>
              <p class="mt-1 text-sm font-medium">{selectedWine.varietal}</p>
            </div>
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Region</p>
              <p class="mt-1 text-sm font-medium">{selectedWine.region}</p>
            </div>
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Glass</p>
              <p class="mt-1 text-sm font-medium">{formatPrice(selectedWine.glassPrice)}</p>
            </div>
            <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Bottle</p>
              <p class="mt-1 text-sm font-medium">{formatPrice(selectedWine.bottlePrice)}</p>
            </div>
          </div>

          <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-3">
            <p class="text-[0.65rem] uppercase tracking-[0.2em] text-stone-400">Record ID</p>
            <p class="mt-1 break-all text-xs text-stone-300">{selectedWine.id}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}
