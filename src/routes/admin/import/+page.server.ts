import { fail } from '@sveltejs/kit';
import { parse } from 'csv-parse/sync';

import { normalizeImportRows } from '$lib/import/normalize';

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
  }
};
