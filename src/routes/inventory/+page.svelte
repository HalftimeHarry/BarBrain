<script lang="ts">
  import { browser } from '$app/environment';
  import { onMount } from 'svelte';
  import { createDemoParSystem, InventoryParSystem, type InventoryTransactionType } from '$lib/inventory/par-system';

  const localStorageKey = 'barbrain.inventory.parSystem.v1';

  let system: InventoryParSystem = createDemoParSystem();
  let bars = system.getBars();
  let items = system.getItems();
  let activeBarId = bars[0]?.id ?? '';
  let records = system.listByBar(activeBarId);
  let transactions = system.getTransactions(12);

  let actionType: InventoryTransactionType = 'issue';
  let actionBarId = activeBarId;
  let actionTargetBarId = bars[1]?.id ?? bars[0]?.id ?? '';
  let actionItemId = items[0]?.id ?? '';
  let actionQuantity = 1;
  let feedback = '';

  $: records = activeBarId ? system.listByBar(activeBarId) : [];
  $: transactions = system.getTransactions(12);

  $: if (!actionBarId && bars.length > 0) {
    actionBarId = bars[0].id;
  }

  function saveSnapshot() {
    if (!browser) return;
    localStorage.setItem(localStorageKey, JSON.stringify(system.toSnapshot()));
  }

  function refreshRefs() {
    bars = system.getBars();
    items = system.getItems();
    records = system.listByBar(activeBarId);
    transactions = system.getTransactions(12);
    saveSnapshot();
  }

  onMount(() => {
    if (!browser) return;
    const stored = localStorage.getItem(localStorageKey);
    if (!stored) {
      saveSnapshot();
      return;
    }

    try {
      const parsed = JSON.parse(stored);
      system = InventoryParSystem.fromSnapshot(parsed);
      bars = system.getBars();
      items = system.getItems();
      if (!bars.find((bar) => bar.id === activeBarId)) activeBarId = bars[0]?.id ?? '';
      if (!items.find((item) => item.id === actionItemId)) actionItemId = items[0]?.id ?? '';
      if (!bars.find((bar) => bar.id === actionBarId)) actionBarId = bars[0]?.id ?? '';
      refreshRefs();
    } catch {
      system = createDemoParSystem();
      refreshRefs();
    }
  });

  function updatePar(itemId: string, value: string) {
    const par = Number(value);
    if (!Number.isFinite(par)) return;
    system.setPar(activeBarId, itemId, par);
    feedback = 'Par level updated.';
    refreshRefs();
  }

  function runAction() {
    feedback = '';
    try {
      if (actionType === 'issue') {
        system.issue(actionBarId, actionItemId, actionQuantity);
      } else if (actionType === 'restock') {
        system.restock(actionBarId, actionItemId, actionQuantity);
      } else {
        system.transfer(actionBarId, actionTargetBarId, actionItemId, actionQuantity);
      }

      feedback = actionType === 'transfer' ? 'Transfer completed.' : 'Inventory updated.';
      refreshRefs();
    } catch (error) {
      feedback = error instanceof Error ? error.message : 'Unable to update inventory.';
    }
  }

  function statusClasses(status: string) {
    if (status === 'out') return 'border-red-400/40 bg-red-400/10 text-red-100';
    if (status === 'low') return 'border-amber-300/40 bg-amber-300/10 text-amber-100';
    return 'border-emerald-300/40 bg-emerald-300/10 text-emerald-100';
  }

  function varianceLabel(value: number) {
    if (value === 0) return 'At par';
    return value > 0 ? `+${value}` : `${value}`;
  }
</script>

<svelte:head>
  <title>Inventory - BarBrain</title>
</svelte:head>

