import fs from 'node:fs';
import path from 'node:path';

import { wineSeed } from '../src/lib/seed/wine';

type WineSeedRecord = (typeof wineSeed)[number];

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

function keyFromName(name: string) {
  const normalized = normalizeText(name);
  const beforeDash = normalized.split(' - ')[0]?.trim() ?? normalized;
  const tokens = beforeDash.split(' ').filter(Boolean);
  const vintageIndex = tokens.findIndex((token) => /^\d{4}$/.test(token));

  const keys = new Set<string>();
  keys.add(normalized);
  keys.add(beforeDash);

  if (vintageIndex > 0) {
    keys.add(tokens.slice(0, vintageIndex + 1).join(' '));
    keys.add(`${tokens[vintageIndex - 1]} ${tokens[vintageIndex]}`);
  }

  if (tokens.length >= 2) keys.add(tokens.slice(0, 2).join(' '));
  if (tokens.length >= 3) keys.add(tokens.slice(0, 3).join(' '));

  return [...keys].filter(Boolean);
}

function scoreMatch(keys: string[], candidate: string) {
  const candidateTokens = new Set(candidate.split(' ').filter(Boolean));
  let best = 0;

  for (const key of keys) {
    if (!key) continue;
    if (candidate === key) return 100;
    if (candidate.startsWith(key) || candidate.includes(key)) {
      best = Math.max(best, 88);
      continue;
    }

    const keyTokens = new Set(key.split(' ').filter(Boolean));
    let overlap = 0;
    for (const token of keyTokens) {
      if (candidateTokens.has(token)) overlap += 1;
    }

    if (!overlap) continue;
    const tokenScore = Math.round((overlap / Math.max(keyTokens.size, candidateTokens.size)) * 75);
    best = Math.max(best, tokenScore);
  }

  return best;
}

function findBestImage(seedRecord: WineSeedRecord, imageFiles: string[]) {
  const keys = keyFromName(seedRecord.name);

  let best: { fileName: string; score: number } | null = null;
  for (const fileName of imageFiles) {
    const score = scoreMatch(keys, normalizeText(fileName));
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

async function main() {
  const root = process.cwd();
  const sourceDir = path.join(root, 'imports/images/basic');
  const targetDir = path.join(root, 'static/images/wine');

  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source directory missing: ${sourceDir}`);
  }

  ensureDir(targetDir);

  const imageFiles = fs.readdirSync(sourceDir).filter((fileName) => /\.(png|jpg|jpeg|webp)$/i.test(fileName));

  let linked = 0;
  let unmatched = 0;
  const unmatchedItems: string[] = [];
  const actions: Array<{ id: string; source: string; output: string; score: number }> = [];

  for (const record of wineSeed) {
    const match = findBestImage(record, imageFiles);
    if (!match) {
      unmatched += 1;
      unmatchedItems.push(record.name);
      continue;
    }

    const ext = path.extname(match.fileName).toLowerCase() || '.png';
    const outputFileName = `${record.id}${ext}`;
    const jpgAliasFileName = `${record.id}.jpg`;
    const sourcePath = path.join(sourceDir, match.fileName);
    const outputPath = path.join(targetDir, outputFileName);
    const jpgAliasPath = path.join(targetDir, jpgAliasFileName);

    fs.copyFileSync(sourcePath, outputPath);
    // Keep a stable .jpg URL working for UI/debug links regardless of source extension.
    if (outputFileName !== jpgAliasFileName) {
      fs.copyFileSync(sourcePath, jpgAliasPath);
    }
    linked += 1;

    actions.push({
      id: record.id,
      source: match.fileName,
      output: outputFileName,
      score: match.score
    });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        sourceDir: path.relative(root, sourceDir),
        targetDir: path.relative(root, targetDir),
        totalWineRecords: wineSeed.length,
        linked,
        unmatched,
        actions,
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
