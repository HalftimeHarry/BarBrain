<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';
  import type { LibraryListItem } from '$lib/server/items-controller';

  export let data: {
    libraryCollections: {
      cocktails: LibraryListItem[];
      beer: LibraryListItem[];
      wine: LibraryListItem[];
      food: LibraryListItem[];
      desserts: LibraryListItem[];
      spirits: LibraryListItem[];
    };
    libraryDebug: {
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
  };

  const collectionOrder = ['cocktails', 'beer', 'wine', 'food', 'desserts', 'spirits'] as const;
  const collectionLabels: Record<(typeof collectionOrder)[number], string> = {
    cocktails: 'Cocktails',
    beer: 'Beer',
    wine: 'Wine',
    food: 'Food',
    desserts: 'Desserts',
    spirits: 'Spirits'
  };

  $: allItems = collectionOrder
    .flatMap((key) =>
      data.libraryCollections[key].map((item) => ({
        ...item,
        meta: [collectionLabels[key], item.meta].filter(Boolean).join(' • ')
      }))
    )
    .sort((left, right) => left.name.localeCompare(right.name));
</script>

<svelte:head>
  <title>Library - All Items - BarBrain</title>
</svelte:head>

<div class="space-y-4 sm:space-y-6">
  <LibraryDebugPanel debug={data.libraryDebug} />
  <LibraryRecordGrid
    title="All"
    description=""
    items={allItems}
    emptyMessage="No library items match that search."
  />
</div>
