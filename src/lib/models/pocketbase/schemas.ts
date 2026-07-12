import { z } from 'zod';

export const slugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.');

export const tagsSchema = z.array(z.string().min(1)).default([]);

export const baseCatalogInputSchema = z.object({
  name: z.string().min(1),
  slug: slugSchema,
  notes: z.string().optional(),
  tags: tagsSchema
});

export const spiritInputSchema = baseCatalogInputSchema.extend({
  brand: z.string().optional(),
  category: z.string().optional(),
  proof: z.number().optional(),
  abv: z.number().optional(),
  origin: z.string().optional(),
  barcode: z.string().optional()
});

export const cocktailInputSchema = baseCatalogInputSchema.extend({
  baseSpirit: z.string().optional(),
  category: z.string().optional(),
  glassware: z.string().optional(),
  garnish: z.string().optional(),
  ingredients: z.array(z.string().min(1)).default([]),
  method: z.string().optional()
});

export const beerInputSchema = baseCatalogInputSchema.extend({
  brewery: z.string().optional(),
  style: z.string().optional(),
  abv: z.number().optional(),
  ibu: z.number().optional(),
  packageType: z.string().optional()
});

export const wineInputSchema = baseCatalogInputSchema.extend({
  producer: z.string().optional(),
  varietal: z.string().optional(),
  region: z.string().optional(),
  vintage: z.number().optional(),
  abv: z.number().optional()
});

export const foodInputSchema = baseCatalogInputSchema.extend({
  course: z.string().optional(),
  allergens: z.array(z.string().min(1)).default([]),
  pairingNotes: z.string().optional()
});

export const dessertInputSchema = baseCatalogInputSchema.extend({
  style: z.string().optional(),
  allergens: z.array(z.string().min(1)).default([]),
  pairingNotes: z.string().optional()
});

export const barInputSchema = z.object({
  name: z.string().min(1),
  slug: slugSchema,
  city: z.string().optional(),
  timezone: z.string().optional(),
  notes: z.string().optional(),
  active: z.boolean().default(true)
});

export const importJobInputSchema = z.object({
  fileName: z.string().min(1),
  sourceType: z.enum(['spirits', 'cocktails', 'beer', 'wine', 'food', 'desserts', 'bars']),
  status: z.enum(['queued', 'processing', 'complete', 'failed']).default('queued'),
  summary: z.string().optional(),
  unmatchedFiles: z.array(z.string().min(1)).default([]),
  processedAt: z.string().optional(),
  errorReport: z.string().optional()
});
