import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';

import { buildSeedId, createSeedRecord } from '../src/lib/seed/utils';
import type { SeedCategory, SeedRecord } from '../src/lib/seed/types';

const csvDirectory = path.resolve(process.cwd(), 'imports/csv');

type CsvSeedRow = {
  name?: string;
  category?: string;
  subcategory?: string;
  price?: string;
  tags?: string;
  notes?: string;
  image_filename?: string;
  imageFilename?: string;
  image_url?: string;
  imageUrl?: string;
  brand?: string;
  proof?: string;
};

const typeByCategory: Record<SeedCategory, string> = {
  spirits: 'spirit',
  cocktails: 'cocktail',
  beer: 'beer',
  wine: 'wine',
  food: 'food',
  desserts: 'dessert',
  mocktails: 'mocktail',
  ingredients: 'ingredient'
};

function parsePrice(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseTags(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[|,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildNotes(row: CsvSeedRow): string | undefined {
  const parts: string[] = [];

  if (row.notes?.trim()) parts.push(row.notes.trim());
  if (row.brand?.trim()) parts.push(`brand: ${row.brand.trim()}`);
  if (row.proof?.trim()) parts.push(`proof: ${row.proof.trim()}`);
  if (row.image_url?.trim()) parts.push(`image_url: ${row.image_url.trim()}`);
  if (row.imageUrl?.trim()) parts.push(`image_url: ${row.imageUrl.trim()}`);

  return parts.length ? parts.join(' | ') : undefined;
}

function mapCsvRowToSeedRecord(category: SeedCategory, row: CsvSeedRow, index: number): SeedRecord {
  const fallbackName = `${category}-${index + 1}`;
  const name = String(row.name ?? '').trim() || fallbackName;
  const imageFilename = String(row.image_filename ?? row.imageFilename ?? '').trim() || null;

  return createSeedRecord({
    id: buildSeedId(typeByCategory[category], name),
    type: typeByCategory[category],
    name,
    category: String(row.category ?? '').trim() || category,
    subcategory: String(row.subcategory ?? '').trim() || undefined,
    price: parsePrice(row.price),
    notes: buildNotes(row),
    imageFilename,
    imageStatus: imageFilename ? 'matched' : 'missing',
    tags: parseTags(row.tags)
  });
}

export function getCategoryCsvPath(category: SeedCategory) {
  return path.join(csvDirectory, `${category}.csv`);
}

export function loadCsvSeedRecords(category: SeedCategory): SeedRecord[] | null {
  const csvPath = getCategoryCsvPath(category);

  if (!fs.existsSync(csvPath)) {
    return null;
  }

  const csvContents = fs.readFileSync(csvPath, 'utf8');
  const rows = parse(csvContents, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as CsvSeedRow[];

  if (!rows.length) {
    return [];
  }

  return rows.map((row, index) => mapCsvRowToSeedRecord(category, row, index));
}

export function loadCategorySeed(category: SeedCategory, fallback: SeedRecord[]) {
  const records = loadCsvSeedRecords(category);

  if (records) {
    return {
      source: 'csv' as const,
      records
    };
  }

  return {
    source: 'built-in' as const,
    records: fallback
  };
}
