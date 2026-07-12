import fs from 'node:fs';
import path from 'node:path';
import PocketBase from 'pocketbase';

type SpiritRecord = {
  id: string;
  name?: string;
  image?: string | string[];
  image_filename?: string;
  imageFilename?: string;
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

function normalizeText(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[’'`]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase();
}

function mimeFromFileName(fileName: string) {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

function hasImageValue(image: unknown) {
  if (Array.isArray(image)) return image.length > 0;
  return typeof image === 'string' && image.trim().length > 0;
}

function scoreMatch(target: string, candidate: string) {
  if (!target || !candidate) return 0;
  if (target === candidate) return 100;
  if (candidate.includes(target) || target.includes(candidate)) return 80;

  const targetTokens = new Set(target.split(' ').filter(Boolean));
  const candidateTokens = new Set(candidate.split(' ').filter(Boolean));

  let overlap = 0;
  for (const token of targetTokens) {
    if (candidateTokens.has(token)) overlap += 1;
  }

  if (!overlap) return 0;
  return Math.round((overlap / Math.max(targetTokens.size, candidateTokens.size)) * 60);
}

function findBestImage(fileNames: string[], targetValues: string[]) {
  const normalizedFiles = fileNames.map((name) => ({
    name,
    normalized: normalizeText(name)
  }));

  let best: { fileName: string; score: number } | null = null;

  for (const rawTarget of targetValues) {
    const target = normalizeText(rawTarget);
    if (!target) continue;

    for (const file of normalizedFiles) {
      const score = scoreMatch(target, file.normalized);
      if (!best || score > best.score) {
        best = { fileName: file.name, score };
      }
    }

    if (best?.score === 100) break;
  }

  return best && best.score >= 60 ? best.fileName : null;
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
const imageDirectory = path.join(root, 'imports/images/basic');
const force = process.argv.includes('--force');

async function main() {
  if (!fs.existsSync(imageDirectory)) {
    throw new Error(`Image directory not found: ${imageDirectory}`);
  }

  const imageFiles = fs
    .readdirSync(imageDirectory)
    .filter((name) => /\.(png|jpg|jpeg|webp)$/i.test(name));

  const pb = new PocketBase(pocketBaseUrl);
  await pb.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  const spirits = (await pb.collection('spirits').getFullList({ sort: 'name' })) as unknown as SpiritRecord[];

  let matched = 0;
  let updated = 0;
  let skippedHasImage = 0;
  let unmatched = 0;

  const unmatchedNames: string[] = [];

  for (const spirit of spirits) {
    if (!force && hasImageValue(spirit.image)) {
      skippedHasImage += 1;
      continue;
    }

    const candidates = [
      String(spirit.image_filename ?? '').trim(),
      String(spirit.imageFilename ?? '').trim(),
      String(spirit.name ?? '').trim()
    ].filter(Boolean);

    const match = findBestImage(imageFiles, candidates);
    if (!match) {
      unmatched += 1;
      if (spirit.name) unmatchedNames.push(spirit.name);
      continue;
    }

    matched += 1;

    const filePath = path.join(imageDirectory, match);
    const fileBuffer = fs.readFileSync(filePath);
    const file = new File([fileBuffer], match, { type: mimeFromFileName(match) });
    const formData = new FormData();
    formData.set('image', file);

    await pb.collection('spirits').update(spirit.id, formData);
    updated += 1;
  }

  await pb.collection('import_jobs').create({
    fileName: 'link-spirit-images',
    sourceType: 'spirits',
    status: 'complete',
    summary: `linked=${updated} matched=${matched} skipped_has_image=${skippedHasImage} unmatched=${unmatched}`,
    unmatchedFiles: unmatchedNames,
    processedAt: new Date().toISOString(),
    errorReport: ''
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        imageDirectory: path.relative(root, imageDirectory),
        totalSpirits: spirits.length,
        matched,
        updated,
        skippedHasImage,
        unmatched,
        unmatchedNames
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
