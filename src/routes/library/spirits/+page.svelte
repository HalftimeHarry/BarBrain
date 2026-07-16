<script lang="ts">
  import LibraryDebugPanel from '$lib/components/library/LibraryDebugPanel.svelte';
  import LibraryRecordGrid from '$lib/components/library/LibraryRecordGrid.svelte';

  export let data: {
    libraryCollections: {
      spirits: import('$lib/components/library/LibraryRecordGrid.svelte').LibraryRecordGridItem[];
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
<svelte:head><title>Library - Spirits - BarBrain</title></svelte:head>
<div class="space-y-4 sm:space-y-6"><LibraryDebugPanel debug={data.libraryDebug} /><LibraryRecordGrid title="Spirits" description="Live spirit records from PocketBase with searchable brand, category, notes, and tags." items={data.libraryCollections.spirits} emptyMessage="No spirit records match that search." /></div>
