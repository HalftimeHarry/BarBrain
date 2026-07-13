<script lang="ts">
  import { page } from '$app/stores';

  $: activeView = $page.url.searchParams.get('view');

  function withView(href: string) {
    return activeView ? `${href}?view=${encodeURIComponent(activeView)}` : href;
  }
</script>

<svelte:head>
  <title>Food - Small Plates - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-4xl space-y-6">
    <a href={withView('/food')} class="inline-flex items-center gap-2 text-sm text-stone-300 hover:text-white">
      <span aria-hidden="true">←</span>
      Back to Food
    </a>

    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Food</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Small Plates</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Shareable menu options with concise serving and pairing guidance for busy service.
      </p>
    </div>
  </div>
</section>
