<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';
  import type { LibraryListItem } from '$lib/server/items-controller';

  export let data: {
    libraryCollections: {
      desserts: LibraryListItem[];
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
<svelte:head><title>Library - Desserts - BarBrain</title></svelte:head>
<div class="space-y-4 sm:space-y-6"><LibraryDebugPanel debug={data.libraryDebug} /><LibraryRecordGrid title="Desserts" description="Live dessert records from PocketBase with searchable style, notes, and tags." items={data.libraryCollections.desserts} emptyMessage="No dessert records match that search." /></div>
