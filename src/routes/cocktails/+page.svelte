<script lang="ts">
  import { page } from '$app/stores';

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }
</script>

<svelte:head>
  <title>Cocktails - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Cocktails</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Recipes, specs, and prep notes in one place.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Cocktails will store recipes, garnish rules, glassware, and batch prep notes for quick service reference.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each [
        ['Classic Favorites', 'classic-favorites'],
        ['Guild Cocktails', 'guild-cocktails'],
        ['Pick Me Ups', 'pick-me-ups']
      ] as [item, id]}
        <a
          href={withView(`/cocktails/${id}`)}
          class={`group rounded-[1.5rem] border p-4 transition hover:-translate-y-0.5 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/45 text-emerald-50 hover:border-emerald-200/60 hover:bg-emerald-900/60' : 'border-white/10 bg-white/5 text-white hover:border-amber-400/40 hover:bg-amber-300/10'}`}
        >
          <p class="font-medium">{item}</p>
          <p class={`mt-2 text-xs uppercase tracking-[0.2em] ${activeView === 'quick' ? 'text-emerald-100/90 group-hover:text-emerald-50' : 'text-stone-400 group-hover:text-amber-100'}`}>Open category</p>
        </a>
      {/each}
    </div>
  </div>
</section>
