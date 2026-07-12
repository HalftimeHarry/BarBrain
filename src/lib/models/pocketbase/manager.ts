import type PocketBase from 'pocketbase';

import type { PocketBaseCollectionDefinition } from './base-collection';

export class PocketBaseCollectionManager {
  constructor(private readonly client: PocketBase) {}

  async ensureAll(collections: PocketBaseCollectionDefinition<any>[]) {
    const existingCollections = await this.client.collections.getFullList({ sort: 'name' });
    const existingByName = new Map(existingCollections.map((collection) => [collection.name, collection]));
    const results: Array<{ name: string; action: 'created' | 'updated' | 'skipped' }> = [];

    for (const collection of collections) {
      const payload = collection.toPayload();
      const existing = existingByName.get(collection.name);

      if (!existing) {
        await this.client.collections.create(payload);
        results.push({ name: collection.name, action: 'created' });
        continue;
      }

      await this.client.collections.update(existing.id, payload);
      results.push({ name: collection.name, action: 'updated' });
    }

    return results;
  }
}
