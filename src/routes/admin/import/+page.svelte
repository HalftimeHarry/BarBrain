<script lang="ts">
  import { spiritsSeed } from '$lib/seed';

  export let data;
  export let form;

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
    'Run import scripts from the command line',
    'Review record and image summaries here',
    'Resolve missing images against placeholders',
    'Commit to the database after validation is stable'
  ];

  const recommendedImportOrder = [
    'Users and profiles',
    'Bars',
    'Ingredients',
    'Spirits',
    'Beer',
    'Wine',
    'Cocktails',
    'Food',
    'Desserts',
    'Import jobs/logs'
  ];

  const quickStartTargets = [
    { value: 'all', label: 'Run all' },
    { value: 'spirits', label: 'Spirits' },
    { value: 'cocktails', label: 'Cocktails' },
    { value: 'beer', label: 'Beer' },
    { value: 'wine', label: 'Wine' },
    { value: 'food', label: 'Food' },
    { value: 'desserts', label: 'Desserts' },
    { value: 'mocktails', label: 'Mocktails' },
    { value: 'ingredients', label: 'Ingredients' }
  ];

  const sampleCsv = `name,category,proof,brand,image_url,notes
Agua Del Sol,Mezcal,,,/images/basic/Agua Del Sol.png,Matches the basic image test set
Arette Blanco,Tequila,80,Arette,/images/basic/Arette Blanco.png,Quick import smoke test`;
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
        BarBrain now starts with sample files in the repository and command-line scripts. This page is
        the review surface for imports before any later database-backed flow.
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
      Agua Del Sol,Mezcal,,,/images/basic/Agua Del Sol.png,Matches the basic image test set
      Arette Blanco,Tequila,80,Arette,/images/basic/Arette Blanco.png,Quick import smoke test</code></pre>
        </div>

        <div class="mt-6 rounded-3xl border border-white/10 bg-black/20 p-5">
          <h3 class="text-lg font-semibold text-white">Paste CSV test</h3>
          <p class="mt-2 text-sm text-stone-300">Paste sample rows and run a preview parse without importing.</p>
          <form method="POST" action="?/preview" class="mt-4 space-y-3">
            <textarea
              name="csv"
              rows="7"
              class="w-full rounded-2xl border border-white/15 bg-black/35 p-3 font-mono text-xs leading-5 text-stone-200 outline-none transition focus:border-amber-300/40"
            >{form?.csv ?? sampleCsv}</textarea>
            <div class="flex flex-wrap gap-2">
              <button
                type="submit"
                class="rounded-2xl border border-amber-400/25 bg-amber-300/10 px-4 py-2 text-sm font-medium text-amber-100 transition hover:bg-amber-300/20"
              >
                Preview pasted CSV
              </button>
              <button
                type="submit"
                formaction="?/commitPreview"
                class="rounded-2xl border border-emerald-400/25 bg-emerald-300/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-300/20"
              >
                Save preview to import_jobs
              </button>
            </div>
          </form>

          {#if form && 'error' in form && form.error}
            <p class="mt-3 rounded-xl border border-rose-400/30 bg-rose-300/10 px-3 py-2 text-sm text-rose-100">{form.error}</p>
          {/if}

          {#if form?.normalized}
            <div class="mt-3 rounded-xl border border-white/10 bg-black/30 p-3">
              <p class="text-xs uppercase tracking-[0.2em] text-stone-300">Preview rows: {form.rawCount ?? 0}</p>
              <pre class="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/35 p-2 text-[11px] leading-5 text-stone-200">{JSON.stringify(form.normalized, null, 2)}</pre>
            </div>
          {/if}

          {#if form && 'commitPreview' in form && form.commitPreview}
            <p class="mt-3 rounded-xl border px-3 py-2 text-sm {form.commitPreview.ok ? 'border-emerald-400/30 bg-emerald-300/10 text-emerald-100' : 'border-rose-400/30 bg-rose-300/10 text-rose-100'}">
              {form.commitPreview.output}
            </p>
          {/if}
        </div>

        <div class="mt-6 rounded-3xl border border-white/10 bg-black/20 p-5">
          <h3 class="text-lg font-semibold text-white">Quick actions</h3>
          <p class="mt-2 text-sm text-stone-300">
            Run import scripts directly from this page to quickly bootstrap one category or the full set.
          </p>

          <div class="mt-4 rounded-2xl border border-sky-400/20 bg-sky-300/10 p-4">
            <p class="text-sm font-medium text-sky-100">Import test controls</p>
            <p class="mt-1 text-xs text-sky-100/80">
              Use this to create one simple test import row in <code>import_jobs</code> and clear all test rows.
            </p>
            <p class="mt-2 text-[11px] text-sky-100/85">
              Eligible:
              <span class="ml-1 inline-flex items-center rounded-full border px-2 py-0.5 font-semibold {data?.canRunTestSeedActions ? 'border-emerald-300/40 bg-emerald-300/20 text-emerald-100' : 'border-amber-300/40 bg-amber-300/20 text-amber-100'}">
                {data?.canRunTestSeedActions ? 'Yes' : 'No'}
              </span>
            </p>
            {#if data?.canRunTestSeedActions}
              <div class="mt-3 flex flex-wrap gap-2">
                <form method="POST" action="?/testSeed">
                  <button
                    type="submit"
                    class="rounded-2xl border border-sky-300/35 bg-sky-300/20 px-3 py-2 text-sm font-medium text-sky-100 transition hover:bg-sky-300/30"
                  >
                    Add test row
                  </button>
                </form>
                <form method="POST" action="?/clearTestSeed">
                  <button
                    type="submit"
                    class="rounded-2xl border border-rose-300/35 bg-rose-300/20 px-3 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-300/30"
                  >
                    Clear test rows
                  </button>
                </form>
              </div>
            {:else}
              <p class="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/15 px-3 py-2 text-sm text-amber-100">
                {data?.testSeedEligibilityReason ?? 'Only authorized import operators can perform this action.'}
              </p>
            {/if}

            {#if form?.testSeed}
              <div class="mt-3 rounded-xl border px-3 py-2 {form.testSeed.ok ? 'border-emerald-400/30 bg-emerald-300/10' : 'border-rose-400/30 bg-rose-300/10'}">
                <p class="text-xs uppercase tracking-[0.2em] text-stone-300">
                  {form.testSeed.mode === 'clear' ? 'Clear test rows' : 'Add test row'}
                </p>
                <p class="mt-1 text-sm {form.testSeed.ok ? 'text-emerald-100' : 'text-rose-100'}">{form.testSeed.output}</p>
                {#if 'debug' in form.testSeed && form.testSeed.debug}
                  <pre class="mt-2 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/30 p-2 text-[11px] leading-5 text-stone-200">{JSON.stringify(form.testSeed.debug, null, 2)}</pre>
                {/if}
              </div>
            {/if}

            {#if data?.testSeedDebug}
              <details class="mt-3 rounded-xl border border-white/10 bg-black/20 p-3">
                <summary class="cursor-pointer text-xs font-semibold uppercase tracking-[0.2em] text-stone-300">Import access debug</summary>
                <pre class="mt-2 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/30 p-2 text-[11px] leading-5 text-stone-200">{JSON.stringify(data.testSeedDebug, null, 2)}</pre>
              </details>
            {/if}
          </div>

          <div class="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {#each quickStartTargets as target}
              <form method="POST" action="?/quickStart">
                <input type="hidden" name="category" value={target.value} />
                <button
                  type="submit"
                  class="w-full rounded-2xl border border-amber-400/25 bg-amber-300/10 px-3 py-2 text-sm font-medium text-amber-100 transition hover:bg-amber-300/20"
                >
                  Run {target.label}
                </button>
              </form>
            {/each}
          </div>

          {#if form?.quickStart}
            <div class="mt-4 rounded-2xl border px-4 py-3 {form.quickStart.ok ? 'border-emerald-400/25 bg-emerald-300/10' : 'border-rose-400/25 bg-rose-300/10'}">
              <p class="text-sm font-medium {form.quickStart.ok ? 'text-emerald-100' : 'text-rose-100'}">
                {form.quickStart.ok ? 'Import command completed' : 'Import command failed'}
              </p>
              <p class="mt-1 text-xs uppercase tracking-[0.2em] text-stone-300">{form.quickStart.command}</p>
              <pre class="mt-3 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-5 text-stone-200">{form.quickStart.output}</pre>
            </div>
          {/if}
        </div>
      </div>

      <div class="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
        <h2 class="text-xl font-semibold text-white">Import pipeline</h2>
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

        <div class="mt-6 rounded-3xl border border-amber-400/20 bg-amber-300/10 p-4">
          <p class="text-xs uppercase tracking-[0.2em] text-amber-100/80">Recommended import order</p>
          <ol class="mt-3 space-y-2">
            {#each recommendedImportOrder as item, index}
              <li class="flex items-center gap-3 rounded-xl border border-amber-400/15 bg-black/20 px-3 py-2 text-sm text-amber-50">
                <span class="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs font-semibold text-amber-100">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            {/each}
          </ol>
        </div>
      </div>
    </div>

    <section class="rounded-[1.75rem] border border-white/10 bg-white/5 p-6">
      <div>
        <h2 class="text-xl font-semibold text-white">Import review</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-stone-300">
          The first pass is intentionally command-line based. Import files live in the repository,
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
npm run seed:desserts
npm run seed:mocktails
npm run seed:ingredients</code></pre>
        </div>
      </div>
    </section>
  </div>
</section>
