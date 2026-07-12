<svelte:head>
  <title>Food - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Food</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Fast access to savory menu items and pairings.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Food items will cover appetizers, plates, and pairing notes so bartenders can answer menu questions quickly.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each [
        ['Appetizers', 'appetizers'],
        ['Small plates', 'small-plates'],
        ['Pairings', 'pairings'],
        ['Allergens', 'allergens']
      ] as [item, id]}
        <div id={id} class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white">{item}</div>
      {/each}
    </div>
  </div>
</section>
