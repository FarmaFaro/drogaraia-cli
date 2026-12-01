import { compareProducts, literalBrandPack } from '../api/compare.js';
import { resolveMedication, fold } from '../api/medications.js';

const presentationMarker = /\d\s*(?:mg|mcg|ml|g\b|comprimidos?|capsulas?)|\b(?:gts|gotas?|sub[- ]?lingua(?:l|is)|liberacao|xr|sr|lp)\b/;

// Only a literally named brand enters this path. Spelling corrections keep
// their existing confirmation step on the retailer's normal search path.
export async function brandPacks(query, { resolve = resolveMedication, compare = compareProducts } = {}) {
  const text = fold(query);
  if (!presentationMarker.test(text)) return null;
  const identity = await resolve(query);
  if (identity.kind !== 'brand') return null;
  const brand = fold(identity.name);
  if (text !== brand && !text.startsWith(brand + ' ')) return null;
  const result = await compare(query, { resolveNames: true, includeGenerics: false, includeUnpriced: true });
  const originals = new Set((result.requestedBrandSkus ?? result.referenceSkus ?? []).map(String));
  const hits = (result.products ?? result.candidates ?? []).filter(row =>
    originals.has(String(row.sku)) || literalBrandPack(row, query, identity.name));
  return { brand: identity.name, hits };
}

export async function searchBrandPage(query, { page = 0, hitsPerPage = 20 } = {}) {
  const match = await brandPacks(query);
  if (!match) return null;
  const nbHits = match.hits.length;
  return { query, page, hitsPerPage, hits: match.hits.slice(page * hitsPerPage, (page + 1) * hitsPerPage),
    nbHits, nbPages: Math.ceil(nbHits / hitsPerPage), status: nbHits ? 'matches' : 'no_reference',
    searchEvidence: 'verified_brand_presentation' };
}
