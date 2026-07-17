<script lang="ts">
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import type { LibraryListItem } from '$lib/server/items-controller';

  type EditableLibraryRecordGridItem = LibraryListItem;

  export let title: string;
  export let description: string;
  export let items: LibraryListItem[] = [];
  export let emptyMessage = 'No items available.';
  const localStorageKey = 'barbrain.library.itemOverrides.v1';

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#3b1604"/><stop offset="100%" stop-color="#111114"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#fff7ed" fill-opacity="0.9">Image Pending</text></svg>`
  )}`;

  let filterQuery = '';
  let lastSyncedQuery = '';
  let autoOpenedEditId: string | null = null;
  let activeEditItem: EditableLibraryRecordGridItem | null = null;
  let itemOverrides: Record<string, Partial<EditableLibraryRecordGridItem>> = {};
  let draftName = '';
  let draftMeta = '';
  let draftDescription = '';
  let draftTags = '';
  let draftPar = '';
  let selectedImageName = '';
  let selectedImagePreview = '';
  let selectedImageFile: File | null = null;
  let saveError = '';
  let isSaving = false;

  $: activeView = $page.url.searchParams.get('view');
  $: queryFilter = $page.url.searchParams.get('q') ?? '';
  $: if (queryFilter !== lastSyncedQuery) {
    filterQuery = queryFilter;
    lastSyncedQuery = queryFilter;
  }
  $: resolvedItems = items.map((item) => ({
    ...item,
    ...itemOverrides[item.id],
    source: {
      ...item.source,
      ...(itemOverrides[item.id]?.source ?? {})
    }
  }));
  $: requestedEditId = $page.url.searchParams.get('edit');
  $: if (requestedEditId && requestedEditId !== autoOpenedEditId) {
    const requestedItem = resolvedItems.find((item) => item.id === requestedEditId);
    if (requestedItem) {
      openEditModal(requestedItem as EditableLibraryRecordGridItem);
      autoOpenedEditId = requestedEditId;
    }
  }
  $: normalizedFilter = filterQuery.trim().toLowerCase();
  $: filteredItems = normalizedFilter
    ? resolvedItems.filter((item) => [item.name, item.meta, item.description, item.tags.join(' ')].join(' ').toLowerCase().includes(normalizedFilter))
    : resolvedItems;

  onMount(() => {
    if (!browser) return;

    const stored = localStorage.getItem(localStorageKey);
    if (!stored) return;

    try {
      itemOverrides = JSON.parse(stored) as typeof itemOverrides;
    } catch {
      localStorage.removeItem(localStorageKey);
    }
  });

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }

  function handleImageError(event: Event) {
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;
    if (img.src !== fallbackImage) img.src = fallbackImage;
  }

  function openEditModal(item: EditableLibraryRecordGridItem) {
    activeEditItem = item;
    draftName = item.name;
    draftMeta = item.meta;
    draftDescription = item.description;
    draftTags = item.tags.join(', ');
    draftPar = item.par === null ? '' : String(item.par);
    selectedImageName = '';
    selectedImagePreview = '';
    selectedImageFile = null;
    saveError = '';
  }

  function resetEditState() {
    if (selectedImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(selectedImagePreview);
    }
    activeEditItem = null;
    selectedImageName = '';
    selectedImagePreview = '';
    selectedImageFile = null;
    saveError = '';
  }

  async function closeEditModal() {
    const section = activeEditItem?.collectionId;
    resetEditState();

    if (section) {
      await goto(`/?view=all&section=${encodeURIComponent(section)}`, {
        replaceState: true,
        keepFocus: true,
        noScroll: true,
        invalidateAll: false
      });
      return;
    }

    const nextUrl = new URL($page.url);
    nextUrl.searchParams.delete('edit');
    await goto(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`, {
      replaceState: true,
      keepFocus: true,
      noScroll: true,
      invalidateAll: false
    });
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

    const file = input.files?.[0];
    selectedImageFile = file ?? null;
    selectedImageName = file?.name ?? '';

    if (selectedImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(selectedImagePreview);
    }

    selectedImagePreview = file ? URL.createObjectURL(file) : '';
  }

  function persistOverrides() {
    if (!browser) return;

    try {
      localStorage.setItem(localStorageKey, JSON.stringify(itemOverrides));
    } catch {
      // Fallback to a lighter payload if quota is exceeded.
      try {
        const compactOverrides = Object.fromEntries(
          Object.entries(itemOverrides).map(([id, override]) => {
            const source = override.source
              ? Object.fromEntries(Object.entries(override.source).filter(([key]) => key !== 'imageUrl'))
              : undefined;

            return [
              id,
              {
                ...override,
                imageUrl: undefined,
                source
              }
            ];
          })
        );

        localStorage.setItem(localStorageKey, JSON.stringify(compactOverrides));
      } catch {
        // Non-blocking: persistence is best effort and should never fail the save flow.
      }
    }
  }

  async function saveEditDraft() {
    if (!activeEditItem) return;

    saveError = '';
    isSaving = true;

    try {
      const nextTags = draftTags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      const parsedPar = draftPar.trim() === '' ? null : Number(draftPar);
      let nextImageUrl = activeEditItem.imageUrl;

      if (selectedImageFile) {
        const uploadFormData = new FormData();
        uploadFormData.set('collectionId', activeEditItem.collectionId);
        uploadFormData.set('recordId', activeEditItem.id);
        uploadFormData.set('image', selectedImageFile);

        const response = await fetch('/library/image-upload', {
          method: 'POST',
          body: uploadFormData
        });

        if (!response.ok) {
          let message = 'Unable to persist the image to PocketBase.';
          try {
            const payload = (await response.json()) as { message?: string };
            if (payload?.message) message = payload.message;
          } catch {
            // Ignore parse errors and keep default message.
          }
          saveError = message;
          return;
        }

        try {
          const payload = (await response.json()) as { imageUrl?: string };
          if (payload?.imageUrl) {
            nextImageUrl = payload.imageUrl;
          }
        } catch {
          // Ignore payload parsing issues and keep the existing image URL.
        }
      }

      itemOverrides = {
        ...itemOverrides,
        [activeEditItem.id]: {
          ...itemOverrides[activeEditItem.id],
          name: draftName.trim() || activeEditItem.name,
          meta: draftMeta.trim(),
          description: draftDescription.trim(),
          tags: nextTags,
          par: Number.isFinite(parsedPar) ? parsedPar : null,
          imageUrl: nextImageUrl,
          source: {
            ...activeEditItem.source,
            name: draftName.trim() || activeEditItem.name,
            notes: draftDescription.trim(),
            tags: nextTags,
            par: Number.isFinite(parsedPar) ? (parsedPar as number) : null,
            imageUrl: nextImageUrl
          }
        }
      };

      persistOverrides();

      await closeEditModal();
    } catch (error) {
      saveError = error instanceof Error ? error.message : 'Unable to save this item right now.';
    } finally {
      isSaving = false;
    }
  }
