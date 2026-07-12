import fs from 'node:fs';
import path from 'node:path';
import PocketBase from 'pocketbase';

import {
  beerSeed,
  cocktailsSeed,
  dessertsSeed,
  foodSeed,
  ingredientsSeed,
  mocktailsSeed,
  spiritsSeed,
  type SeedCategory,
  type SeedRecord,
  wineSeed
} from '../src/lib/seed';
import { loadCategorySeed } from './seed-csv';

type UpsertSummary = {
  category: SeedCategory;
  source: 'csv' | 'built-in';
  total: number;
  created: number;
  updated: number;
  skipped: number;
  imagesLinked: number;
};

const builtInSeedsByCategory: Record<SeedCategory, SeedRecord[]> = {
  spirits: spiritsSeed,
  cocktails: cocktailsSeed,
  beer: beerSeed,
  wine: wineSeed,
  food: foodSeed,
  desserts: dessertsSeed,
  mocktails: mocktailsSeed,
  ingredients: ingredientsSeed
};

const collectionByCategory: Partial<Record<SeedCategory, 'spirits' | 'cocktails' | 'beer' | 'wine' | 'food' | 'desserts'>> = {
  spirits: 'spirits',
  cocktails: 'cocktails',
  beer: 'beer',
  wine: 'wine',
  food: 'food',
  desserts: 'desserts',
  mocktails: 'cocktails'
};

const imageDirectory = path.join(process.cwd(), 'imports/images/basic');
const withImages = process.argv.includes('--with-images');
const builtInOnly = process.argv.includes('--built-in-only');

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
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mimeFromFileName(fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

function extractBrandFromNotes(notes: string | undefined) {
  if (!notes) return undefined;
  const parts = notes.split('|').map((item) => item.trim());
  const brandPart = parts.find((item) => item.toLowerCase().startsWith('brand:'));
  if (!brandPart) return undefined;
  return brandPart.slice('brand:'.length).trim() || undefined;
}

function extractProofFromNotes(notes: string | undefined) {
  if (!notes) return undefined;
  const parts = notes.split('|').map((item) => item.trim());
  const proofPart = parts.find((item) => item.toLowerCase().startsWith('proof:'));
  if (!proofPart) return undefined;
  const value = Number(proofPart.slice('proof:'.length).trim());
  return Number.isFinite(value) ? value : undefined;
}

function toPayload(category: SeedCategory, record: SeedRecord) {
  const common = {
    name: record.name,
    slug: slugify(record.name),
    notes: record.notes,
    tags: record.tags
  };

  if (category === 'spirits') {
    return {
      ...common,
      category: record.category,
      brand: extractBrandFromNotes(record.notes),
      proof: extractProofFromNotes(record.notes)
    };
  }

  if (category === 'cocktails') {
    return {
      ...common,
      category: record.category,
      baseSpirit: record.subcategory,
      ingredients: [],
      method: record.notes
    };
  }

  if (category === 'mocktails') {
    return {
      ...common,
      category: 'Zero Proof',
      ingredients: [],
      method: record.notes
    };
  }

  if (category === 'beer') {
    return {
      ...common,
      style: record.category
    };
  }

  if (category === 'wine') {
    return {
      ...common,
      region: record.category,
      varietal: record.subcategory
    };
  }

  if (category === 'food') {
    return {
      ...common,
      course: record.category,
      pairingNotes: record.subcategory,
      allergens: []
    };
  }

  if (category === 'desserts') {
    return {
      ...common,
      style: record.category,
      pairingNotes: record.subcategory,
      allergens: []
    };
  }

  return common;
}

async function linkImage(pb: PocketBase, collection: string, id: string, imageFilename: string) {
  const filePath = path.join(imageDirectory, imageFilename);
  if (!fs.existsSync(filePath)) return false;

  const fileBuffer = fs.readFileSync(filePath);
  const file = new File([fileBuffer], imageFilename, { type: mimeFromFileName(imageFilename) });
  const formData = new FormData();
  formData.set('image', file);

  await pb.collection(collection).update(id, formData);
  return true;
}

async function upsertRecord(
  pb: PocketBase,
  category: SeedCategory,
  collection: string,
  record: SeedRecord,
  attachImages: boolean
) {
  const slug = slugify(record.name);
  const payload = toPayload(category, record);

  try {
    const existing = await pb.collection(collection).getFirstListItem(`slug = "${slug}"`);
    await pb.collection(collection).update(existing.id, payload);

    let linkedImage = false;
    if (attachImages && record.imageFilename) {
      linkedImage = await linkImage(pb, collection, existing.id, record.imageFilename);
    }

    return { updated: true as const, linkedImage };
  } catch {
    const created = await pb.collection(collection).create(payload);

    let linkedImage = false;
    if (attachImages && record.imageFilename) {
      linkedImage = await linkImage(pb, collection, created.id, record.imageFilename);
    }

    return { created: true as const, linkedImage };
  }
}

loadEnvFile('.env');

const pocketBaseUrl = process.env.POCKETBASE_URL;
const pocketBaseAdminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
const pocketBaseAdminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;

if (!pocketBaseUrl) throw new Error('POCKETBASE_URL is required');
if (!pocketBaseAdminEmail || !pocketBaseAdminPassword) {
  throw new Error('POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD are required');
}

async function main() {
  const pb = new PocketBase(pocketBaseUrl);
  await pb.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  const summaries: UpsertSummary[] = [];
  const skippedCategories: Array<{ category: SeedCategory; reason: string }> = [];

  for (const [category, builtInRecords] of Object.entries(builtInSeedsByCategory) as Array<[SeedCategory, SeedRecord[]]>) {
    const collection = collectionByCategory[category];
    if (!collection) {
      skippedCategories.push({ category, reason: 'No collection mapping in PocketBase schema' });
      continue;
    }

    const seedSource = builtInOnly ? { source: 'built-in' as const, records: builtInRecords } : loadCategorySeed(category, builtInRecords);
    const { source, records } = seedSource;

    const summary: UpsertSummary = {
      category,
      source,
      total: records.length,
      created: 0,
      updated: 0,
      skipped: 0,
      imagesLinked: 0
    };

    for (const record of records) {
      try {
        const result = await upsertRecord(pb, category, collection, record, withImages);
        if ('created' in result) summary.created += 1;
        if ('updated' in result) summary.updated += 1;
        if (result.linkedImage) summary.imagesLinked += 1;
      } catch {
        summary.skipped += 1;
      }
    }

    summaries.push(summary);
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        withImages,
        builtInOnly,
        imageDirectory: path.relative(process.cwd(), imageDirectory),
        summaries,
        skippedCategories
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(JSON.stringify({ ok: false, message }, null, 2));
  process.exit(1);
});
