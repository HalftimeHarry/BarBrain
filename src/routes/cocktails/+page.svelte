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
      {#each ['Classic builds', 'House specs', 'Batch prep', 'Garnishes'] as item}
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white">{item}</div>
      {/each}
    </div>
  </div>
</section>
