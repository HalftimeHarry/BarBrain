<script lang="ts">
  import '../app.css';
  import { browser } from '$app/environment';
  import { page } from '$app/stores';
  import { catalogNavigation } from '$lib/navigation';

  export let data;

  let lastDebugSnapshot = '';
  $: homeHref = data?.user ? '/dashboard' : '/';
  $: mainNavigation = [
    { href: homeHref, label: data?.user ? 'Dashboard' : 'Home' },
    { href: '/inventory', label: 'Inventory' },
    ...catalogNavigation
  ];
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

  $: utilityNavigation = [
    { href: homeHref, label: data?.user ? 'Dashboard' : 'Home' },
    { href: '/inventory', label: 'Inventory' }
  ];

  function closeMobileMenu() {
    mobileMenuOpen = false;
  }
</script>

<svelte:head>
  <title>BarBrain</title>
  <meta
    name="description"
    content="BarBrain is a bartender reference platform for spirits, cocktails, food, and inventory workflows."
  />
</svelte:head>

<div class="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(196,142,55,0.16),_transparent_32%),linear-gradient(180deg,_#070708_0%,_#0d0d11_40%,_#111114_100%)] text-stone-100 lg:flex">
  <aside class="hidden min-h-screen w-72 shrink-0 border-r border-white/10 bg-black/25 px-4 py-6 lg:flex lg:flex-col">
    <a href={homeHref} class="flex items-center gap-4">
      <div class="grid h-14 w-14 overflow-hidden rounded-3xl border border-amber-400/30 bg-[#0c0c0f] shadow-[0_0_40px_rgba(245,158,11,0.22)]">
        <img
          src="/images/assests/Bar%20Brain.png"
          alt="BarBrain logo"
          class="h-full w-full object-cover"
        />
      </div>
      <div>
        <p class="text-sm uppercase tracking-[0.3em] text-amber-200/70">BarBrain</p>
    <nav class="mt-8 grid gap-2">
      {#each mainNavigation as item}
        <a
          href={item.href}
          class={`rounded-2xl border px-4 py-3 text-sm transition ${$page.url.pathname === item.href ? 'border-emerald-400/30 bg-emerald-300/10 text-white' : 'border-white/10 bg-white/5 text-stone-300 hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-white'}`}
        >
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="mt-auto pt-6">
      {#if data?.user}
        <details class="group relative">
          <summary class="flex cursor-pointer list-none items-center gap-3 rounded-full border border-emerald-400/20 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100 transition hover:bg-emerald-300/15">
            <span class="grid h-8 w-8 place-items-center rounded-full bg-emerald-400/20 text-xs font-semibold uppercase text-emerald-100">
              {data.user.name.slice(0, 2)}
            </span>
            <span class="hidden text-left leading-tight xl:block">
              <span class="block font-medium text-white">{data.user.name}</span>
              <span class="block text-[0.7rem] uppercase tracking-[0.25em] text-emerald-100/70">{data.role}</span>
            </span>
          </summary>

          <div class="absolute bottom-full left-0 mb-3 w-72 rounded-[1.5rem] border border-white/10 bg-[#111114] p-3 shadow-2xl shadow-black/50">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.3em] text-stone-500">Signed in</p>
              <p class="mt-2 text-base font-medium text-white">{data.user.name}</p>
              <p class="mt-1 text-sm text-stone-400">{data.user.email}</p>
              <p class="mt-2 inline-flex rounded-full border border-emerald-400/20 bg-emerald-300/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-emerald-100">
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
        <div class="flex flex-col gap-2">
          <a href="/?auth=login" class="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white">
            Sign in
          </a>
          <a href="/?auth=register" class="rounded-full bg-emerald-500 px-4 py-2 text-sm font-medium text-stone-950 transition hover:bg-emerald-400">
            Create account
          </a>
        </div>
      {/if}
    </div>
  </aside>

  <div class="min-w-0 flex-1">
  <header class="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
    <a href={homeHref} class="flex items-center gap-4">
      <div class="grid h-16 w-16 overflow-hidden rounded-3xl border border-amber-400/30 bg-[#0c0c0f] shadow-[0_0_40px_rgba(245,158,11,0.22)] sm:h-18 sm:w-18">
        <img
          src="/images/assests/Bar%20Brain.png"
          alt="BarBrain logo"
          class="h-full w-full object-cover"
        />
      </div>
      <div>
        <p class="text-base uppercase tracking-[0.3em] text-amber-200/70">BarBrain</p>
        <p class="text-sm text-stone-400">Bartender reference system</p>
      </div>
    </a>

    <div class="flex items-center gap-3">
      <nav class="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur lg:flex">
        {#each utilityNavigation as item}
          <a
            href={item.href}
            class="rounded-full px-4 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-white"
          >
            {item.label}
          </a>
        {/each}
      </nav>

      {#if data?.user}
        <details class="group relative">
          <summary class="flex cursor-pointer list-none items-center gap-3 rounded-full border border-emerald-400/20 bg-emerald-300/10 px-4 py-2 text-sm text-emerald-100 transition hover:bg-emerald-300/15">
            <span class="grid h-8 w-8 place-items-center rounded-full bg-emerald-400/20 text-xs font-semibold uppercase text-emerald-100">
              {data.user.name.slice(0, 2)}
            </span>
            <span class="sr-only">{data.user.name}</span>
            <span class="hidden text-left leading-tight sm:block">
              <span class="block font-medium text-white">{data.user.name}</span>
              <span class="block text-[0.7rem] uppercase tracking-[0.25em] text-emerald-100/70">{data.role}</span>
            </span>
          </summary>

          <div class="absolute right-0 mt-3 w-72 rounded-[1.5rem] border border-white/10 bg-[#111114] p-3 shadow-2xl shadow-black/50">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.3em] text-stone-500">Signed in</p>
              <p class="mt-2 text-base font-medium text-white">{data.user.name}</p>
              <p class="mt-1 text-sm text-stone-400">{data.user.email}</p>
              <p class="mt-2 inline-flex rounded-full border border-emerald-400/20 bg-emerald-300/10 px-3 py-1 text-xs uppercase tracking-[0.25em] text-emerald-100">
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

  <div class="mx-auto w-full max-w-7xl px-4 pb-2 sm:px-6 lg:hidden lg:px-8">
    <nav class="grid grid-cols-2 gap-2 rounded-[1.5rem] border border-white/10 bg-white/5 p-2 backdrop-blur sm:grid-cols-3">
      {#each mainNavigation as item}
        <a
          href={item.href}
          class={`flex items-center justify-center rounded-2xl border px-4 py-3 text-sm transition ${$page.url.pathname === item.href ? 'border-emerald-400/30 bg-emerald-300/10 text-white' : 'border-white/10 bg-black/20 text-stone-300 hover:border-amber-300/30 hover:bg-amber-300/10 hover:text-white'}`}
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
    <aside class="fixed bottom-4 left-4 z-[60] max-h-[45vh] w-[calc(100vw-2rem)] max-w-lg overflow-auto rounded-2xl border border-emerald-300/30 bg-[#0f1411]/95 p-4 text-xs text-emerald-100 shadow-2xl shadow-black/60">
      <p class="text-[0.65rem] uppercase tracking-[0.25em] text-emerald-200/80">Client Session Debug</p>
      <p class="mt-2 text-[0.7rem] text-emerald-50/70">Enabled via <span class="font-semibold text-emerald-100">?debugSession=1</span></p>
      <pre class="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/30 p-3 text-[0.72rem] leading-5 text-emerald-100">{JSON.stringify(debugSnapshot, null, 2)}</pre>
    </aside>
  {/if}
</div>
