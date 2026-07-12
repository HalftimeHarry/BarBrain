<script lang="ts">
  import { catalogNavigation } from '$lib/navigation';
  import type { DashboardView } from '$lib/models/pocketbase/schemas';

  export let data;

  let query = '';

  const viewMetadata: Record<DashboardView, { label: string; tagline: string; description: string }> = {
    overall: {
      label: 'Overall',
      tagline: 'Everything in one sweep',
      description: 'All catalog sections with a fast search surface.'
    },
    floor: {
      label: 'Floor',
      tagline: 'Service-first layout',
      description: 'Quick access for the busiest floor actions and reference points.'
    },
    service: {
      label: 'Bar',
      tagline: 'Backbar and support',
      description: 'Focused on the items staff reach for during service.'
    },
    custom: {
      label: 'Custom',
      tagline: 'Your saved layout',
      description: 'A per-user selection stored in PocketBase and restored on sign-in.'
    }
  };

  const floorLayout = [
    { label: 'Appetizers', href: '/food#appetizers' },
    { label: 'Small plates', href: '/food#small-plates' },
    { label: 'Pairings', href: '/food#pairings' },
    { label: 'Allergens', href: '/food#allergens' }
  ];
  const serviceLayout = ['Spirits', 'Cocktails', 'Food', 'Desserts', 'Library', 'Import Data'];

  $: activeView = data?.dashboardView ?? 'overall';
  $: customSelection = data?.dashboardCustomSelection ?? [];

  $: selectedNavigation = catalogNavigation.filter((item) => customSelection.includes(item.href));
  $: displayNavigation =
    activeView === 'custom'
      ? selectedNavigation.length > 0
        ? selectedNavigation
        : catalogNavigation.slice(0, 6)
      : activeView === 'floor'
        ? floorLayout
        : activeView === 'service'
          ? catalogNavigation.filter((item) => serviceLayout.includes(item.label))
          : catalogNavigation;

  $: filteredNavigation = displayNavigation.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.label.toLowerCase().includes(q);
  });

  $: customEditorNavigation = catalogNavigation.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return item.label.toLowerCase().includes(q);
  });

  function cardDescription(view: DashboardView, item: { label: string }) {
    if (view === 'overall') return `Open ${item.label.toLowerCase()} data`;
    if (view === 'floor') return '';
    if (view === 'service') return 'Backbar support and reference items.';
    return `Add or remove ${item.label.toLowerCase()} from your saved layout`;
  }
</script>

