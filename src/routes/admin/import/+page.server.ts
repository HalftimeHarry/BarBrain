import type { PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { parse } from 'csv-parse/sync';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

import { normalizeImportRows } from '$lib/import/normalize';
import { createPocketBaseClient } from '$lib/server/pocketbase';
import { describeTestSeedAccess } from '$lib/server/test-seed-access';

const execFileAsync = promisify(execFile);
const testSeedPrefix = '__test_seed__';

const seedCategoryNames = [
  'spirits',
  'cocktails',
  'beer',
  'wine',
  'food',
  'desserts',
  'mocktails',
  'ingredients'
] as const;

type SeedCategoryName = (typeof seedCategoryNames)[number];

function isSeedCategoryName(value: string): value is SeedCategoryName {
  return (seedCategoryNames as readonly string[]).includes(value);
}

async function runSeedCommand(commandArgs: string[]) {
  return execFileAsync('npm', commandArgs, {
    cwd: process.cwd(),
    env: process.env,
    timeout: 120_000,
    maxBuffer: 1024 * 1024
  });
}

function makeTestSeedFileName() {
  return `${testSeedPrefix}-${new Date().toISOString()}.csv`;
}

export const load: PageServerLoad = async ({ locals }) => {
  const testSeedEligibility = describeTestSeedAccess(locals.role, locals.user?.email);

  return {
    canRunTestSeedActions: testSeedEligibility.allowed,
    testSeedEligibilityReason: testSeedEligibility.reason,
    testSeedDebug: testSeedEligibility.debug ?? null
  };
};

export const actions = {
  preview: async ({ request }) => {
    const formData = await request.formData();
    const csv = String(formData.get('csv') ?? '').trim();

    if (!csv) {
      return fail(400, { csv, rawCount: 0, normalized: [] });
    }

    try {
      const records = parse(csv, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      }) as Record<string, string>[];

      const normalized = normalizeImportRows(records);

      return {
        csv,
        rawCount: records.length,
        normalized
      };
    } catch (error) {
      return fail(400, {
        csv,
        rawCount: 0,
        normalized: [],
        error: error instanceof Error ? error.message : 'Unable to parse CSV'
      });
    }
  },

  commitPreview: async ({ request, locals }) => {
    const formData = await request.formData();
    const csv = String(formData.get('csv') ?? '').trim();

    if (!csv) {
      return fail(400, {
        commitPreview: {
          ok: false,
          output: 'Paste CSV rows before saving to import_jobs.'
        }
      });
    }

    try {
      const adminPb = await createPocketBaseClient();
      const records = parse(csv, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      }) as Record<string, string>[];

      const normalized = normalizeImportRows(records);
      const missingImageRows = normalized
        .filter((row) => !row.image_url)
        .map((row) => row.name)
        .filter(Boolean);

      const created = await adminPb.collection('import_jobs').create({
        fileName: `manual-preview-${new Date().toISOString()}.csv`,
        sourceType: 'spirits',
        status: 'complete',
        summary: `Manual preview saved from admin/import. rows=${normalized.length}`,
        unmatchedFiles: missingImageRows,
        processedAt: new Date().toISOString(),
        errorReport: ''
      });

      return {
        csv,
        rawCount: records.length,
        normalized,
        commitPreview: {
          ok: true,
          output: `Saved preview as import job ${created.id} (${normalized.length} row${normalized.length === 1 ? '' : 's'}).`
        }
      };
    } catch (error) {
      return fail(500, {
        commitPreview: {
          ok: false,
          output: error instanceof Error ? error.message : 'Failed to save preview to import_jobs.'
        }
      });
    }
  },

  quickStart: async ({ request }) => {
    const formData = await request.formData();
    const category = String(formData.get('category') ?? 'all').trim().toLowerCase();

    if (category !== 'all' && !isSeedCategoryName(category)) {
      return fail(400, {
        quickStart: {
          ok: false,
          category,
          command: '',
          output: 'Unknown category requested.',
          exitCode: 1
        }
      });
    }

    const commandArgs = category === 'all' ? ['run', 'seed'] : ['run', `seed:${category}`];
    const command = `npm ${commandArgs.join(' ')}`;

    try {
      const result = await runSeedCommand(commandArgs);
      const output = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();

      return {
        quickStart: {
          ok: true,
          category,
          command,
          output: output || 'Seed script completed with no output.',
          exitCode: 0
        }
      };
    } catch (error) {
      const e = error as {
        stdout?: string;
        stderr?: string;
        message?: string;
        code?: number;
      };
      const output = [e.stdout, e.stderr, e.message].filter(Boolean).join('\n').trim();

      return fail(500, {
        quickStart: {
          ok: false,
          category,
          command,
          output: output || 'Seed script failed with no output.',
          exitCode: Number.isInteger(e.code) ? e.code : 1
        }
      });
    }
  },

  testSeed: async ({ locals }) => {
    const testSeedAccess = describeTestSeedAccess(locals.role, locals.user?.email);

    if (!testSeedAccess.allowed) {
      return fail(403, {
        testSeed: {
          ok: false,
          mode: 'seed',
          output: testSeedAccess.reason,
          debug: testSeedAccess.debug ?? null
        }
      });
    }

    try {
      const adminPb = await createPocketBaseClient();
      const created = await adminPb.collection('import_jobs').create({
        fileName: makeTestSeedFileName(),
        sourceType: 'spirits',
        status: 'complete',
        summary: 'test-seed record from admin/import quick action',
        unmatchedFiles: [],
        processedAt: new Date().toISOString(),
        errorReport: ''
      });

      return {
        testSeed: {
          ok: true,
          mode: 'seed',
          output: `Created test seed record ${created.id}.`
        }
      };
    } catch (error) {
      return fail(500, {
        testSeed: {
          ok: false,
          mode: 'seed',
          output: error instanceof Error ? error.message : 'Failed to create test seed record.'
        }
      });
    }
  },

  clearTestSeed: async ({ locals }) => {
    const testSeedAccess = describeTestSeedAccess(locals.role, locals.user?.email);

    if (!testSeedAccess.allowed) {
      return fail(403, {
        testSeed: {
          ok: false,
          mode: 'clear',
          output: testSeedAccess.reason,
          debug: testSeedAccess.debug ?? null
        }
      });
    }

    try {
      const adminPb = await createPocketBaseClient();
      const records = await adminPb.collection('import_jobs').getFullList({
        filter: `fileName ~ "${testSeedPrefix}"`
      });

      if (!records.length) {
        return {
          testSeed: {
            ok: true,
            mode: 'clear',
            output: 'No test seed records found to clear.'
          }
        };
      }

      await Promise.all(records.map((record) => adminPb.collection('import_jobs').delete(record.id)));

      return {
        testSeed: {
          ok: true,
          mode: 'clear',
          output: `Cleared ${records.length} test seed record${records.length === 1 ? '' : 's'}.`
        }
      };
    } catch (error) {
      return fail(500, {
        testSeed: {
          ok: false,
          mode: 'clear',
          output: error instanceof Error ? error.message : 'Failed to clear test seed records.'
        }
      });
    }
  }
};
