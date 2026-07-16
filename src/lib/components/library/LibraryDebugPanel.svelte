<script lang="ts">
  export let debug: {
    enabled: boolean;
    loadedAt: string;
    totalCount: number;
    collectionCount: number;
    errorCount: number;
    collections: Array<{
      id: string;
      label: string;
      count: number;
      error: string;
    }>;
  };
</script>

{#if debug?.enabled}
  <section class="rounded-[1.25rem] border border-sky-300/25 bg-sky-500/10 p-4 text-sm text-sky-50">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs uppercase tracking-[0.25em] text-sky-100/80">Library Debug</p>
      <p class="text-xs text-sky-100/70">Loaded {debug.loadedAt}</p>
    </div>

    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-xl border border-sky-200/20 bg-black/20 p-3">
        <p class="text-xs uppercase tracking-[0.16em] text-sky-100/70">Total Objects</p>
        <p class="mt-1 text-lg font-semibold text-white">{debug.totalCount}</p>
      </div>
      <div class="rounded-xl border border-sky-200/20 bg-black/20 p-3">
        <p class="text-xs uppercase tracking-[0.16em] text-sky-100/70">Collections</p>
        <p class="mt-1 text-lg font-semibold text-white">{debug.collectionCount}</p>
      </div>
      <div class="rounded-xl border border-sky-200/20 bg-black/20 p-3">
        <p class="text-xs uppercase tracking-[0.16em] text-sky-100/70">Collection Errors</p>
        <p class="mt-1 text-lg font-semibold text-white">{debug.errorCount}</p>
      </div>
    </div>

    <div class="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {#each debug.collections as collection}
        <div class="rounded-xl border border-sky-200/20 bg-black/20 p-3">
          <p class="font-medium text-white">{collection.label}</p>
          <p class="mt-1 text-xs uppercase tracking-[0.16em] text-sky-100/70">{collection.count} records</p>
          {#if collection.error}
            <p class="mt-2 text-xs leading-5 text-amber-100">{collection.error}</p>
          {/if}
        </div>
      {/each}
    </div>
  </section>
{/if}