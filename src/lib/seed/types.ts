import { z } from 'zod';

export const categoryNames = [
  'spirits',
  'cocktails',
  'beer',
  'wine',
  'food',
  'desserts',
  'mocktails',
  'ingredients'
] as const;

export type SeedCategory = (typeof categoryNames)[number];

export const seedImageStatusSchema = z.enum(['matched', 'missing']);

export const seedRecordSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  name: z.string().min(1),
  displayName: z.string().min(1),
  category: z.string().min(1),
  subcategory: z.string().optional(),
  price: z.number().optional(),
  notes: z.string().optional(),
  imageFilename: z.string().nullable().optional(),
  imageStatus: seedImageStatusSchema.default('missing'),
  enabled: z.boolean().default(true),
  tags: z.array(z.string().min(1)).default([])
});

export type SeedRecord = z.infer<typeof seedRecordSchema>;

export type SeedFile<T extends SeedRecord = SeedRecord> = {
  category: SeedCategory;
  records: T[];
};

export type SeedReportItem = {
  category: SeedCategory;
  total: number;
  matchedImages: number;
  missingImages: number;
  validationErrors: string[];
};
