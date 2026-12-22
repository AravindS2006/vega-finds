const SAVED_KEY = 'vega_finds_saved_slugs_v1';
const DRAFTS_KEY = 'vega_finds_studio_drafts_v1';

export function getSavedSlugs() {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setSavedSlugs(slugs) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(slugs));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStudioDrafts() {
  try {
    const raw = localStorage.getItem(DRAFTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStudioDrafts(drafts) {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota errors
  }
}
