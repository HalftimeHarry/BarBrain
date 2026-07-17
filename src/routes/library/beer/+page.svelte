<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';
  import type { LibraryListItem } from '$lib/server/items-controller';

  export let data: {
    libraryCollections: {
      beer: LibraryListItem[];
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
<svelte:head><title>Library - Beer - BarBrain</title></svelte:head>
<div class="space-y-4 sm:space-y-6"><LibraryDebugPanel debug={data.libraryDebug} /><LibraryRecordGrid title="Beer" description="Live beer records from PocketBase with searchable brewery, style, notes, and tags." items={data.libraryCollections.beer} emptyMessage="No beer records match that search." /></div>
