<script lang="ts">
  import { error } from '@sveltejs/kit';
  import { page } from '$app/stores';
  import { classicFavorites, getCocktailBySlug } from '$lib/cocktails/catalog';

  export let params: { slug: string };

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }

  $: cocktail = getCocktailBySlug(classicFavorites, params.slug);
  $: if (!cocktail) {
    error(404, 'Cocktail not found');
  }
</script>

<svelte:head>
  <title>Cocktails - {cocktail?.name ?? 'Classic Favorite'} - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <a
      href={withView('/cocktails/classic-favorites')}
      class={`inline-flex items-center gap-2 text-sm ${activeView === 'quick' ? 'text-emerald-100 hover:text-emerald-50' : 'text-stone-300 hover:text-white'}`}
    >
      <span aria-hidden="true">←</span>
      Back to Classic Favorites
    </a>

    {#if cocktail}
      <div class="space-y-3">
        <p class={`text-sm uppercase tracking-[0.35em] ${activeView === 'quick' ? 'text-emerald-100/85' : 'text-amber-200/70'}`}>Cocktails</p>
        <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{cocktail.name}</h1>
        <p class={`max-w-3xl text-base leading-7 ${activeView === 'quick' ? 'text-emerald-50/95' : 'text-stone-300'}`}>{cocktail.profile}</p>
      </div>

      <div class={`grid gap-3 rounded-[1.5rem] border p-5 sm:grid-cols-2 ${activeView === 'quick' ? 'border-emerald-200/30 bg-emerald-950/50 text-emerald-50' : 'border-white/10 bg-white/5 text-white'}`}>
        <div>
          <p class="text-xs uppercase tracking-[0.25em] text-stone-400">Build</p>
          <p class="mt-2 text-sm leading-6 text-inherit">{cocktail.build}</p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-[0.25em] text-stone-400">Service</p>
          <p class="mt-2 text-sm leading-6 text-inherit">{cocktail.service}</p>
        </div>
      </div>
    {/if}
  </div>
</section>
