const SAVED_KEY = 'vega_finds_saved_slugs_v1';
const CUSTOM_PRODUCTS_KEY = 'vega_finds_custom_products_v2';
const DELETED_SLUGS_KEY = 'vega_finds_deleted_slugs_v2';
const OVERRIDES_KEY = 'vega_finds_product_overrides_v2';
const HOUSEHOLD_KEY = 'vega_finds_household_size_v1';
const GH_TOKEN_KEY = 'vega_finds_github_pat_v1';
const STUDIO_HISTORY_KEY = 'vega_finds_studio_history_v1';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedSlugs() {
  const v = readJson(SAVED_KEY, []);
  return Array.isArray(v) ? v : [];
}

export function setSavedSlugs(slugs) {
  writeJson(SAVED_KEY, slugs);
}

export function getCustomProducts() {
  const v = readJson(CUSTOM_PRODUCTS_KEY, []);
  return Array.isArray(v) ? v : [];
}

export function setCustomProducts(items) {
  writeJson(CUSTOM_PRODUCTS_KEY, items);
}

export function getDeletedSlugs() {
  const v = readJson(DELETED_SLUGS_KEY, []);
  return Array.isArray(v) ? v : [];
}

export function setDeletedSlugs(slugs) {
  writeJson(DELETED_SLUGS_KEY, slugs);
}

export function getProductOverrides() {
  const v = readJson(OVERRIDES_KEY, {});
  return v && typeof v === 'object' ? v : {};
}

export function setProductOverrides(map) {
  writeJson(OVERRIDES_KEY, map);
}

export function getHouseholdSize() {
  return readJson(HOUSEHOLD_KEY, 'family4');
}

export function setHouseholdSize(size) {
  writeJson(HOUSEHOLD_KEY, size);
}

export function getGitHubToken() {
  try {
    return localStorage.getItem(GH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setGitHubToken(token) {
  try {
    if (token) localStorage.setItem(GH_TOKEN_KEY, token.trim());
    else localStorage.removeItem(GH_TOKEN_KEY);
  } catch {
    // Ignore storage issues
  }
}

export function getStudioHistory() {
  const v = readJson(STUDIO_HISTORY_KEY, []);
  return Array.isArray(v) ? v : [];
}

export function setStudioHistory(list) {
  writeJson(STUDIO_HISTORY_KEY, list);
}

/**
 * Merges static JSON catalog + local edits + newly added Studio products
 * so every product added in Studio immediately appears live across the entire site.
 */
export function mergeCatalog(baseProducts) {
  const deleted = new Set(getDeletedSlugs());
  const overrides = getProductOverrides();
  const custom = getCustomProducts();

  const mergedBase = baseProducts
    .filter((p) => !deleted.has(p.slug))
    .map((p) => (overrides[p.slug] ? { ...p, ...overrides[p.slug], isEdited: true } : p));

  const baseSlugs = new Set(mergedBase.map((p) => p.slug));
  const localNew = custom
    .filter((p) => !baseSlugs.has(p.slug) && !deleted.has(p.slug))
    .map((p) => ({ ...p, isLocal: true }));

  return [...localNew, ...mergedBase];
}
