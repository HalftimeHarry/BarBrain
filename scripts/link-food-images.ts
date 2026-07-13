import fs from 'node:fs';
import path from 'node:path';

import { foodSeed } from '../src/lib/seed/food';

type FoodSeedRecord = (typeof foodSeed)[number];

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

function findBestImage(seedRecord: FoodSeedRecord, imageFiles: string[]) {
  const target = normalizeText(seedRecord.name);
  let best: { filePath: string; score: number } | null = null;

  for (const filePath of imageFiles) {
    const score = scoreMatch(target, normalizeText(path.basename(filePath)));
    if (!best || score > best.score) {
      best = { filePath, score };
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

function collectSourceImages(root: string) {
  const candidateDirs = [
    path.join(root, 'imports/images/food'),
    path.join(root, 'imports/images/basic'),
    path.join(root, 'assets/originals/food')
  ];

  const files: string[] = [];
  for (const dir of candidateDirs) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (!/\.(png|jpg|jpeg|webp)$/i.test(entry.name)) continue;
      files.push(path.join(dir, entry.name));
    }
  }

  return files;
}

async function main() {
  const root = process.cwd();
  const targetDir = path.join(root, 'static/images/food');

  ensureDir(targetDir);

  const imageFiles = collectSourceImages(root);
  if (!imageFiles.length) {
    console.log(
      JSON.stringify(
        {
          ok: true,
          targetDir: path.relative(root, targetDir),
          totalFoodRecords: foodSeed.length,
          linked: 0,
          unmatched: foodSeed.length,
          unmatchedItems: foodSeed.map((record) => record.name),
          message: 'No source food images found in imports/images/food, imports/images/basic, or assets/originals/food.'
        },
        null,
        2
      )
    );
    return;
  }

  let linked = 0;
  let unmatched = 0;
  const unmatchedItems: string[] = [];

  for (const record of foodSeed) {
    const match = findBestImage(record, imageFiles);
    if (!match) {
      unmatched += 1;
      unmatchedItems.push(record.name);
      continue;
    }

    const ext = path.extname(match.filePath).toLowerCase() || '.png';

    copyAliases(match.filePath, targetDir, record.id, ext);

    const plainSlug = record.id.replace(/^food-/, '');
    if (plainSlug !== record.id) {
      copyAliases(match.filePath, targetDir, plainSlug, ext);
    }

    linked += 1;
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        sourceDirs: ['imports/images/food', 'imports/images/basic', 'assets/originals/food'],
        targetDir: path.relative(root, targetDir),
        totalFoodRecords: foodSeed.length,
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
