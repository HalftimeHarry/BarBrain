<svelte:head>
  <title>Spirits - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Spirits</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Bottle-first reference for the back bar.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Spirits will be the primary catalog for bottle photos, labels, proofs, brands, and tasting notes.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each ['Bourbon', 'Tequila', 'Gin', 'Rum'] as item}
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white">{item}</div>
      {/each}
    </div>
  </div>
</section>
