import fs from 'node:fs';
import path from 'node:path';
import PocketBase from 'pocketbase';
import { parse } from 'csv-parse/sync';

type CsvRow = Record<string, string | undefined>;

type CollectionConfig = {
  csvPath: string;
  collection: 'spirits' | 'cocktails' | 'beer' | 'wine' | 'food' | 'desserts' | 'bars' | 'bar_tools' | 'condiments';
  sourceType: 'spirits' | 'cocktails' | 'beer' | 'wine' | 'food' | 'desserts' | 'bars' | 'bar_tools' | 'condiments';
  transform: (row: CsvRow) => Record<string, unknown> | null;
};

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;

  const contents = fs.readFileSync(filePath, 'utf8');
  for (const line of contents.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;
    const index = line.indexOf('=');
    if (index === -1) continue;
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function parseNumber(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseTags(value: string | undefined) {
  if (!value) return [] as string[];
  return value
    .split(/[|,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBoolean(value: string | undefined, fallback = true) {
  if (!value) return fallback;
  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
  if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  return fallback;
}

function imagePathFromFilename(filename: string | undefined) {
  const trimmed = String(filename ?? '').trim();
  if (!trimmed) return undefined;
  return `/images/basic/${encodeURIComponent(trimmed)}`;
}

function withPriceNotes(notes: string | undefined, price: string | undefined) {
  const parts: string[] = [];
  if (notes?.trim()) parts.push(notes.trim());
  if (price?.trim()) parts.push(`price: ${price.trim()}`);
  return parts.length ? parts.join(' | ') : undefined;
}

function baseName(row: CsvRow) {
  return String(row.name ?? '').trim();
}

function parseCsv(filePath: string) {
  if (!fs.existsSync(filePath)) return [] as CsvRow[];
  const contents = fs.readFileSync(filePath, 'utf8');
  return parse(contents, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as CsvRow[];
}

loadEnvFile('.env');

const pocketBaseUrl = process.env.POCKETBASE_URL;
const pocketBaseAdminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
const pocketBaseAdminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;

if (!pocketBaseUrl) throw new Error('POCKETBASE_URL is required');
if (!pocketBaseAdminEmail || !pocketBaseAdminPassword) {
  throw new Error('POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD are required');
}

const root = process.cwd();

const configs: CollectionConfig[] = [
  {
    csvPath: path.join(root, 'imports/csv/spirits.csv'),
    collection: 'spirits',
    sourceType: 'spirits',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      const imageFilename = String(row.image_filename ?? '').trim() || undefined;
      return {
        name,
        slug: slugify(name),
        brand: String(row.brand ?? '').trim() || undefined,
        category: String(row.category ?? '').trim() || undefined,
        proof: parseNumber(row.proof),
        image_filename: imageFilename,
        image_url: String(row.image_url ?? '').trim() || imagePathFromFilename(imageFilename),
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/cocktails.csv'),
    collection: 'cocktails',
    sourceType: 'cocktails',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        category: String(row.category ?? '').trim() || undefined,
        method: String(row.notes ?? '').trim() || undefined,
        notes: withPriceNotes(undefined, row.price),
        ingredients: [],
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/mocktails.csv'),
    collection: 'cocktails',
    sourceType: 'cocktails',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        category: String(row.category ?? '').trim() || 'Zero Proof',
        method: String(row.notes ?? '').trim() || undefined,
        notes: withPriceNotes(undefined, row.price),
        ingredients: [],
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/beer.csv'),
    collection: 'beer',
    sourceType: 'beer',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        style: String(row.category ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/wine.csv'),
    collection: 'wine',
    sourceType: 'wine',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        varietal: String(row.subcategory ?? '').trim() || undefined,
        region: String(row.category ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/food.csv'),
    collection: 'food',
    sourceType: 'food',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        course: String(row.category ?? '').trim() || undefined,
        pairingNotes: String(row.subcategory ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        allergens: [],
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/desserts.csv'),
    collection: 'desserts',
    sourceType: 'desserts',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        style: String(row.category ?? '').trim() || undefined,
        pairingNotes: String(row.subcategory ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        allergens: [],
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/bars.csv'),
    collection: 'bars',
    sourceType: 'bars',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        city: String(row.city ?? '').trim() || undefined,
        timezone: String(row.timezone ?? '').trim() || undefined,
        notes: String(row.notes ?? '').trim() || undefined,
        active: parseBoolean(row.active, true)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/bar-tools.csv'),
    collection: 'bar_tools',
    sourceType: 'bar_tools',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        category: String(row.category ?? '').trim() || undefined,
        subcategory: String(row.subcategory ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        tags: parseTags(row.tags)
      };
    }
  },
  {
    csvPath: path.join(root, 'imports/csv/condiments.csv'),
    collection: 'condiments',
    sourceType: 'condiments',
    transform: (row) => {
      const name = baseName(row);
      if (!name) return null;
      return {
        name,
        slug: slugify(name),
        category: String(row.category ?? '').trim() || undefined,
        subcategory: String(row.subcategory ?? '').trim() || undefined,
        notes: withPriceNotes(String(row.notes ?? '').trim() || undefined, row.price),
        tags: parseTags(row.tags)
      };
    }
  }
];

async function upsertBySlug(pb: PocketBase, collection: string, payload: Record<string, unknown>) {
  const slug = String(payload.slug ?? '').trim();
  if (!slug) return { skipped: true as const };

  try {
    const existing = await pb.collection(collection).getFirstListItem(`slug = "${slug}"`);
    await pb.collection(collection).update(existing.id, payload);
    return { updated: true as const };
  } catch {
    await pb.collection(collection).create(payload);
    return { created: true as const };
  }
}

async function main() {
  const pb = new PocketBase(pocketBaseUrl);
  await pb.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  const report: Array<Record<string, unknown>> = [];

  for (const config of configs) {
    const rows = parseCsv(config.csvPath);
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const row of rows) {
      const payload = config.transform(row);
      if (!payload) {
        skipped += 1;
        continue;
      }

      const result = await upsertBySlug(pb, config.collection, payload);
      if ('created' in result) created += 1;
      else if ('updated' in result) updated += 1;
      else skipped += 1;
    }

    const summary = `${path.basename(config.csvPath)} rows=${rows.length} created=${created} updated=${updated} skipped=${skipped}`;

    await pb.collection('import_jobs').create({
      fileName: path.basename(config.csvPath),
      sourceType: config.sourceType,
      status: 'complete',
      summary,
      unmatchedFiles: [],
      processedAt: new Date().toISOString(),
      errorReport: ''
    });

    report.push({
      collection: config.collection,
      sourceType: config.sourceType,
      file: path.basename(config.csvPath),
      rows: rows.length,
      created,
      updated,
      skipped
    });
  }

  console.log(JSON.stringify({ ok: true, report }, null, 2));
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(JSON.stringify({ ok: false, message }, null, 2));
  process.exit(1);
});
