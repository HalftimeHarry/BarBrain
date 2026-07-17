<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';
  import type { LibraryListItem } from '$lib/server/items-controller';

  export let data: {
    libraryCollections: {
      cocktails: LibraryListItem[];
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
</script>

<svelte:head>
  <title>Library - Cocktails - BarBrain</title>
</svelte:head>

<div class="space-y-4 sm:space-y-6">
  <LibraryDebugPanel debug={data.libraryDebug} />
  <LibraryRecordGrid
    title="Cocktails"
    description="Live cocktail records from PocketBase with searchable names, categories, notes, and tags."
    items={data.libraryCollections.cocktails}
    emptyMessage="No cocktails match that search."
  />
</div>
