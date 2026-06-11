/**
 * Generic hardware search foundation.
 * Supports multiple hardware categories with per-category brand aliases.
 * GPU search is the current consumer; CPU/RAM/MB can be added without changes here.
 */

/** Brand alias map: normalised query string -> brand name (lowercase). */
export type BrandAliases = Record<string, string>;

/** GPU-specific brand aliases. Used by gpus.ts. */
export const GPU_BRAND_ALIASES: BrandAliases = {
  radeon: "amd",
  geforce: "nvidia",
  arc: "intel",
};

/**
 * Generic hardware search matcher.
 * Normalises the query (lowercase, strip hyphens/spaces) and checks against
 * name, slug, brand, and any extra string fields provided by the caller.
 */
export function hardwareMatchesQuery(
  item: { slug: string; name: string; brand: string },
  rawQuery: string,
  aliases: BrandAliases = {},
  extraFields: string[] = [],
): boolean {
  const q = rawQuery.toLowerCase().trim().replace(/[-\s]/g, "");
  if (!q) return true;

  const name = item.name.toLowerCase().replace(/[-\s]/g, "");
  const slug = item.slug.replace(/-/g, "");
  const brand = item.brand.toLowerCase();

  if (name.includes(q) || brand.includes(q) || slug.includes(q)) return true;

  for (const field of extraFields) {
    if (field.toLowerCase().replace(/[-\s]/g, "").includes(q)) return true;
  }

  for (const [alias, mappedBrand] of Object.entries(aliases)) {
    const normAlias = alias.replace(/[-\s]/g, "");
    if (q === normAlias && brand === mappedBrand.toLowerCase()) return true;
  }

  return false;
}

/**
 * Searches a hardware array using hardwareMatchesQuery.
 * Returns all matching items, or the full array if the query is empty.
 */
export function searchHardware<T extends { slug: string; name: string; brand: string }>(
  items: T[],
  query: string,
  aliases: BrandAliases = {},
  extraFields?: (item: T) => string[],
): T[] {
  if (!query.trim()) return items;
  return items.filter((item) =>
    hardwareMatchesQuery(item, query, aliases, extraFields ? extraFields(item) : []),
  );
}
