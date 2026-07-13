<script lang="ts">
  import { page } from '$app/stores';

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }
</script>

<svelte:head>
  <title>Desserts - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Desserts</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Sweet finishes, plated with the same reference speed.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Desserts will hold pastry items, dessert cocktails, and menu pairings that fit the service flow.
      </p>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      {#each [
        ['Flourless Chocolate Cake', 'flourless-chocolate-cake'],
        ['Exotic', 'exotic']
      ] as [item, id]}
        <a
          href={withView(`/desserts/${id}`)}
          class="group rounded-[1.5rem] border border-white/10 bg-white/5 p-4 text-white transition hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-amber-300/10"
        >
          <p class="font-medium">{item}</p>
          <p class="mt-2 text-xs uppercase tracking-[0.2em] text-stone-400 group-hover:text-amber-100">Open item</p>
        </a>
      {/each}
    </div>
  </div>
</section>
