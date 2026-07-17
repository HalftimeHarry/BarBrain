import type PocketBase from 'pocketbase';

export type BaseRecord = Record<string, unknown> & {
  id?: string;
  slug?: string;
  name?: string;
  notes?: string;
  tags?: string[];
  image?: string | string[];
};

export type LibraryCollectionKey = 'cocktails' | 'beer' | 'wine' | 'food' | 'desserts' | 'spirits';

export type LibraryListItem = {
  id: string;
  collectionId: LibraryCollectionKey;
  slug: string;
  name: string;
  meta: string;
  description: string;
  imageUrl: string;
  tags: string[];
  par: number | null;
  source: Record<string, string | number | boolean | string[] | null>;
};

export type LibrarySectionSummary = {
  id: LibraryCollectionKey;
  label: string;
  description: string;
  count: number;
  imageUrl: string;
};

export type LibraryCollectionDebug = {
  id: LibraryCollectionKey;
  label: string;
  count: number;
  error: string;
};

export type LibraryCollections = Record<LibraryCollectionKey, LibraryListItem[]>;

export type LibraryDebug = {
  enabled: boolean;
  loadedAt: string;
  totalCount: number;
  collectionCount: number;
  errorCount: number;
  collections: LibraryCollectionDebug[];
};

export type LibraryPayload = {
  libraryCollections: LibraryCollections;
  librarySections: LibrarySectionSummary[];
  libraryDebug: LibraryDebug;
};

type CollectionConfig<TRecord extends BaseRecord = BaseRecord> = {
  id: LibraryCollectionKey;
  label: string;
  collection: string;
  sort: string;
  description: string;
  mapMeta: (record: TRecord) => string;
};

type CollectionLoadResult = {
  items: LibraryListItem[];
  section: LibrarySectionSummary;
  debug: LibraryCollectionDebug;
};

const ITEMS_COLLECTION_CONFIGS: CollectionConfig[] = [
  {
    id: 'cocktails',
    label: 'Cocktails',
    collection: 'cocktails',
    sort: 'category,name',
    description: 'Recipes, specs, and prep notes in one place.',
    mapMeta: (record) => String(record.category ?? '')
  },
  {
    id: 'beer',
    label: 'Beer',
    collection: 'beer',
    sort: 'name',
    description: 'Beer references and service details.',
    mapMeta: (record) => [String(record.brewery ?? ''), String(record.style ?? '')].filter(Boolean).join(' • ')
  },
  {
    id: 'wine',
    label: 'Wine',
    collection: 'wine',
    sort: 'name',
    description: 'Wine producers, varietals, and regions.',
    mapMeta: (record) => {
      const vintage = typeof record.vintage === 'number' ? String(record.vintage) : '';
      return [String(record.producer ?? ''), String(record.varietal ?? ''), String(record.region ?? ''), vintage]
        .filter(Boolean)
        .join(' • ');
    }
  },
  {
    id: 'food',
    label: 'Food',
    collection: 'food',
    sort: 'course,name',
    description: 'Food courses and pairing notes.',
    mapMeta: (record) => String(record.course ?? '')
  },
  {
    id: 'desserts',
    label: 'Desserts',
    collection: 'desserts',
    sort: 'style,name',
    description: 'Dessert styles and pairing ideas.',
    mapMeta: (record) => String(record.style ?? '')
  },
  {
    id: 'spirits',
    label: 'Spirits',
    collection: 'spirits',
    sort: 'category,name',
    description: 'Bottle reference shelf for spirits.',
    mapMeta: (record) => [String(record.brand ?? ''), String(record.category ?? '')].filter(Boolean).join(' • ')
  }
];

export class ItemsProvider {
  constructor(private readonly pb: PocketBase) {}

  async loadCollections(): Promise<CollectionLoadResult[]> {
    return Promise.all(ITEMS_COLLECTION_CONFIGS.map((config) => this.loadCollection(config)));
  }

  private async loadCollection<TRecord extends BaseRecord>(config: CollectionConfig<TRecord>): Promise<CollectionLoadResult> {
    try {
      const records = (await this.pb.collection(config.collection).getFullList({ sort: config.sort })) as TRecord[];
      const items = records.map((record) => this.createListItem(record, config));

      return {
        items,
        section: {
          id: config.id,
          label: config.label,
          description: config.description,
          count: items.length,
          imageUrl: items.find((item) => item.imageUrl)?.imageUrl ?? ''
        },
        debug: {
          id: config.id,
          label: config.label,
          count: items.length,
          error: ''
        }
      };
    } catch (error) {
      return this.createErrorResult(config, error);
    }
  }

  private createListItem<TRecord extends BaseRecord>(record: TRecord, config: CollectionConfig<TRecord>): LibraryListItem {
    const imageFieldFilename = this.firstImageFilename(record.image);

    return {
      id: String(record.id ?? ''),
      collectionId: config.id,
      slug: String(record.slug ?? ''),
      name: String(record.name ?? ''),
      meta: config.mapMeta(record),
      description: String(record.notes ?? ''),
      imageUrl: imageFieldFilename ? this.pb.files.getURL(record, imageFieldFilename) : '',
      tags: this.normalizeTags(record.tags),
      par: typeof record.par === 'number' ? record.par : null,
      source: this.serializeRecord(record)
    };
  }

  private createErrorResult<TRecord extends BaseRecord>(config: CollectionConfig<TRecord>, error: unknown): CollectionLoadResult {
    return {
      items: [],
      section: {
        id: config.id,
        label: config.label,
        description: config.description,
        count: 0,
        imageUrl: ''
      },
      debug: {
        id: config.id,
        label: config.label,
        count: 0,
        error: error instanceof Error ? error.message : `Unable to load ${config.label.toLowerCase()}.`
      }
    };
  }

  private firstImageFilename(value: unknown) {
    if (typeof value === 'string') return value.trim();
    if (Array.isArray(value)) {
      const first = value.find((entry) => typeof entry === 'string' && entry.trim());
      return typeof first === 'string' ? first.trim() : '';
    }
    return '';
  }

  private normalizeTags(value: unknown) {
    return Array.isArray(value) ? value.map((tag) => String(tag)).filter(Boolean) : [];
  }

  private serializeRecord(record: BaseRecord) {
    const serialized: Record<string, string | number | boolean | string[] | null> = {};

    for (const [key, value] of Object.entries(record)) {
      if (value == null) {
        serialized[key] = null;
        continue;
      }

      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        serialized[key] = value;
        continue;
      }

      if (Array.isArray(value)) {
        serialized[key] = value.map((entry) => String(entry));
      }
    }

    return serialized;
  }
}

export class ItemsController {
  constructor(
    private readonly provider: ItemsProvider,
    private readonly options: {
      debugEnabled: boolean;
    }
  ) {}

  async load(): Promise<LibraryPayload> {
    const loadedAt = new Date().toISOString();
    const results = await this.provider.loadCollections();
    const collections = results.map((result) => result.debug);
    const totalCount = collections.reduce((sum, collection) => sum + collection.count, 0);
    const errorCount = collections.filter((collection) => Boolean(collection.error)).length;

    return {
      libraryCollections: results.reduce<LibraryCollections>(
        (collections, result) => {
          collections[result.section.id] = result.items;
          return collections;
        },
        {
          cocktails: [],
          beer: [],
          wine: [],
          food: [],
          desserts: [],
          spirits: []
        }
      ),
      librarySections: results.map((result) => result.section),
      libraryDebug: {
        enabled: this.options.debugEnabled,
        loadedAt,
        totalCount,
        collectionCount: collections.length,
        errorCount,
        collections
      }
    };
  }
}