<section class="py-8 sm:py-12">
  <div class="max-w-6xl space-y-6">
    <div class="space-y-3">
      <p class="text-sm uppercase tracking-[0.35em] text-amber-200/70">Inventory</p>
      <h1 class="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Par-driven inventory controls by bar.</h1>
      <p class="max-w-3xl text-base leading-7 text-stone-300">
        Set par, issue stock, restock, and transfer between bars from one workflow.
      </p>
    </div>

    <div class="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
      <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-lg font-semibold text-white">Bar Inventory</h2>
          <label class="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-stone-200">
            <span>Bar</span>
            <select bind:value={activeBarId} class="rounded bg-black/40 px-2 py-1 text-white">
              {#each bars as bar}
                <option value={bar.id}>{bar.name}</option>
              {/each}
            </select>
          </label>
        </div>

        <div class="mt-4 overflow-x-auto">
          <table class="w-full min-w-[640px] border-separate border-spacing-y-2">
            <thead>
              <tr class="text-left text-xs uppercase tracking-[0.2em] text-stone-400">
                <th class="px-2 py-1">Item</th>
                <th class="px-2 py-1">Category</th>
                <th class="px-2 py-1">On Hand</th>
                <th class="px-2 py-1">Par</th>
                <th class="px-2 py-1">Variance</th>
                <th class="px-2 py-1">Status</th>
              </tr>
            </thead>
            <tbody>
              {#each records as record}
                <tr class="rounded-xl border border-white/10 bg-black/20 text-sm text-stone-100">
                  <td class="rounded-l-xl px-2 py-2 font-medium">{record.itemName}</td>
                  <td class="px-2 py-2 text-stone-300">{record.category}</td>
                  <td class="px-2 py-2">{record.onHand} {record.unit}</td>
                  <td class="px-2 py-2">
                    <input
                      type="number"
                      min="0"
                      value={record.par}
                      class="w-20 rounded border border-white/10 bg-black/30 px-2 py-1 text-white"
                      on:change={(event) => updatePar(record.itemId, (event.currentTarget as HTMLInputElement).value)}
                    />
                  </td>
                  <td class="px-2 py-2">{varianceLabel(record.variance)}</td>
                  <td class="rounded-r-xl px-2 py-2">
                    <span class={`inline-flex rounded-full border px-2 py-1 text-xs uppercase tracking-[0.12em] ${statusClasses(record.status)}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>

      <div class="space-y-4">
        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <h2 class="text-lg font-semibold text-white">Stock Action</h2>

          <div class="mt-3 grid gap-3">
            <label class="text-sm text-stone-300">
              Action
              <select bind:value={actionType} class="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white">
                <option value="issue">Issue (use)</option>
                <option value="restock">Restock</option>
                <option value="transfer">Transfer</option>
              </select>
            </label>

            <label class="text-sm text-stone-300">
              From bar
              <select bind:value={actionBarId} class="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white">
                {#each bars as bar}
                  <option value={bar.id}>{bar.name}</option>
                {/each}
              </select>
            </label>

            {#if actionType === 'transfer'}
              <label class="text-sm text-stone-300">
                To bar
                <select bind:value={actionTargetBarId} class="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white">
                  {#each bars as bar}
                    <option value={bar.id} disabled={bar.id === actionBarId}>{bar.name}</option>
                  {/each}
                </select>
              </label>
            {/if}

            <label class="text-sm text-stone-300">
              Item
              <select bind:value={actionItemId} class="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white">
                {#each items as item}
                  <option value={item.id}>{item.name}</option>
                {/each}
              </select>
            </label>

            <label class="text-sm text-stone-300">
              Quantity
              <input
                type="number"
                min="1"
                bind:value={actionQuantity}
                class="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-white"
              />
            </label>

            <button
              type="button"
              on:click={runAction}
              class="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-stone-950 transition hover:bg-emerald-300"
            >
              Apply action
            </button>

            {#if feedback}
              <p class="text-sm text-stone-200">{feedback}</p>
            {/if}
          </div>
        </div>

        <div class="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
          <h3 class="text-sm font-semibold uppercase tracking-[0.18em] text-stone-300">Recent Movements</h3>
          <div class="mt-3 space-y-2">
            {#if transactions.length === 0}
              <p class="text-sm text-stone-400">No activity yet.</p>
            {:else}
              {#each transactions as event}
                <div class="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-stone-200">
                  <p class="font-medium text-white">{event.type} · {event.quantity}</p>
                  <p class="text-xs text-stone-400">{new Date(event.createdAt).toLocaleString()}</p>
                </div>
              {/each}
            {/if}
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
