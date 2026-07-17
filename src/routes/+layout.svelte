<script lang="ts">
  import '../app.css';
  import { browser } from '$app/environment';
  import { page } from '$app/stores';
  import { catalogNavigation } from '$lib/navigation';
  import { ModeController, ModeFactory, ModeUrlController } from '$lib/mode/mode-controller';
  import { DEFAULT_SERVICE_SHORTCUTS, FOOD_SERVICE_SHORTCUTS, LIBRARY_SERVICE_SHORTCUTS, WINE_SERVICE_SHORTCUTS } from '$lib/mode/service-shortcuts';

  export let data;

  let lastDebugSnapshot = '';
  let modeController: ModeController;
  let filteredNavigation = [];
  let adminNavigation = [];
  let dashboardViewOptions = [];
  let hasModeSelection = false;
  let userMenuDetails: HTMLDetailsElement | null = null;
  let mobileModeModalOpen = false;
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

  $: activeDashboardView = ModeFactory.normalize(data?.dashboardView);
  $: modeController = new ModeController(
    activeDashboardView,
    catalogNavigation,
    Array.isArray(data?.dashboardCustomSelection) ? data.dashboardCustomSelection : []
  );
  $: dashboardViewOptions = modeController.getModeOptions();
  $: hasModeSelection = dashboardViewOptions.length > 1;
  $: modeTheme = modeController.getTheme();
  $: appBackground = `radial-gradient(circle_at_top, ${modeTheme.tint}, transparent 32%), linear-gradient(180deg, ${modeTheme.baseTop} 0%, ${modeTheme.baseMid} 40%, ${modeTheme.baseBottom} 100%)`;
  $: dashboardViewQuery = data?.user ? 'view=all' : '';
  $: modeRedirectTarget = ModeUrlController.createRedirectTarget($page.url.pathname, $page.url.searchParams);
  $: homeHref = '/?view=all';
  $: activeDashboardViewLabel = modeController.getActiveModeLabel();
  $: currentPath = $page.url.pathname;
  $: normalizedCurrentPath = normalizePathname(currentPath);
  $: currentHash = $page.url.hash;
  $: currentSearchParams = new URLSearchParams($page.url.searchParams);
  $: isCocktailsRoute = currentPath.startsWith('/cocktails');
  $: isFoodRoute = currentPath.startsWith('/food');
  $: isLibraryRoute = currentPath.startsWith('/library');
  $: isWineRoute = currentPath.startsWith('/wine');
  $: serviceQuickLinks = isFoodRoute
    ? FOOD_SERVICE_SHORTCUTS
    : isCocktailsRoute
      ? DEFAULT_SERVICE_SHORTCUTS
      : isLibraryRoute
        ? LIBRARY_SERVICE_SHORTCUTS
      : isWineRoute
        ? WINE_SERVICE_SHORTCUTS
        : [];
  $: hasServiceShortcuts = serviceQuickLinks.length > 0;
  $: shortcutsOpen = hasServiceShortcuts && (isCocktailsRoute || isFoodRoute || isLibraryRoute || isWineRoute);
  $: shortcutsLabel = isLibraryRoute ? 'Filter' : 'Service shortcuts';

  function normalizePathname(pathname: string) {
    if (!pathname) return '/';
    const prefixedPathname = pathname.startsWith('/') ? pathname : `/${pathname}`;
    const trimmed = prefixedPathname.replace(/\/+$/, '');
    return trimmed || '/';
  }

  function pathFromHref(href: string) {
    try {
      const url = new URL(href, 'http://barbrain.local');
      return normalizePathname(url.pathname);
    } catch {
      const rawPath = href.split('?')[0]?.split('#')[0]?.trim() ?? '';
      if (!rawPath) return '';
      return normalizePathname(rawPath);
    }
  }

  function topLevelSection(pathname: string) {
    const normalized = normalizePathname(pathname);
    if (normalized === '/') return '';
    return normalized.split('/')[1] ?? '';
  }

  function catalogSectionFromPath(pathname: string) {
    const normalized = normalizePathname(pathname);
    const parts = normalized.split('/').filter(Boolean);

    if (parts[0] === 'library') {
      return parts[1] ?? '';
    }

    return parts[0] ?? '';
  }

  function activePillStyle(active: boolean) {
    if (!active) return '';
    return `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:#ffffff;box-shadow:0 0 0 1px ${modeTheme.accentBorder} inset, 0 10px 20px rgba(0,0,0,0.28);font-weight:700;`;
  }

  function dashboardPillStyle(active: boolean, href: string) {
    const isDashboard = pathFromHref(href) === '/dashboard';
    if (!isDashboard) return activePillStyle(active);
    if (active) {
      return `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:#ffffff;box-shadow:0 0 0 1px ${modeTheme.accentBorder} inset, 0 10px 20px rgba(0,0,0,0.28);font-weight:700;`;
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
    return `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:${modeTheme.accentText};box-shadow:0 0 0 2px ${modeTheme.accentBorder} inset, 0 10px 20px rgba(0,0,0,0.3);font-weight:700;`;
  }

  function isActiveNav(href: string) {
    const targetPath = pathFromHref(href);
    if (!targetPath) return false;
    if (targetPath === '/') return normalizedCurrentPath === '/';

    const targetSection = catalogSectionFromPath(targetPath);
    const currentSection = normalizedCurrentPath === '/' ? ($page.url.searchParams.get('section') ?? '') : catalogSectionFromPath(normalizedCurrentPath);

    if (targetSection && currentSection) {
      return targetSection === currentSection;
    }

    return normalizedCurrentPath === targetPath;
  }

  function isActiveQuickLink(href: string) {
    let targetUrl: URL;

    try {
      targetUrl = new URL(href, 'http://barbrain.local');
    } catch {
      return false;
    }

    if (normalizePathname(targetUrl.pathname) !== normalizedCurrentPath) return false;

    const relevantKeys = new Set<string>(['q']);
    for (const key of targetUrl.searchParams.keys()) {
      if (key === 'view') continue;
      relevantKeys.add(key);
    }

    for (const key of relevantKeys) {
      const targetValue = targetUrl.searchParams.get(key) ?? '';
      const currentValue = currentSearchParams.get(key) ?? '';
      const normalizedTargetValue = key === 'q' ? targetValue.trim().toLowerCase() : targetValue;
      const normalizedCurrentValue = key === 'q' ? currentValue.trim().toLowerCase() : currentValue;

      if (normalizedCurrentValue !== normalizedTargetValue) {
        return false;
      }
    }

    if (!targetUrl.hash) return true;
    return currentHash === targetUrl.hash;
  }

  function isActiveServiceShortcut(link: { href: string }) {
    const renderedHref = withActiveView(link.href);

    if (isWineRoute) {
      let targetUrl: URL;
      try {
        targetUrl = new URL(renderedHref, 'http://barbrain.local');
      } catch {
        return false;
      }

      if (normalizePathname(targetUrl.pathname) !== normalizedCurrentPath) return false;

      const targetQ = (targetUrl.searchParams.get('q') ?? '').trim().toLowerCase();
      const currentQ = (currentSearchParams.get('q') ?? '').trim().toLowerCase();
      return targetQ === currentQ;
    }

    return isActiveQuickLink(renderedHref);
  }

  function isEmphasizedServiceShortcut(link: { href: string }) {
    return isActiveServiceShortcut(link);
  }

  function withActiveView(href: string) {
    if (!data?.user) return href;
    return ModeUrlController.applyView(href, activeDashboardView, '/dashboard');
  }

  function closeUserMenuOnOutsideClick(event: MouseEvent) {
    if (!userMenuDetails?.open) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (!userMenuDetails.contains(target)) {
      userMenuDetails.removeAttribute('open');
    }
  }

  function openMobileModeModal() {
    mobileModeModalOpen = true;
  }

  function closeMobileModeModal() {
    mobileModeModalOpen = false;
  }

  function handleGlobalKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      closeMobileModeModal();
    }
  }

  $: filteredNavigation = modeController.getModeNavigation();
  $: adminNavigation = modeController.getAdminNavigation();

  $: mainNavigation =
    data?.user && activeDashboardView === 'overall'
      ? adminNavigation.map((item) => ({ ...item, href: withActiveView(item.href) }))
      : filteredNavigation.map((item) => ({ ...item, href: withActiveView(item.href) }));
  $: isSinglePrimaryNav = mainNavigation.length === 1;