<svelte:head>
  <title>Dashboard - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[18rem_1fr] lg:items-start">
    <aside class="rounded-[2rem] border border-white/10 bg-black/30 p-5 shadow-2xl shadow-black/30 sm:p-6 lg:sticky lg:top-6">
      <form method="GET" action="/dashboard" class="space-y-4">
        <div>
          <p class="text-xs uppercase tracking-[0.3em] text-amber-200/70">Dashboard filters</p>
          <p class="mt-2 text-sm text-stone-300">Choose what the body shows.</p>
        </div>

        <details class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-stone-300" open={activeView === 'overall'}>
          <summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-white">
            <span>Overall</span>
            <span class="text-xs uppercase tracking-[0.25em] text-stone-500">Collapsible</span>
          </summary>

          <div class="mt-3 space-y-3">
            <p class="text-sm text-stone-300">{viewMetadata.overall.description}</p>
            <button
              type="submit"
              name="view"
              value="overall"
              class={`inline-flex w-full items-center justify-start rounded-2xl border px-4 py-3 text-sm font-medium transition ${activeView === 'overall' ? 'border-emerald-400/40 bg-emerald-400 text-stone-950' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
            >
              Use Overall
            </button>
          </div>
        </details>

        <nav aria-label="Dashboard view filters" class="grid gap-2">
          {#each [['floor', viewMetadata.floor], ['service', viewMetadata.service], ['custom', viewMetadata.custom]] as [view, meta]}
            <button
              type="submit"
              name="view"
              value={view}
              class={`inline-flex w-full items-center justify-start rounded-2xl border px-4 py-3 text-sm font-medium transition ${activeView === view ? 'border-emerald-400/40 bg-emerald-400 text-stone-950' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white'}`}
            >
              {meta.label}
            </button>
          {/each}
        </nav>

        <label class="flex items-center gap-3 text-sm text-stone-300">
          <input
            type="checkbox"
            name="maintain"
            value="1"
            checked={data.maintainView}
            class="h-4 w-4 rounded border-white/20 bg-transparent text-emerald-400 focus:ring-emerald-400"
          />
          <span>Use this as default</span>
        </label>

        <div class="text-left">
          <p class="text-[0.65rem] uppercase tracking-[0.25em] text-stone-500 sm:text-xs">Default view</p>
          <p class="mt-1 text-sm text-white sm:text-base">{viewMetadata[activeView].label}</p>
        </div>
      </form>
    </aside>

    <div class="space-y-8">
      <div class="rounded-[2rem] border border-white/10 bg-black/30 p-5 shadow-2xl shadow-black/30 sm:p-6">
        <div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div class="hidden rounded-[1.5rem] border border-white/10 bg-white/5 p-4 sm:block">
            <p class="text-xs uppercase tracking-[0.25em] text-stone-500">Custom items</p>
            <p class="mt-2 text-base text-white">{customSelection.length} saved</p>
          </div>
          <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 sm:col-span-2 xl:col-span-1">
            <p class="text-xs uppercase tracking-[0.25em] text-stone-500">Search</p>
            <input
              id="dashboard-search"
              type="search"
              bind:value={query}
              placeholder="Find spirits, cocktails, beer, wine, food, desserts, favorites, import..."
              class="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-base text-white outline-none placeholder:text-stone-500"
            />
          </div>
        </div>

        {#if activeView === 'custom'}
          <div class="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <form method="POST" action="?/saveCustom" class="order-1 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 lg:order-2">
              <p class="text-xs uppercase tracking-[0.25em] text-stone-500">Sections</p>
              <p class="mt-1 text-sm text-stone-300">Choose the sections you want in your saved view.</p>

              <div class="mt-4 grid gap-2">
                {#each customEditorNavigation as item}
                  <label class="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white transition hover:border-amber-400/30 hover:bg-amber-300/10">
                    <input
                      type="checkbox"
                      name="customItem"
                      value={item.href}
                      checked={customSelection.includes(item.href)}
                      class="h-4 w-4 rounded border-white/20 bg-transparent text-emerald-400 focus:ring-emerald-400"
                    />
                    <span class="text-lg">{item.icon}</span>
                    <span>{item.label}</span>
                  </label>
                {/each}
              </div>

              <button
                type="submit"
                class="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-stone-950 transition hover:bg-emerald-300"
              >
                Save custom layout
              </button>
            </form>

            <div class="order-2 rounded-[1.5rem] border border-white/10 bg-white/5 p-4 lg:order-1">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <p class="text-xs uppercase tracking-[0.25em] text-stone-500">Saved layout</p>
                  <p class="mt-1 text-sm text-stone-300">These sections are pulled from your PocketBase profile.</p>
                </div>
              </div>

              {#if selectedNavigation.length === 0}
                <p class="mt-4 text-sm text-stone-400">No custom items saved yet. Pick a few sections on the right, then save.</p>
              {:else}
                <div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {#each selectedNavigation as item}
                    <a
                      href={item.href}
                      class="group rounded-[1.5rem] border border-white/10 bg-black/20 p-4 transition hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10"
                    >
                      <div class="text-2xl">{item.icon}</div>
                      <p class="mt-3 text-sm font-medium text-white">{item.label}</p>
                      <p class="mt-1 text-xs text-stone-400">{cardDescription('custom', item)}</p>
                    </a>
                  {/each}
                </div>
              {/if}
            </div>
          </div>
        {:else}
          {#if filteredNavigation.length === 0}
            <p class="mt-4 text-sm text-stone-400">No matching section found.</p>
          {/if}

          <div class="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3">
            {#each filteredNavigation as item}
              <a
                href={item.href}
                class={`group rounded-[1.5rem] border border-white/10 bg-white/5 p-3 transition hover:-translate-y-0.5 hover:border-amber-400/30 hover:bg-amber-300/10 sm:p-4 ${activeView === 'floor' ? 'flex flex-col items-center text-center' : 'text-left'}`}
              >
                <div class={`text-xl sm:text-2xl ${activeView === 'floor' ? 'mx-auto' : ''}`}>{item.icon ?? '🍽'}</div>
                <p class={`mt-2 text-sm font-medium text-white sm:mt-3 ${activeView === 'floor' ? 'text-center' : ''}`}>{item.label}</p>
                {#if activeView !== 'floor' && activeView !== 'custom'}
                  <p class="mt-1 text-[0.7rem] leading-5 text-stone-400 sm:text-xs">{cardDescription(activeView, item)}</p>
                {/if}
              </a>
            {/each}
          </div>
        {/if}
      </div>

      <div class="grid gap-2 sm:grid-cols-3 sm:gap-3">
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-3 text-left sm:p-4">
          <p class="text-[0.65rem] uppercase tracking-[0.25em] text-stone-500 sm:text-xs">Role</p>
          <p class="mt-1 text-sm text-white sm:mt-2 sm:text-base">{data.role ?? 'member'}</p>
        </div>
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-3 text-left sm:p-4">
          <p class="text-[0.65rem] uppercase tracking-[0.25em] text-stone-500 sm:text-xs">Import access</p>
          <p class="mt-1 text-sm text-white sm:mt-2 sm:text-base">{data.canAccessImport ? 'Enabled' : 'Restricted'}</p>
        </div>
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-3 text-left sm:p-4">
          <p class="text-[0.65rem] uppercase tracking-[0.25em] text-stone-500 sm:text-xs">Account</p>
          <p class="mt-1 text-sm text-white sm:mt-2 sm:text-base">{data.user.email}</p>
        </div>
      </div>
    </div>
  </div>
</section>
