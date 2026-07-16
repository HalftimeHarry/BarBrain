<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid, { type LibraryRecordGridItem } from '$lib/components/library/LibraryRecordGrid.svelte';

  export let data: {
    libraryCollections: {
      cocktails: LibraryRecordGridItem[];
      beer: LibraryRecordGridItem[];
      wine: LibraryRecordGridItem[];
      food: LibraryRecordGridItem[];
      desserts: LibraryRecordGridItem[];
      spirits: LibraryRecordGridItem[];
    };
    libraryDebug: {
      enabled: boolean;
      loadedAt: string;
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
