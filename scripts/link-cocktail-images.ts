import fs from 'node:fs';
import path from 'node:path';

import { cocktailsSeed } from '../src/lib/seed/cocktails';

type CocktailSeedRecord = (typeof cocktailsSeed)[number];

function normalizeText(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase();
}

function scoreMatch(target: string, candidate: string) {
  if (!target || !candidate) return 0;
  if (target === candidate) return 100;
  if (candidate.includes(target) || target.includes(candidate)) return 88;

  const targetTokens = new Set(target.split(' ').filter(Boolean));
  const candidateTokens = new Set(candidate.split(' ').filter(Boolean));

  let overlap = 0;
  for (const token of targetTokens) {
    if (candidateTokens.has(token)) overlap += 1;
  }

  if (!overlap) return 0;
  return Math.round((overlap / Math.max(targetTokens.size, candidateTokens.size)) * 75);
}

function findBestImage(seedRecord: CocktailSeedRecord, imageFiles: string[]) {
  const target = normalizeText(seedRecord.name);
  let best: { fileName: string; score: number } | null = null;

  for (const fileName of imageFiles) {
    const score = scoreMatch(target, normalizeText(fileName));
    if (!best || score > best.score) {
      best = { fileName, score };
    }
  }

  return best && best.score >= 50 ? best : null;
}

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyAliases(sourcePath: string, targetDir: string, baseName: string, extension: string) {
  const nativeFileName = `${baseName}${extension}`;
  const jpgAlias = `${baseName}.jpg`;

  fs.copyFileSync(sourcePath, path.join(targetDir, nativeFileName));
  if (nativeFileName !== jpgAlias) {
    fs.copyFileSync(sourcePath, path.join(targetDir, jpgAlias));
  }
}

async function main() {
  const root = process.cwd();
  const sourceDir = path.join(root, 'imports/images/basic');
  const targetDir = path.join(root, 'static/images/cocktails');

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source directory missing: ${sourceDir}`);
  }

  ensureDir(targetDir);

  const imageFiles = fs.readdirSync(sourceDir).filter((fileName) => /\.(png|jpg|jpeg|webp)$/i.test(fileName));

  let linked = 0;
  let unmatched = 0;
  const unmatchedItems: string[] = [];

  for (const record of cocktailsSeed) {
    const match = findBestImage(record, imageFiles);
    if (!match) {
      unmatched += 1;
      unmatchedItems.push(record.name);
      continue;
    }

    const ext = path.extname(match.fileName).toLowerCase() || '.png';
    const sourcePath = path.join(sourceDir, match.fileName);

    // cocktail-... IDs used by some generated paths.
    copyAliases(sourcePath, targetDir, record.id, ext);

    // plain slug used by deeper cocktail pages.
    const plainSlug = record.id.replace(/^cocktail-/, '');
    if (plainSlug !== record.id) {
      copyAliases(sourcePath, targetDir, plainSlug, ext);
    }

    linked += 1;
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        sourceDir: path.relative(root, sourceDir),
        targetDir: path.relative(root, targetDir),
        totalCocktailRecords: cocktailsSeed.length,
        linked,
        unmatched,
        unmatchedItems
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
