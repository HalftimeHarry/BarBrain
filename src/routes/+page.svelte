<script lang="ts">
  import { browser } from '$app/environment';
  import { page } from '$app/stores';
  import { onMount } from 'svelte';

  export let data;
  export let form;

  let activeAuth: 'login' | 'register' | null = data.user ? null : data.initialAuth;
  let filterQuery = '';

  const sessionFilters = [
    { label: 'All', section: 'all' },
    { label: 'Cocktails', section: 'cocktails' },
    { label: 'Beer', section: 'beer' },
    { label: 'Wine', section: 'wine' },
    { label: 'Food', section: 'food' },
    { label: 'Desserts', section: 'desserts' },
    { label: 'Spirits', section: 'spirits' }
  ] as const;

  const quickActions = [
    { label: 'Create account', tone: 'bg-emerald-500 text-stone-950 hover:bg-emerald-400', action: 'register' as const },
    { label: 'Sign in', tone: 'border border-white/10 bg-white/5 text-white hover:bg-white/10', action: 'login' as const }
  ];

  const authFields = {
    login: {
      title: 'Log in to BarBrain',
      eyebrow: 'Welcome back',
      button: 'Sign in'
    },
    register: {
      title: 'Create a BarBrain account',
      eyebrow: 'Join the team',
      button: 'Create account'
    }
  } as const;

  const notices = {
    admin_access_required: 'That area is reserved for team members with an admin role.'
  } as const;

  const localStorageKey = 'barbrain.library.itemOverrides.v1';

  const fallbackImage = `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#3b1604"/><stop offset="100%" stop-color="#111114"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="26" fill="#fff7ed" fill-opacity="0.9">Image Pending</text></svg>`
  )}`;

  function getNoticeMessage(value: string) {
    return value === 'admin_access_required' ? notices.admin_access_required : '';
  }

  function filterHref(section: string) {
    const params = new URLSearchParams($page.url.searchParams);
    params.set('view', 'all');

    if (section === 'all') {
      params.delete('section');
    } else {
      params.set('section', section);
    }

    const query = params.toString();
    return query ? `/?${query}` : '/';
  }

  function handleImageError(event: Event) {
    const img = event.currentTarget;
    if (!(img instanceof HTMLImageElement)) return;

    let candidates: string[] = [];
    try {
      candidates = JSON.parse(img.dataset.candidates ?? '[]') as string[];
    } catch {
      candidates = [];
    }

    const currentIndex = Number(img.dataset.imageIndex ?? '0');
    const nextIndex = currentIndex + 1;

    if (nextIndex < candidates.length) {
      img.dataset.imageIndex = String(nextIndex);
      img.src = candidates[nextIndex];
      return;
    }

    if (img.src !== fallbackImage) img.src = fallbackImage;
  }

  onMount(() => {
    if (!browser) return;

    const stored = localStorage.getItem(localStorageKey);
    if (!stored) return;

    try {
      const overrides = JSON.parse(stored) as Record<string, Partial<{ imageUrl: string }>>;
      data.homeItems = (data.homeItems ?? []).map((item) => ({
        ...item,
        ...(overrides[item.id] ?? {}),
        imageUrl: overrides[item.id]?.imageUrl ?? item.imageUrl
      }));
    } catch {
      localStorage.removeItem(localStorageKey);
    }
  });

  $: normalizedFilterQuery = filterQuery.trim().toLowerCase();
  $: selectedSectionRaw = ($page.url.searchParams.get('section') ?? 'all').toLowerCase();
  $: activeSection = sessionFilters.some((item) => item.section === selectedSectionRaw) ? selectedSectionRaw : 'all';
  $: activeSectionLabel = sessionFilters.find((item) => item.section === activeSection)?.label ?? 'All';
  $: itemsHeading = activeSection === 'all' ? 'All items' : `${activeSectionLabel} items`;
  $: searchLabel = activeSection === 'all' ? 'Search items' : `Search ${activeSectionLabel.toLowerCase()} items`;
  $: searchPlaceholder = activeSection === 'all' ? 'Search all items...' : `Search ${activeSectionLabel.toLowerCase()} items...`;
  $: filteredSessionFilters = normalizedFilterQuery
    ? sessionFilters.filter((item) => item.label.toLowerCase().includes(normalizedFilterQuery))
    : sessionFilters;
  $: sectionFilteredHomeItems = activeSection === 'all'
    ? (data.homeItems ?? [])
    : (data.homeItems ?? []).filter((item) => item.collectionId === activeSection);
  $: filteredHomeItems = normalizedFilterQuery
    ? sectionFilteredHomeItems.filter((item) => {
        const haystack = [item.name, item.meta, item.description, item.collectionLabel].join(' ').toLowerCase();
        return haystack.includes(normalizedFilterQuery);
      })
    : sectionFilteredHomeItems;

  $: if (data.user && activeAuth !== null) {
    activeAuth = null;
  }
</script>

{#if data.user}
  <section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-start pt-3 pb-8 sm:pt-4 sm:pb-12">
    <div class="rounded-[2.25rem] border border-white/10 bg-black/25 p-5 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
      <nav aria-label="Items breadcrumb" class="mb-4 text-sm text-stone-300">
        <ol class="flex flex-wrap items-center gap-2">
          <li>
            <a href="/?view=all" class="transition hover:text-white">Home</a>
          </li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-emerald-100">Items</li>
          <li aria-hidden="true" class="text-stone-500">/</li>
          <li class="font-medium text-white">{activeSectionLabel}</li>
          {#if normalizedFilterQuery}
            <li aria-hidden="true" class="text-stone-500">/</li>
            <li class="font-medium text-stone-300">Search</li>
          {/if}
        </ol>
      </nav>

      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {#each filteredSessionFilters as item}
          <a
            href={filterHref(item.section)}
            aria-current={item.section === activeSection ? 'page' : undefined}
            class={`inline-flex items-center justify-center rounded-2xl border px-4 py-3 text-sm font-medium transition ${item.section === activeSection ? 'border-emerald-500 bg-emerald-800 text-emerald-50 font-bold shadow-lg shadow-emerald-950/40 ring-2 ring-emerald-700/70 scale-[1.01]' : 'border-white/10 bg-white/5 text-white hover:border-emerald-700/70 hover:bg-emerald-800/35'}`}
          >
            {item.label}
          </a>
        {/each}
      </div>

      <div class="mt-5 max-w-md">
        <label for="service-filter-search" class="text-xs uppercase tracking-[0.25em] text-stone-400">{searchLabel}</label>
        <input
          id="service-filter-search"
          type="search"
          bind:value={filterQuery}
          placeholder={searchPlaceholder}
          class="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-stone-500"
        />
      </div>

      <div class="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p class="text-xs uppercase tracking-[0.25em] text-stone-400">{itemsHeading}</p>
        {#if filteredHomeItems.length === 0}
          <p class="mt-3 text-sm text-stone-400">No items match that search.</p>
        {:else}
          <ul class="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-3">
            {#each filteredHomeItems as item}
              <li>
                <div class="flex h-full min-h-[10.5rem] flex-col rounded-2xl border border-white/10 bg-black/20 p-3 text-sm text-stone-200 transition hover:border-amber-300/35 hover:bg-amber-300/10">
                  {#if data.canAccessImport}
                    <a
                      href={item.editHref}
                      class="mb-3 block w-full rounded-xl border border-white/20 bg-white/5 px-2.5 py-1.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-stone-100 transition hover:border-amber-300/50 hover:bg-amber-300/20"
                    >
                      Update
                    </a>
                  {/if}

                  <div class="flex flex-1 items-start gap-3">
                    <img
                      src={(item.imageUrl || item.imageCandidates?.[0] || fallbackImage)}
                      alt={item.name}
                      loading="lazy"
                      data-image-index="0"
                      data-candidates={JSON.stringify(item.imageUrl ? [item.imageUrl, ...(item.imageCandidates ?? [])] : (item.imageCandidates ?? []))}
                      on:error={handleImageError}
                      class="h-20 w-20 flex-none rounded-xl object-cover"
                    />
                    <a href={item.href} class="min-w-0 flex-1">
                      <span class="block truncate text-sm font-semibold text-white">{item.name}</span>
                      <span class="mt-1 block text-xs text-stone-400">{item.collectionLabel}{item.meta ? ` • ${item.meta}` : ''}</span>
                    </a>
                    <span aria-hidden="true" class="text-stone-400">→</span>
                  </div>
                </div>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

    </div>
  </section>
{:else}
<section class="mx-auto flex min-h-[calc(100vh-6rem)] max-w-6xl flex-col justify-start pt-3 pb-8 sm:pt-4 sm:pb-12">
  <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
    <div class="p-2 sm:p-4">
      <h1 class="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
        The fastest way to find what you need behind the bar.
      </h1>

      <p class="mt-5 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg">
        BarBrain is a visual bartender reference that helps you recognize bottles, discover cocktails, and quickly access beer, wine, food, and dessert information. Create an account to get started or sign in to continue.
      </p>

      {#if getNoticeMessage(data.notice)}
        <div class="mt-6 inline-flex rounded-full border border-amber-400/20 bg-amber-300/10 px-4 py-2 text-sm text-amber-100">
          {getNoticeMessage(data.notice)}
        </div>
      {/if}

      <div class="mt-8 flex flex-wrap gap-3">
        {#each quickActions as action}
          <button
            type="button"
            on:click={() => (activeAuth = action.action)}
            class={`inline-flex rounded-2xl px-5 py-3 text-sm font-medium transition ${action.tone}`}
          >
            {action.label}
          </button>
        {/each}
      </div>

    </div>

    <div class="rounded-[2.5rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur sm:p-8">
      <details class="group" aria-label="Visual Bartender Reference">
        <summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-left marker:content-none">
          <div>
            <p class="text-sm uppercase tracking-[0.45em] text-amber-200/70">BarBrain</p>
            <h2 class="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Visual Bartender Reference</h2>
          </div>
          <span class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl text-stone-200 transition group-open:rotate-45">
            +
          </span>
        </summary>

        <div class="mt-8 rounded-[1.5rem] border border-white/10 bg-black/30 p-4 shadow-inner shadow-black/20">
          <div class="rounded-2xl border border-white/10 bg-[#121218] p-3">
            <div class="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <p class="text-xs uppercase tracking-[0.2em] text-stone-400">Sample Interface</p>
              <span class="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2 py-1 text-[0.65rem] uppercase tracking-[0.18em] text-emerald-100">
                Demo
              </span>
            </div>

            <div class="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-300">
              Search: Espresso Martini
            </div>

            <div class="mt-3 flex flex-wrap gap-2 text-xs">
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Cocktails</span>
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Beer</span>
              <span class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-stone-300">Wine</span>
            </div>

            <ul class="mt-3 space-y-2">
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">Espresso Martini</p>
                <p class="text-xs text-stone-400">Vodka, coffee liqueur, espresso</p>
              </li>
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">Old Fashioned</p>
                <p class="text-xs text-stone-400">Bourbon, sugar, bitters, orange peel</p>
              </li>
              <li class="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <p class="text-sm font-medium text-white">House Cabernet</p>
                <p class="text-xs text-stone-400">Red wine, dry, full-bodied</p>
              </li>
            </ul>
          </div>
        </div>
      </details>

      {#if activeAuth}
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
          <div class="w-full max-w-xl rounded-[2rem] border border-white/10 bg-[#111114] p-6 shadow-2xl shadow-black/60 sm:p-8">
            <div class="flex items-start justify-between gap-4">
              <div>
                <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">{authFields[activeAuth].eyebrow}</p>
                <h2 id="auth-modal-title" class="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {authFields[activeAuth].title}
                </h2>
              </div>
              <button
                type="button"
                class="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
                on:click={() => (activeAuth = null)}
                aria-label="Close auth modal"
              >
                Close
              </button>
            </div>

            {#if activeAuth === 'register'}
              <form class="mt-6 space-y-4" method="POST" action="?/register">
                {#if form?.message}
                  <p class="rounded-2xl border border-amber-400/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">{form.message}</p>
                {/if}

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Full name</span>
                  <input name="name" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="text" placeholder="Your name" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Email</span>
                  <input name="email" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="email" placeholder="name@theguildbar.com" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Password</span>
                  <input name="password" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="password" placeholder="Create a password" />
                </label>

                <input type="hidden" name="redirectTo" value={data.redirectTo} />

                <button class="w-full rounded-2xl bg-emerald-500 px-5 py-3 font-medium text-stone-950 transition hover:bg-emerald-400" type="submit">
                  {authFields.register.button}
                </button>
              </form>
            {:else}
              <form class="mt-6 space-y-4" method="POST" action="?/login">
                {#if form?.message}
                  <p class="rounded-2xl border border-amber-400/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">{form.message}</p>
                {/if}

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Email</span>
                  <input name="email" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="email" placeholder="name@theguildbar.com" />
                </label>

                <label class="block space-y-2 text-sm text-stone-300">
                  <span>Password</span>
                  <input name="password" class="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none placeholder:text-stone-500" type="password" placeholder="••••••••" />
                </label>

                <input type="hidden" name="redirectTo" value={data.redirectTo} />

                <button class="w-full rounded-2xl bg-amber-400 px-5 py-3 font-medium text-stone-950 transition hover:bg-amber-300" type="submit">
                  {authFields.login.button}
                </button>
              </form>
            {/if}

            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-400">
              <p>
                {#if activeAuth === 'register'}
                  Already have an account?
                {:else}
                  Need an account?
                {/if}
              </p>
              <button
                type="button"
                class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-stone-200 transition hover:bg-white/10"
                on:click={() => (activeAuth = activeAuth === 'register' ? 'login' : 'register')}
              >
                {#if activeAuth === 'register'}
                  Sign in instead
                {:else}
                  Create account instead
                {/if}
              </button>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</section>
{/if}
