export type ImportRecord = {
  name: string;
  category: string;
  proof?: number;
  brand?: string;
  image_url?: string;
  notes?: string;
};

export function normalizeImportRows(rows: Record<string, string>[]): ImportRecord[] {
  return rows
    .map((row) => ({
      name: row.name?.trim() ?? '',
      category: row.category?.trim() ?? '',
      proof: row.proof ? Number(row.proof) : undefined,
      brand: row.brand?.trim() || undefined,
      image_url: row.image_url?.trim() || undefined,
      notes: row.notes?.trim() || undefined
    }))
    .filter((row) => row.name.length > 0 && row.category.length > 0);
}
