<script lang="ts">
  import '../app.css';
  import { browser } from '$app/environment';
  import { page } from '$app/stores';
  import { catalogNavigation } from '$lib/navigation';

  export let data;

  let lastDebugSnapshot = '';
  const DASHBOARD_VIEWS = ['overall', 'server', 'quick', 'custom'];
  const modeThemes = {
    overall: {
      tint: 'rgba(59, 130, 246, 0.16)',
      baseTop: '#070708',
      baseMid: '#0d0d11',
      baseBottom: '#111114',
      accentBg: 'rgba(59, 130, 246, 0.78)',
      accentBorder: 'rgba(147, 197, 253, 0.52)',
      accentText: '#eaf2ff',
      accentStrong: '#60a5fa',
      chipBg: 'rgba(59, 130, 246, 0.14)',
      chipBorder: 'rgba(147, 197, 253, 0.28)'
    },
    server: {
      tint: 'rgba(245, 158, 11, 0.1)',
      baseTop: '#040405',
      baseMid: '#07080b',
      baseBottom: '#0b0b0e',
      accentBg: 'rgba(245, 158, 11, 0.78)',
      accentBorder: 'rgba(252, 211, 77, 0.52)',
      accentText: '#2a1702',
      accentStrong: '#f59e0b',
      chipBg: 'rgba(245, 158, 11, 0.14)',
      chipBorder: 'rgba(252, 211, 77, 0.28)'
    },
    quick: {
      tint: 'rgba(16, 185, 129, 0.18)',
      baseTop: '#070708',
      baseMid: '#0d0d11',
      baseBottom: '#111114',
      accentBg: 'rgba(16, 185, 129, 0.78)',
      accentBorder: 'rgba(110, 231, 183, 0.52)',
      accentText: '#042317',
      accentStrong: '#10b981',
      chipBg: 'rgba(16, 185, 129, 0.14)',
      chipBorder: 'rgba(110, 231, 183, 0.28)'
    },
    custom: {
      tint: 'rgba(236, 72, 153, 0.16)',
      baseTop: '#070708',
      baseMid: '#0d0d11',
      baseBottom: '#111114',
      accentBg: 'rgba(236, 72, 153, 0.78)',
      accentBorder: 'rgba(244, 114, 182, 0.52)',
      accentText: '#2a0417',
      accentStrong: '#ec4899',
      chipBg: 'rgba(236, 72, 153, 0.14)',
      chipBorder: 'rgba(244, 114, 182, 0.28)'
    }
  };
  const adminNavigation = [
    { href: '/inventory', label: 'Inventory' },
    { href: '/admin/import', label: 'Import Data' }
  ];
  const serverNavigationLabels = ['Food', 'Cocktails', 'Beer', 'Wine', 'Desserts', 'Favorites'];
  const quickNavigationLabels = ['Cocktails', 'Beer', 'Wine', 'Food', 'Desserts'];
  $: debugSession = $page.url.searchParams.get('debugSession') === '1';
  $: debugSnapshot = {
    path: $page.url.pathname,
    user: data?.user ?? null,
    role: data?.role ?? null,
    isPrivileged: Boolean(data?.isPrivileged),
    canAccessImport: Boolean(data?.canAccessImport),
    timestamp: new Date().toISOString()
  };

  $: if (browser && debugSession) {
    const serialized = JSON.stringify(debugSnapshot);
    if (serialized !== lastDebugSnapshot) {
      lastDebugSnapshot = serialized;
      console.info('[client.session]', debugSnapshot);
    }
  }

  const dashboardViewOptions = [
    { value: 'overall', label: 'Admin' },
    { value: 'server', label: 'Server' },
    { value: 'quick', label: 'Quick Server' },
    { value: 'custom', label: 'Custom' }
  ];

  $: activeDashboardView = DASHBOARD_VIEWS.includes(String(data?.dashboardView))
    ? String(data?.dashboardView)
    : 'overall';
  $: modeTheme = modeThemes[activeDashboardView as keyof typeof modeThemes] ?? modeThemes.overall;
  $: appBackground = `radial-gradient(circle_at_top, ${modeTheme.tint}, transparent 32%), linear-gradient(180deg, ${modeTheme.baseTop} 0%, ${modeTheme.baseMid} 40%, ${modeTheme.baseBottom} 100%)`;
  $: dashboardViewQuery = data?.user ? `view=${encodeURIComponent(activeDashboardView)}` : '';
  $: homeHref = data?.user ? `/dashboard?${dashboardViewQuery}` : '/';
  $: activeDashboardViewLabel = dashboardViewOptions.find((item) => item.value === activeDashboardView)?.label ?? 'Admin';
  $: currentPath = $page.url.pathname;

  function pathFromHref(href: string) {
    return href.split('?')[0]?.split('#')[0] ?? href;
  }

  function activePillStyle(active: boolean) {
    if (!active) return '';
    return `border-color:${modeTheme.accentBorder};background:${modeTheme.chipBg};color:${modeTheme.accentText};`;
  }

  function dashboardPillStyle(active: boolean, href: string) {
    const isDashboard = pathFromHref(href) === '/dashboard';
    if (!isDashboard) return activePillStyle(active);
    if (active) {
      return `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:${modeTheme.accentText};box-shadow:0 0 0 1px ${modeTheme.accentBorder} inset;`;
    }
    return `border-color:${modeTheme.accentBorder};background:rgba(255,255,255,0.12);color:#ffffff;box-shadow:0 0 0 1px ${modeTheme.chipBorder} inset;`;
  }

  function userChipStyle() {
    return `border-color:${modeTheme.accentStrong};background:rgba(255,255,255,0.14);color:#f8fafc;box-shadow:0 0 0 1px ${modeTheme.chipBorder} inset;`;
  }

  function userBadgeStyle() {
    return `border-color:${modeTheme.accentBorder};background:${modeTheme.chipBg};color:#f8fafc;`;
  }

  function activeToggleStyle(active: boolean) {
    if (!active) return '';
    return `border-color:${modeTheme.accentBorder};background:${modeTheme.accentBg};color:${modeTheme.accentText};`;
  }

  function isActiveNav(href: string) {
    return currentPath === pathFromHref(href);
  }

  function withActiveView(href: string) {
    if (!data?.user || !dashboardViewQuery) return href;
    return href.includes('?') ? `${href}&${dashboardViewQuery}` : `${href}?${dashboardViewQuery}`;
  }

  function orderedCatalogNavigation(labels: string[]) {
    return labels
      .map((label) => catalogNavigation.find((item) => item.label === label))
      .filter((item): item is (typeof catalogNavigation)[number] => Boolean(item));
  }

  $: customNavigation =
    Array.isArray(data?.dashboardCustomSelection) && data.dashboardCustomSelection.length > 0
      ? data.dashboardCustomSelection
          .map((href: string) => catalogNavigation.find((item) => item.href === href))
          .filter((item): item is (typeof catalogNavigation)[number] => Boolean(item))
          .filter((item) => item.href !== '/admin/import')
      : orderedCatalogNavigation(quickNavigationLabels);

  $: filteredNavigation =
    activeDashboardView === 'server'
      ? orderedCatalogNavigation(serverNavigationLabels)
      : activeDashboardView === 'quick'
        ? orderedCatalogNavigation(quickNavigationLabels)
      : activeDashboardView === 'custom'
        ? customNavigation
        : orderedCatalogNavigation(quickNavigationLabels);

  $: mainNavigation =
    data?.user && activeDashboardView === 'overall'
      ? adminNavigation.map((item) => ({ ...item, href: withActiveView(item.href) }))
      : [
          { href: withActiveView('/dashboard'), label: data?.user ? 'Dashboard' : 'Home' },
          ...filteredNavigation.map((item) => ({ ...item, href: withActiveView(item.href) }))
        ];
