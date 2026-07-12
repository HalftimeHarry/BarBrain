import { seedRecordSchema, type SeedRecord } from './types';

export function slugifySeedName(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildSeedId(prefix: string, name: string) {
  return `${prefix}-${slugifySeedName(name)}`;
}

export function createSeedRecord(record: Omit<SeedRecord, 'displayName' | 'imageStatus' | 'enabled' | 'tags'> & Partial<Pick<SeedRecord, 'displayName' | 'imageStatus' | 'enabled' | 'tags'>>) {
  return seedRecordSchema.parse({
    displayName: record.displayName ?? record.name,
    imageStatus: record.imageStatus ?? (record.imageFilename ? 'matched' : 'missing'),
    enabled: record.enabled ?? true,
    tags: record.tags ?? [],
    ...record
  });
}

export function validateSeedRecords(records: unknown[]) {
  return records.map((record, index) => {
    const parsed = seedRecordSchema.safeParse(record);

    if (parsed.success) {
      return { index, success: true as const, value: parsed.data };
    }

    return {
      index,
      success: false as const,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || 'record'}: ${issue.message}`)
    };
  });
}

export function summarizeSeedRecords(records: SeedRecord[]) {
  const matchedImages = records.filter((record) => record.imageStatus === 'matched').length;
  const missingImages = records.filter((record) => record.imageStatus === 'missing').length;

  return {
    total: records.length,
    matchedImages,
    missingImages
  };
}
