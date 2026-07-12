<script lang="ts">
  import { spiritsSeed } from '$lib/seed';

  const importTypes = [
    'Spirits',
    'Cocktails',
    'Beer',
    'Wine',
    'Food',
    'Desserts',
    'Mocktails',
    'Ingredients'
  ];

  const importMetrics = [
    { label: 'Records found', value: spiritsSeed.length.toString() },
    { label: 'New records', value: 'Preview' },
    { label: 'Updated records', value: 'Preview' },
    { label: 'Duplicates', value: 'Preview' },
    { label: 'Matched images', value: spiritsSeed.filter((record) => record.imageStatus === 'matched').length.toString() },
    { label: 'Missing images', value: spiritsSeed.filter((record) => record.imageStatus === 'missing').length.toString() },
    { label: 'Validation errors', value: '0' }
  ];

  const pipelineSteps = [
    'Run seed scripts from the command line',
    'Review record and image summaries here',
    'Resolve missing images against placeholders',
    'Commit to the database after validation is stable'
  ];
</script>

<svelte:head>
  <title>Admin Import - BarBrain</title>
</svelte:head>

<section class="py-8 lg:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.3em] text-amber-200/70">Admin import system</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Move hundreds of menu and inventory rows into PocketBase without manual entry.
      </h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        BarBrain now starts with seed files in the repository and command-line scripts. This page is
        the review surface for those seeds before any later database-backed import flow.
      </p>
    </div>

    <div class="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
      <div class="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
        <h2 class="text-xl font-semibold text-white">Import targets</h2>
        <div class="mt-4 flex flex-wrap gap-2">
          {#each importTypes as item}
            <span class="rounded-full border border-amber-400/20 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
              {item}
            </span>
          {/each}
        </div>

        <div class="mt-6 rounded-3xl border border-dashed border-white/15 bg-black/20 p-5">
          <p class="text-sm uppercase tracking-[0.25em] text-stone-500">Planned input surface</p>
          <pre class="mt-3 overflow-x-auto text-sm leading-6 text-stone-300"><code>name,category,proof,brand,image_url,notes
Four Roses Small Batch,bourbon,90,Four Roses,https://...,house pour
Amaro Montenegro,liqueur,43,Montenegro,https://...,after-dinner</code></pre>
        </div>
      </div>

      <div class="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
        <h2 class="text-xl font-semibold text-white">Seed pipeline</h2>
        <ol class="mt-4 space-y-3">
          {#each pipelineSteps as step, index}
            <li class="flex gap-3 rounded-2xl border border-white/8 bg-black/15 p-4">
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-sm font-semibold text-amber-100">
                {index + 1}
              </span>
              <span class="text-sm leading-6 text-stone-300">{step}</span>
            </li>
          {/each}
        </ol>
      </div>
    </div>

    <section class="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
      <div>
        <h2 class="text-xl font-semibold text-white">Seed review</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-300">
          The first pass is intentionally command-line based. Seed files live in the repository,
          and this page summarizes what the scripts will process before any later database write.
        </p>
      </div>

      <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {#each importMetrics as metric}
          <div class="rounded-3xl border border-white/10 bg-black/20 p-4">
            <p class="text-sm text-stone-400">{metric.label}</p>
            <p class="mt-2 text-2xl font-semibold text-white">{metric.value}</p>
          </div>
        {/each}
      </div>

      <div class="mt-6 rounded-[1.5rem] border border-white/10 bg-black/25 p-5">
        <div class="flex flex-wrap gap-2">
          {#each importTypes as item}
            <span class="rounded-full border border-amber-400/20 bg-amber-300/10 px-3 py-2 text-sm text-amber-100">
              {item}
            </span>
          {/each}
        </div>

        <div class="mt-6 rounded-3xl border border-dashed border-white/15 bg-black/20 p-5">
          <p class="text-sm uppercase tracking-[0.25em] text-stone-500">Command-line entry points</p>
          <pre class="mt-3 overflow-x-auto text-sm leading-6 text-stone-300"><code>npm run seed
npm run seed:spirits
npm run seed:cocktails
npm run seed:beer
npm run seed:wine
npm run seed:food
npm run seed:desserts</code></pre>
        </div>
      </div>
    </section>
  </div>
</section>
