<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';

  export let data: {
    libraryCollections: {
      beer: import('$lib/components/library/LibraryRecordGrid.svelte').LibraryRecordGridItem[];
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
<svelte:head><title>Library - Beer - BarBrain</title></svelte:head>
<div class="space-y-4 sm:space-y-6"><LibraryDebugPanel debug={data.libraryDebug} /><LibraryRecordGrid title="Beer" description="Live beer records from PocketBase with searchable brewery, style, notes, and tags." items={data.libraryCollections.beer} emptyMessage="No beer records match that search." /></div>
