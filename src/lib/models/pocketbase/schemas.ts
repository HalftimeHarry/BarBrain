import { z } from 'zod';

export const slugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only.');

export const tagsSchema = z.array(z.string().min(1)).default([]);

export const authRoleSchema = z.enum(['owner', 'admin', 'manager', 'billing', 'member']);
export type AuthRole = z.infer<typeof authRoleSchema>;

export const dashboardViewSchema = z.enum(['overall', 'server', 'quick', 'custom']);
export type DashboardView = z.infer<typeof dashboardViewSchema>;

export const dashboardCustomSelectionSchema = z.array(z.string().min(1)).default([]);

export const baseCatalogInputSchema = z.object({
  name: z.string().min(1),
  slug: slugSchema,
  notes: z.string().optional(),
  tags: tagsSchema
});

export const spiritInputSchema = baseCatalogInputSchema.extend({
  price: z.number().optional(),
  par: z.number().min(2).optional(),
  brand: z.string().optional(),
  category: z.string().optional(),
  proof: z.number().optional(),
  abv: z.number().optional(),
  origin: z.string().optional(),
  barcode: z.string().optional()
});

export const cocktailInputSchema = baseCatalogInputSchema.extend({
  price: z.number().optional(),
  par: z.number().min(2).optional(),
  baseSpirit: z.string().optional(),
  category: z.string().optional(),
  glassware: z.string().optional(),
  garnish: z.string().optional(),
  ingredients: z.array(z.string().min(1)).default([]),
  method: z.string().optional()
});

export const beerInputSchema = baseCatalogInputSchema.extend({
  price: z.number().optional(),
  par: z.number().min(2).optional(),
  brewery: z.string().optional(),
  style: z.string().optional(),
  abv: z.number().optional(),
  ibu: z.number().optional(),
  packageType: z.string().optional()
});

export const wineInputSchema = baseCatalogInputSchema.extend({
  price: z.number().optional(),
  par: z.number().min(2).optional(),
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

export const barToolInputSchema = baseCatalogInputSchema.extend({
  category: z.string().optional(),
  subcategory: z.string().optional()
});

export const condimentInputSchema = baseCatalogInputSchema.extend({
  category: z.string().optional(),
  subcategory: z.string().optional()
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
  sourceType: z.enum(['spirits', 'cocktails', 'beer', 'wine', 'food', 'desserts', 'bars', 'bar_tools', 'condiments']),
  status: z.enum(['queued', 'processing', 'complete', 'failed']).default('queued'),
  summary: z.string().optional(),
  unmatchedFiles: z.array(z.string().min(1)).default([]),
  processedAt: z.string().optional(),
  errorReport: z.string().optional()
});

export const authProfileInputSchema = z.object({
  name: z.string().min(1),
  role: authRoleSchema.default('member'),
  plan: z.string().optional(),
  billingStatus: z.string().optional()
});

export const userProfileInputSchema = z.object({
  userId: z.string().min(1),
  name: z.string().min(1),
  role: authRoleSchema.default('member'),
  canAccessImport: z.boolean().default(true),
  dashboardView: dashboardViewSchema.default('overall'),
  dashboardCustomSelection: dashboardCustomSelectionSchema,
  plan: z.string().optional(),
  billingStatus: z.string().optional()
});