</script>

<svelte:head>
  <title>BarBrain</title>
  <meta
    name="description"
    content="BarBrain is a bartender reference platform for spirits, cocktails, food, and inventory workflows."
  />
</svelte:head>

<svelte:window on:click={closeUserMenuOnOutsideClick} on:keydown={handleGlobalKeydown} />

<div class="min-h-screen text-stone-100" style={`background:${appBackground};`}>
  <div class="min-w-0 flex-1">
  <header class="relative mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:items-start sm:gap-4 sm:px-6 sm:py-5 lg:px-8">
    <div class="min-w-0 flex w-full flex-1 justify-center sm:justify-start lg:w-auto">
      <a href="/" class="flex items-center gap-2 sm:hidden">
        <div class="grid h-14 w-24 rounded-2xl border-0 bg-transparent shadow-none">
          <img
            src="/images/assests/Bar%20Brain.png"
            alt="BarBrain logo"
            class="h-full w-full object-contain"
          />
        </div>
        <div class="min-w-0">
          <p class="text-xs font-semibold uppercase tracking-[0.25em]" style={`color:${modeTheme.accentStrong};text-shadow:0 0 10px ${modeTheme.chipBg};`}>
            BarBrain
          </p>
        </div>
      </a>
      <a href={homeHref} class="hidden items-center gap-2 sm:flex sm:flex-row sm:items-center sm:gap-4">
        <div class="grid h-14 w-24 rounded-2xl border-0 bg-transparent shadow-none sm:h-32 sm:w-40 md:h-36 md:w-44 lg:h-40 lg:w-48 sm:rounded-3xl sm:border-0 sm:bg-transparent sm:shadow-none">
          <img
            src="/images/assests/Bar%20Brain.png"
            alt="BarBrain logo"
            class="h-full w-full object-contain"
          />
        </div>
        <div class="min-w-0">
          <p class="hidden text-base font-semibold uppercase tracking-[0.3em] md:block" style={`color:${modeTheme.accentStrong};text-shadow:0 0 14px ${modeTheme.chipBg};`}>
            BarBrain
          </p>
          <p class="hidden text-xs leading-tight text-stone-400 sm:block sm:text-sm">Bartender reference system</p>
        </div>
      </a>

        {#if data?.user && hasModeSelection}
          <details class="group mt-3 hidden w-full rounded-2xl border border-white/10 bg-white/5 p-3 sm:block" open={$page.url.pathname === '/dashboard'}>
          <summary class="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-white sm:gap-3 sm:text-sm">
            <span>Mode: {activeDashboardViewLabel}</span>
            <span class="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-stone-300 transition group-open:rotate-180" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" class="h-3 w-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 7.5l5 5 5-5" />
              </svg>
            </span>
            <span class="sr-only">Toggle</span>
          </summary>

          <form method="POST" action="/dashboard?/setView" class="mt-3">
            <input type="hidden" name="redirectTo" value={modeRedirectTarget} />
            <fieldset class="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2" aria-label="Dashboard mode filters">
              {#each dashboardViewOptions as option}
                <label class={`flex cursor-pointer items-center gap-1.5 rounded-2xl border px-2 py-1.5 text-xs font-medium transition sm:gap-2 sm:px-3 sm:py-2 sm:text-sm ${activeDashboardView === option.value ? '' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white'}`} style={activeToggleStyle(activeDashboardView === option.value)}>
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
                  <span
                    class={`h-2.5 w-2.5 rounded-full border transition ${activeDashboardView === option.value ? 'opacity-100' : 'opacity-40'}`}
                    aria-hidden="true"
                    style={
                      activeDashboardView === option.value
                        ? `background:${modeTheme.accentStrong};border-color:${modeTheme.accentBorder};box-shadow:0 0 0 3px ${modeTheme.chipBg};`
                        : 'border-color:rgba(255,255,255,0.35);'
                    }
                  ></span>
                  <span>{option.label}</span>
                </label>
              {/each}
            </fieldset>
          </form>
        </details>
      {/if}
    </div>

      <div class={`${data?.user ? 'absolute left-3 right-3 top-2 z-20 flex items-start justify-between sm:static sm:ml-auto sm:w-auto sm:items-center sm:justify-end sm:gap-3' : 'ml-auto flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3'}`}>
      {#if data?.user && hasModeSelection}
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-stone-100 transition hover:bg-white/15 sm:hidden"
          on:click={openMobileModeModal}
          aria-label="Open mode menu"
        >
            <svg viewBox="0 0 20 20" fill="none" class="h-5 w-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M3 5h14" />
              <path d="M3 10h14" />
              <path d="M3 15h14" />
            </svg>
            <span class="sr-only">Toggle menu</span>
        </button>

      {/if}

      {#if data?.user}
        <details class="group relative z-40" bind:this={userMenuDetails}>
          <summary class="flex cursor-pointer list-none items-center gap-3 rounded-full border px-4 py-2 text-sm transition hover:brightness-110" style={userChipStyle()}>
            <span class="grid h-8 w-8 place-items-center rounded-full text-xs font-semibold uppercase" style={`background:${modeTheme.accentBg};color:${modeTheme.accentText};`}>
              {data.user.name.slice(0, 2)}
            </span>
            <span class="sr-only">{data.user.name}</span>
            <span class="hidden text-left leading-tight sm:block">
              <span class="block font-medium text-white">{data.user.name}</span>
              <span class="block text-[0.7rem] uppercase tracking-[0.25em] text-stone-200/90">{data.role}</span>
            </span>
          </summary>

          <div class="absolute left-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-1.5rem))] rounded-[1.5rem] border border-white/10 bg-[#111114] p-3 shadow-2xl shadow-black/50 sm:w-72">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div class="flex items-center gap-3">
                <span class="grid h-11 w-11 flex-none place-items-center rounded-2xl text-sm font-semibold uppercase" style={`background:${modeTheme.accentBg};color:${modeTheme.accentText};`}>
                  {data.user.name.slice(0, 2)}
                </span>
                <div class="min-w-0">
                  <p class="text-[0.65rem] uppercase tracking-[0.3em] text-stone-500">Account</p>
                  <p class="truncate text-base font-semibold text-white">{data.user.name}</p>
                </div>
              </div>

              <div class="mt-3 flex items-center gap-2">
                <p class="truncate text-sm text-stone-400">{data.user.email}</p>
                <p class="inline-flex rounded-full border px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.22em]" style={userBadgeStyle()}>
                  {data.role}
                </p>
              </div>
            </div>

            <div class="mt-3 border-t border-white/10 pt-3">
              <form method="POST" action="/logout">
              <button
                type="submit"
                class="flex w-full items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-stone-100 transition hover:border-amber-300/40 hover:bg-amber-300/10 hover:text-white"
              >
                Log out
              </button>
              </form>
            </div>
          </div>
        </details>
      {:else}
        <div class="flex max-w-full items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur sm:gap-2">
          <a
            href="/?auth=login"
            class="whitespace-nowrap rounded-full px-3 py-1.5 text-xs text-stone-300 transition hover:bg-white/10 hover:text-white sm:px-4 sm:py-2 sm:text-sm"
          >
            Sign in
          </a>
          <a
            href="/?auth=register"
            class="whitespace-nowrap rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-medium text-stone-950 transition hover:bg-emerald-400 sm:px-4 sm:py-2 sm:text-sm"
          >
            Create account
          </a>
        </div>
      {/if}
    </div>
  </header>

  {#if data?.user && hasModeSelection && mobileModeModalOpen}
    <div class="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:hidden" role="dialog" aria-modal="true" aria-label="Mode selection" on:click={(event) => event.currentTarget === event.target && closeMobileModeModal()}>
      <div class="absolute inset-0 bg-black/70 backdrop-blur-[1px]"></div>
      <div class="relative w-full max-w-sm rounded-[1.25rem] border border-white/10 bg-[#111114] p-4 shadow-2xl shadow-black/60">
        <div class="flex items-center justify-between gap-3">
          <p class="text-xs uppercase tracking-[0.25em] text-stone-300">Select mode</p>
          <button type="button" class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-stone-200 transition hover:bg-white/10" on:click={closeMobileModeModal} aria-label="Close mode menu">
            <svg viewBox="0 0 20 20" fill="none" class="h-4 w-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M5 5l10 10" />
              <path d="M15 5L5 15" />
            </svg>
          </button>
        </div>

        <form method="POST" action="/dashboard?/setView" class="mt-3">
          <input type="hidden" name="redirectTo" value={modeRedirectTarget} />
          <fieldset class="grid grid-cols-2 gap-2" aria-label="Dashboard mode filters">
            {#each dashboardViewOptions as option}
              <label class={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2 py-2 text-xs font-medium transition ${activeDashboardView === option.value ? '' : 'border-white/10 bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white'}`} style={activeToggleStyle(activeDashboardView === option.value)}>
                <input
                  type="radio"
                  name="view"
                  value={option.value}
                  checked={activeDashboardView === option.value}
                  on:change={(event) => {
                    mobileModeModalOpen = false;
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
      </div>
    </div>
  {/if}

  <div class={`mx-auto w-full max-w-7xl px-3 pb-2 sm:hidden ${data?.user ? 'mt-4' : ''}`}>
    {#key currentPath}
      {#if (data?.user || currentPath !== '/') && mainNavigation.length > 0}
        <nav class={`grid ${isSinglePrimaryNav ? 'grid-cols-1' : 'grid-cols-3'} gap-1.5 rounded-[1.25rem] border border-white/10 bg-white/5 p-1.5 backdrop-blur`} aria-label="Primary navigation">
          {#each mainNavigation as item}
            <a
              href={item.href}
              aria-current={isActiveNav(item.href) ? 'page' : undefined}
              class={`flex items-center justify-center rounded-xl border px-2 transition ${isSinglePrimaryNav ? 'py-3 text-sm font-semibold' : 'py-1.5 text-[0.68rem]'} ${isActiveNav(item.href) ? 'border-amber-200 bg-amber-300 text-[#1f1300] font-bold ring-2 ring-amber-100/35' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
              style={dashboardPillStyle(isActiveNav(item.href), item.href)}
            >
              {item.label}
            </a>
          {/each}
        </nav>
      {/if}
    {/key}

    {#key `${currentPath}|${activeDashboardView}`}
      {#if data?.user && activeDashboardView === 'server' && hasServiceShortcuts}
        <details class="group mt-2 rounded-[1.25rem] border border-white/10 bg-black/20 p-1.5" open={shortcutsOpen}>
          <summary class="flex cursor-pointer list-none items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white">
            <span>{shortcutsLabel}</span>
            <span class="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-stone-300 transition group-open:rotate-180" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" class="h-3 w-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 7.5l5 5 5-5" />
              </svg>
            </span>
            <span class="sr-only">Toggle {shortcutsLabel.toLowerCase()}</span>
          </summary>

          <nav class="mt-2 grid grid-cols-2 gap-1.5" aria-label={shortcutsLabel}>
            {#each serviceQuickLinks as link}
              <a
                href={withActiveView(link.href)}
                  aria-current={isActiveServiceShortcut(link) ? 'page' : undefined}
                  class={`flex items-center justify-center rounded-xl border px-2 py-1.5 text-[0.68rem] transition ${isEmphasizedServiceShortcut(link) ? 'border-amber-200 bg-amber-300 text-[#1f1300] font-bold ring-2 ring-amber-100/35' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
                style={
                    isEmphasizedServiceShortcut(link)
                    ? `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:${modeTheme.accentText};box-shadow:0 0 0 1px ${modeTheme.accentBorder} inset, 0 10px 20px rgba(0,0,0,0.28);`
                    : ''
                }
              >
                {link.label}
              </a>
            {/each}
          </nav>
        </details>
      {/if}
    {/key}
  </div>

  <div class="mx-auto hidden w-full max-w-7xl px-3 pb-2 sm:block sm:px-6 lg:px-8">
    {#key currentPath}
      {#if (data?.user || currentPath !== '/') && mainNavigation.length > 0}
        <nav class={`${isSinglePrimaryNav ? 'grid grid-cols-1' : 'grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center'} gap-1.5 rounded-[1.5rem] border border-white/10 bg-white/5 p-1.5 backdrop-blur sm:gap-2 sm:p-2`} aria-label="Primary navigation">
          {#each mainNavigation as item}
            <a
              href={item.href}
              aria-current={isActiveNav(item.href) ? 'page' : undefined}
              class={`flex items-center justify-center rounded-2xl border px-2 text-xs transition sm:px-4 sm:text-sm ${isSinglePrimaryNav ? 'py-4 sm:py-4 text-base sm:text-base lg:w-full' : 'py-1.5 sm:py-3 lg:w-auto'} ${isActiveNav(item.href) ? 'border-amber-200 bg-amber-300 text-[#1f1300] shadow-lg shadow-black/35 font-bold ring-2 ring-amber-100/35' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
              style={dashboardPillStyle(isActiveNav(item.href), item.href)}
            >
              {item.label}
            </a>
          {/each}
        </nav>
      {/if}
    {/key}

    {#key `${currentPath}|${activeDashboardView}`}
      {#if data?.user && activeDashboardView === 'server' && hasServiceShortcuts}
        <details class="group mt-2 rounded-[1.5rem] border border-white/10 bg-black/20 p-1.5 sm:p-2" open={shortcutsOpen}>
          <summary class="flex cursor-pointer list-none items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white sm:px-4 sm:py-2 sm:text-sm">
            <span>{shortcutsLabel}</span>
            <span class="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-stone-300 transition group-open:rotate-180" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" class="h-3 w-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 7.5l5 5 5-5" />
              </svg>
            </span>
            <span class="sr-only">Toggle {shortcutsLabel.toLowerCase()}</span>
          </summary>

          <nav class="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2 lg:flex lg:flex-wrap lg:items-center" aria-label={shortcutsLabel}>
            {#each serviceQuickLinks as link}
              <a
                href={withActiveView(link.href)}
                aria-current={isActiveServiceShortcut(link) ? 'page' : undefined}
                class={`flex items-center justify-center rounded-2xl border px-2 py-1.5 text-xs transition sm:px-4 sm:py-2 sm:text-sm ${isEmphasizedServiceShortcut(link) ? 'border-amber-200 bg-amber-300 text-[#1f1300] font-bold shadow-lg shadow-black/35 ring-2 ring-amber-100/35' : 'border-white/10 bg-black/20 text-stone-300 hover:bg-white/10 hover:text-white'}`}
                style={
                  isEmphasizedServiceShortcut(link)
                    ? `border-color:${modeTheme.accentStrong};background:${modeTheme.accentBg};color:${modeTheme.accentText};box-shadow:0 0 0 1px ${modeTheme.accentBorder} inset, 0 10px 20px rgba(0,0,0,0.28);`
                    : ''
                }
              >
                {link.label}
              </a>
            {/each}
          </nav>
        </details>
      {/if}
    {/key}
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
