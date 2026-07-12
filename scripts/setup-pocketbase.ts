import fs from 'node:fs';
import PocketBase from 'pocketbase';

import { pocketBaseCollections, PocketBaseCollectionManager } from '../src/lib/models/pocketbase';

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

loadEnvFile('.env');

const pocketBaseUrl = process.env.POCKETBASE_URL;
const pocketBaseAdminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
const pocketBaseAdminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;
const dryRun = process.argv.includes('--dry-run');

if (!pocketBaseUrl) {
  throw new Error('POCKETBASE_URL is required');
}

if (!pocketBaseAdminEmail || !pocketBaseAdminPassword) {
  throw new Error('POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD are required');
}

async function main() {
  const client = new PocketBase(pocketBaseUrl);
  await client.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  if (dryRun) {
    console.log(JSON.stringify(pocketBaseCollections.map((collection) => collection.toPayload()), null, 2));
    return;
  }

  const manager = new PocketBaseCollectionManager(client);
  const results = await manager.ensureAll(pocketBaseCollections);

  console.log(JSON.stringify({ ok: true, results }, null, 2));
}

main().catch((error) => {
  const err = error as {
    message?: string;
    status?: number;
    data?: unknown;
    response?: unknown;
  };

  console.error(
    JSON.stringify(
      {
        ok: false,
        message: error instanceof Error ? error.message : String(error),
        status: err?.status,
        data: err?.data,
        response: err?.response
      },
      null,
      2
    )
  );
  process.exit(1);
});
