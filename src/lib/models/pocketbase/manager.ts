import type PocketBase from 'pocketbase';

type PocketBaseCollectionLike = {
  name: string;
  toPayload: () => Record<string, unknown>;
};

export class PocketBaseCollectionManager {
  constructor(private readonly client: PocketBase) {}

  async ensureAll(collections: PocketBaseCollectionLike[]) {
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
