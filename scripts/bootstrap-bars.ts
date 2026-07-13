import fs from 'node:fs';
import PocketBase from 'pocketbase';

type BasicBarSeed = {
  name: string;
  city: string;
  timezone: string;
  active: boolean;
  notes: string;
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

const defaultBars: BasicBarSeed[] = [
  {
    name: 'The Guild Bar',
    city: 'San Diego',
    timezone: 'America/Los_Angeles',
    active: true,
    notes: 'Primary floor bar profile.'
  },
  {
    name: 'The Guild Bar - Patio',
    city: 'San Diego',
    timezone: 'America/Los_Angeles',
    active: true,
    notes: 'Patio service bar profile.'
  },
  {
    name: 'The Guild Bar - Lounge',
    city: 'San Diego',
    timezone: 'America/Los_Angeles',
    active: true,
    notes: 'Lounge service bar profile.'
  },
  {
    name: 'The Guild Bar - Events',
    city: 'San Diego',
    timezone: 'America/Los_Angeles',
    active: true,
    notes: 'Private events and overflow bar profile.'
  }
];

loadEnvFile('.env');

const pocketBaseUrl = process.env.POCKETBASE_URL;
const pocketBaseAdminEmail = process.env.POCKETBASE_ADMIN_EMAIL;
const pocketBaseAdminPassword = process.env.POCKETBASE_ADMIN_PASSWORD;

if (!pocketBaseUrl) throw new Error('POCKETBASE_URL is required');
if (!pocketBaseAdminEmail || !pocketBaseAdminPassword) {
  throw new Error('POCKETBASE_ADMIN_EMAIL and POCKETBASE_ADMIN_PASSWORD are required');
}

async function upsertBar(pb: PocketBase, bar: BasicBarSeed) {
  const slug = slugify(bar.name);
  const payload = {
    name: bar.name,
    slug,
    city: bar.city,
    timezone: bar.timezone,
    active: bar.active,
    notes: bar.notes
  };

  try {
    const existing = await pb.collection('bars').getFirstListItem(`slug = "${slug}"`);
    await pb.collection('bars').update(existing.id, payload);
    return { action: 'updated' as const, slug };
  } catch {
    await pb.collection('bars').create(payload);
    return { action: 'created' as const, slug };
  }
}

async function main() {
  const pb = new PocketBase(pocketBaseUrl);
  await pb.admins.authWithPassword(pocketBaseAdminEmail, pocketBaseAdminPassword);

  let created = 0;
  let updated = 0;
  const actions: Array<{ action: 'created' | 'updated'; slug: string }> = [];

  for (const bar of defaultBars) {
    const result = await upsertBar(pb, bar);
    actions.push(result);
    if (result.action === 'created') created += 1;
    if (result.action === 'updated') updated += 1;
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        total: defaultBars.length,
        created,
        updated,
        actions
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
