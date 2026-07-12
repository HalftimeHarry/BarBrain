import fs from 'node:fs';
import path from 'node:path';
import PocketBase from 'pocketbase';
import { parse } from 'csv-parse/sync';

type CsvRow = {
  name?: string;
  category?: string;
  proof?: string;
  brand?: string;
  image_url?: string;
  notes?: string;
};

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const contents = fs.readFileSync(filePath, 'utf8');

  for (const line of contents.split(/\r?\n/)) {
    if (!line || line.startsWith('#')) continue;

    const index = line.indexOf('=');
    if (index === -1) continue;

    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1);

    if (!(key in process.env)) {
      process.env[key] = value;
    }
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

function parseProof(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

loadEnvFile('.env');

const pocketBaseUrl = process.env.POCKETBASE_URL;
const pocketBaseAdminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
const pocketBaseAdminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;

const csvArg = process.argv[2];
const csvPath = csvArg ? path.resolve(process.cwd(), csvArg) : path.resolve(process.cwd(), 'imports/csv/basic-image-tests.csv');

if (!pocketBaseUrl) {
  throw new Error('POCKETBASE_URL is required');
}

if (!pocketBaseAdminEmail || !pocketBaseAdminPassword) {
  throw new Error('POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD are required');
}

if (!fs.existsSync(csvPath)) {
  throw new Error(`CSV file not found: ${csvPath}`);
}

async function upsertSpirit(pb: PocketBase, row: CsvRow) {
  const name = String(row.name ?? '').trim();
  if (!name) {
    return { skipped: true as const, reason: 'Missing name' };
  }

  const slug = slugify(name);
  const payload = {
    name,
    slug,
    brand: String(row.brand ?? '').trim() || undefined,
    category: String(row.category ?? '').trim() || undefined,
    proof: parseProof(row.proof),
    notes: String(row.notes ?? '').trim() || undefined,
    tags: [] as string[]
  };

  try {
    const existing = await pb.collection('spirits').getFirstListItem(`slug = "${slug}"`);
    await pb.collection('spirits').update(existing.id, payload);
    return { updated: true as const, id: existing.id, slug };
  } catch {
    const created = await pb.collection('spirits').create(payload);
    return { created: true as const, id: created.id, slug };
  }
}

async function main() {
  const pb = new PocketBase(pocketBaseUrl);
  await pb.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  const csvContents = fs.readFileSync(csvPath, 'utf8');
  const rows = parse(csvContents, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }) as CsvRow[];

  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  const unmatchedFiles = rows
    .filter((row) => !String(row.image_url ?? '').trim())
    .map((row) => String(row.name ?? '').trim())
    .filter(Boolean);

  for (const row of rows) {
    const result = await upsertSpirit(pb, row);
    if ('created' in result) createdCount += 1;
    if ('updated' in result) updatedCount += 1;
    if ('skipped' in result) skippedCount += 1;
  }

  const importJob = await pb.collection('import_jobs').create({
    fileName: path.basename(csvPath),
    sourceType: 'spirits',
    status: 'complete',
    summary: `import-basic rows=${rows.length} created=${createdCount} updated=${updatedCount} skipped=${skippedCount}`,
    unmatchedFiles,
    processedAt: new Date().toISOString(),
    errorReport: ''
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        csvPath,
        totalRows: rows.length,
        createdCount,
        updatedCount,
        skippedCount,
        importJobId: importJob.id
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
