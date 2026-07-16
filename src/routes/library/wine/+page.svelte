<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';

  export let data: {
    libraryCollections: {
      wine: import('$lib/components/library/LibraryRecordGrid.svelte').LibraryRecordGridItem[];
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
</script>
<svelte:head><title>Library - Wine - BarBrain</title></svelte:head>
<div class="space-y-4 sm:space-y-6"><LibraryDebugPanel debug={data.libraryDebug} /><LibraryRecordGrid title="Wine" description="Live wine records from PocketBase with searchable producer, varietal, region, notes, and tags." items={data.libraryCollections.wine} emptyMessage="No wine records match that search." /></div>