</script>

<svelte:head>
  <title>BarBrain</title>
  <meta
    name="description"
    content="BarBrain is a bartender reference platform for spirits, cocktails, food, and inventory workflows."
  />
</svelte:head>

<div class="min-h-screen text-stone-100" style={`background:${appBackground};`}>

  <div class="min-w-0 flex-1">
  <header class="mx-auto flex w-full max-w-7xl items-start justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
    <div class="min-w-0 w-full lg:w-auto">
      <a href={homeHref} class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div class="grid h-28 w-36 overflow-hidden rounded-2xl border-0 bg-transparent shadow-none sm:h-32 sm:w-40 md:h-36 md:w-44 lg:h-40 lg:w-48 sm:rounded-3xl sm:border-0 sm:bg-transparent sm:shadow-none">
          <img
            src="/images/assests/Bar%20Brain.png"
            alt="BarBrain logo"
            class="h-full w-full object-contain"
          />
        </div>
        <div>
          <p class="hidden text-base font-semibold uppercase tracking-[0.3em] md:block" style={`color:${modeTheme.accentStrong};text-shadow:0 0 14px ${modeTheme.chipBg};`}>
            BarBrain
          </p>
          <p class="text-sm text-stone-400">Bartender reference system</p>
        </div>
      </a>

      {#if data?.user}
          <details class="group mt-3 w-full rounded-2xl border border-white/10 bg-white/5 p-3" open={$page.url.pathname === '/dashboard'}>
          <summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-white">
            <span>Mode: {activeDashboardViewLabel}</span>
            <span class="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-stone-300 transition group-open:rotate-180" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" class="h-3 w-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 7.5l5 5 5-5" />
              </svg>
            </span>
            <span class="sr-only">Toggle</span>
          </summary>

          <form method="POST" action="/dashboard?/setView" class="mt-3">
            <fieldset class="grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Dashboard mode filters">
              {#each dashboardViewOptions as option}
                <label class={`flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-medium transition ${activeDashboardView === option.value ? '' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white'}`} style={activeToggleStyle(activeDashboardView === option.value)}>
                  <input
                    type="radio"
                    name="view"
                    value={option.value}
                    checked={activeDashboardView === option.value}
                    on:change={(event) => {
                      const form = (event.currentTarget as HTMLInputElement).form;
                      form?.requestSubmit();
                    }}
                    class="h-4 w-4 border-white/30 bg-transparent"
                    style={`accent-color:${modeTheme.accentStrong};`}
                  />
                  <span>{option.label}</span>
                </label>
              {/each}
            </fieldset>
          </form>
        </details>
      {/if}
    </div>

      <div class="flex items-center gap-3">
      {#if data?.user}
        <details class="group relative">
          <summary class="flex cursor-pointer list-none items-center gap-3 rounded-full border px-4 py-2 text-sm transition" style={userChipStyle()}>
            <span class="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold uppercase" style={`background:${modeTheme.accentBg};color:${modeTheme.accentText};`}>
              {data.user.name.slice(0, 2)}
            </span>
            <span class="sr-only">{data.user.name}</span>
            <span class="hidden text-left leading-tight sm:block">
              <span class="block font-medium text-white">{data.user.name}</span>
              <span class="block text-[0.7rem] uppercase tracking-[0.25em] text-stone-200/90">{data.role}</span>
            </span>
          </summary>

          <div class="absolute right-0 mt-3 w-72 rounded-[1.5rem] border border-white/10 bg-[#111114] p-3 shadow-2xl shadow-black/50">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.3em] text-stone-500">Signed in</p>
              <p class="mt-2 text-base font-medium text-white">{data.user.name}</p>
              <p class="mt-1 text-sm text-stone-400">{data.user.email}</p>
              <p class="mt-2 inline-flex rounded-full border px-3 py-1 text-xs uppercase tracking-[0.25em]" style={userBadgeStyle()}>
                {data.role}
              </p>
            </div>

            <form method="POST" action="/logout" class="mt-3">
              <button
                type="submit"
                class="flex w-full items-center justify-center rounded-2xl bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Log out
              </button>
            </form>
          </div>
        </details>
      {:else}
        <div class="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur">
          <a
            href="/?auth=login"
            class="rounded-full px-4 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
          >
            Sign in
          </a>
          <a
            href="/?auth=register"
            class="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-stone-950 transition hover:bg-emerald-400"
          >
            Create account
          </a>
        </div>
      {/if}
    </div>
  </header>

  <div class="mx-auto w-full max-w-7xl px-4 pb-2 sm:px-6 lg:px-8">
    <nav class="grid grid-cols-2 gap-2 rounded-[1.5rem] border border-white/10 bg-white/5 p-2 backdrop-blur sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center">
      {#each mainNavigation as item}
        <a
          href={item.href}
          class={`flex items-center justify-center rounded-2xl border px-4 py-3 text-sm transition lg:w-auto ${pathFromHref(item.href) === '/dashboard' ? 'font-semibold' : ''} ${isActiveNav(item.href) ? '' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
          style={dashboardPillStyle(isActiveNav(item.href), item.href)}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>

  <main class="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
    <slot />
  </main>
  </div>

  {#if debugSession}
    <aside class="fixed bottom-4 left-4 z-[60] max-h-[45vh] w-[calc(100vw-2rem)] max-w-lg overflow-auto rounded-2xl border bg-[#0f1411]/95 p-4 text-xs shadow-2xl shadow-black/60" style={`border-color:${modeTheme.chipBorder};color:${modeTheme.accentText};`}>
      <p class="text-[0.65rem] uppercase tracking-[0.25em]" style={`color:${modeTheme.accentText};`}>Client Session Debug</p>
      <p class="mt-2 text-[0.7rem] text-stone-300">Enabled via <span class="font-semibold" style={`color:${modeTheme.accentText};`}>?debugSession=1</span></p>
      <pre class="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/30 p-3 text-[0.72rem] leading-5 text-emerald-100">{JSON.stringify(debugSnapshot, null, 2)}</pre>
    </aside>
  {/if}
</div>
