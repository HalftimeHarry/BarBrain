<svelte:head>
  <title>Library - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Library</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Search everything from one reference shelf.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        The library will become the unified browse experience for spirits, cocktails, beer, wine, food,
        and desserts once the database and import pipeline are in place.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each ['Spirits', 'Cocktails', 'Beer', 'Wine', 'Food', 'Desserts'] as item}
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white">{item}</div>
      {/each}
    </div>
  </div>
</section>