</script>

<section class="py-4 sm:py-8">
    <div class="space-y-2 sm:space-y-3">
      <nav aria-label="Breadcrumb" class="text-sm text-stone-300">
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li>
            <a href={withView('/library')} class="transition hover:text-white">Items</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-amber-100" aria-current="page">{title}</li>
        </ol>
      </nav>
      {#if description}
        <p class="max-w-3xl text-sm leading-5 text-stone-300 sm:text-base sm:leading-7">{description}</p>
      {/if}
      <label class="block max-w-md" for="library-item-filter">
        <input
          id="library-item-filter"
          type="search"
          bind:value={filterQuery}
          placeholder={`Search ${title.toLowerCase()}...`}
          aria-label={`Search ${title.toLowerCase()}`}
          class="w-full rounded-xl border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-white placeholder:text-stone-400 focus:border-amber-300/60 focus:outline-none focus:ring-2 focus:ring-amber-300/25 sm:px-3 sm:py-2 sm:text-sm"
        />
      </label>
      <p class="text-sm text-stone-400">{filteredItems.length} of {items.length} items</p>
    </div>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
      {#if filteredItems.length === 0}
        <p class="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-stone-300 col-span-2 xl:col-span-3">
          {emptyMessage}
        </p>
      {/if}

      {#each filteredItems as item}
        <article class="flex min-h-[18rem] min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-white/5 p-3 text-white sm:rounded-[1.5rem] sm:p-4">
          <div class="mb-3 sm:mb-4">
            <button
              type="button"
              class="w-full rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-stone-200 transition hover:bg-white/10 sm:text-[0.7rem]"
              on:click={() => openEditModal(item)}
            >
              Edit
            </button>
          </div>
          <img
            src={item.imageUrl || fallbackImage}
            alt={item.name}
            loading="lazy"
            on:error={handleImageError}
            class="h-36 w-full rounded-lg object-cover sm:h-32 sm:rounded-xl"
          />
          <div class="mt-3 flex flex-1 min-w-0 flex-col">
            {#if item.meta}
              <p class="max-w-full break-words text-[0.65rem] uppercase tracking-[0.16em] text-amber-100/80 sm:text-xs sm:tracking-[0.2em]">{item.meta}</p>
            {/if}
            <h2 class="mt-1.5 break-words text-sm font-semibold leading-tight sm:mt-2 sm:text-lg">{item.name}</h2>
            {#if item.description}
              <p class="mt-2 break-words text-xs leading-5 text-stone-300 sm:mt-3 sm:text-sm sm:leading-6">{item.description}</p>
            {/if}
            {#if item.tags.length > 0}
              <div class="mt-3 flex flex-wrap gap-1.5 sm:mt-4 sm:gap-2">
                {#each item.tags as tag}
                  <span class="rounded-full border border-white/10 bg-black/20 px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-stone-300 sm:px-2.5 sm:text-[0.7rem] sm:tracking-[0.16em]">{tag}</span>
                {/each}
              </div>
            {/if}
            {#if item.par !== null}
              <p class="mt-auto pt-3 text-xs uppercase tracking-[0.16em] text-emerald-100/80">Par {item.par}</p>
            {/if}
          </div>
        </article>
      {/each}
    </div>
</section>

{#if activeEditItem}
  <div
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6"
    role="dialog"
    aria-modal="true"
    aria-label={`Edit ${activeEditItem.name}`}
    tabindex="-1"
    on:click={onModalBackdropClick}
    on:keydown={handleModalKeydown}
  >
    <div class="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#111214] p-5 text-white shadow-2xl shadow-black/60">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs uppercase tracking-[0.22em] text-amber-200/80">Item editor</p>
          <h2 class="mt-1 text-xl font-semibold">{activeEditItem.name}</h2>
        </div>
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/35 text-stone-100 hover:bg-black/55"
          on:click={closeEditModal}
          aria-label="Close item editor"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <p class="mt-3 text-sm text-stone-300">Edit the loaded fields for this item. These changes update the current list view only.</p>

      {#if saveError}
        <p class="mt-3 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">{saveError}</p>
      {/if}

      <img
        src={selectedImagePreview || activeEditItem.imageUrl || fallbackImage}
        alt={`${activeEditItem.name} current image`}
        class="mt-4 h-48 w-full rounded-2xl border border-white/10 object-cover"
      />

      <div class="mt-4 grid gap-3 sm:grid-cols-2">
        <label class="block">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Name</span>
          <input bind:value={draftName} class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white" />
        </label>

        <label class="block">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Meta</span>
          <input bind:value={draftMeta} class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white" />
        </label>

        <label class="block sm:col-span-2">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Description</span>
          <textarea bind:value={draftDescription} rows="4" class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white"></textarea>
        </label>

        <label class="block">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Tags</span>
          <input bind:value={draftTags} placeholder="comma, separated, tags" class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white" />
        </label>

        <label class="block">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Par</span>
          <input bind:value={draftPar} type="number" min="2" step="1" class="w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white" />
        </label>

        <label class="block sm:col-span-2">
          <span class="mb-2 block text-xs uppercase tracking-[0.2em] text-stone-400">Image</span>
          <input
            type="file"
            accept="image/*"
            on:change={handleFileChange}
            class="block w-full rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white file:mr-3 file:rounded-lg file:border-0 file:bg-amber-300/20 file:px-3 file:py-1 file:text-amber-100 hover:file:bg-amber-300/30"
          />
          {#if selectedImageName}
            <p class="mt-2 text-xs text-stone-300">Selected: {selectedImageName}</p>
          {/if}
        </label>
      </div>

      <div class="mt-4 flex justify-end gap-3">
        <button type="button" class="rounded-2xl border border-white/20 bg-black/25 px-4 py-2 text-sm text-stone-200" on:click={closeEditModal}>Cancel</button>
        <button type="button" class="rounded-2xl border border-amber-300/40 bg-amber-300/15 px-4 py-2 text-sm font-medium text-amber-100 disabled:cursor-not-allowed disabled:opacity-60" on:click={saveEditDraft} disabled={isSaving}>Save to list</button>
      </div>
    </div>
  </div>
{/if}