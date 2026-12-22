import { siteConfig } from '../data/siteConfig.js';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Publishes the complete Vega Finds product catalog directly to src/data/products.json
 * in GitHub using a fine-grained Personal Access Token stored ONLY in the user's browser.
 * Triggers GitHub Actions to rebuild real static /p/<slug>/index.html pages with WhatsApp OG tags.
 */
export async function publishProductsToGitHub(productsArray, token, commitMessage) {
  const cleanToken = (token || '').trim();
  if (!cleanToken) {
    throw new Error('Add your GitHub fine-grained Personal Access Token first in Analytics & Setup.');
  }

  const repo = siteConfig.githubRepo || 'AravindS2006/vega-finds';
  const filePath = 'src/data/products.json';
  const endpoint = `https://api.github.com/repos/${repo}/contents/${filePath}`;

  const headers = {
    Authorization: `Bearer ${cleanToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  // 1. Fetch current file SHA
  const getResp = await fetch(endpoint, { headers });
  if (!getResp.ok) {
    const errText = await getResp.text();
    throw new Error(`Could not read repository file (${getResp.status}): ${errText.slice(0, 140)}`);
  }
  const existing = await getResp.json();
  const currentSha = existing.sha;

  // 2. Clean local-only flags before saving
  const cleanedCatalog = productsArray.map(({ isLocal, isDraftPreview, ...rest }) => rest);
  const contentJson = JSON.stringify(cleanedCatalog, null, 2) + '\n';

  // 3. Commit updated products.json
  const putResp = await fetch(endpoint, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage || `chore(catalog): update Vega Finds products (${cleanedCatalog.length} items)`,
      content: utf8ToBase64(contentJson),
      sha: currentSha,
      branch: 'main'
    })
  });

  if (!putResp.ok) {
    const errText = await putResp.text();
    throw new Error(`Publish failed (${putResp.status}): ${errText.slice(0, 160)}`);
  }

  const result = await putResp.json();
  return {
    commitUrl: result.commit?.html_url || `https://github.com/${repo}/commits/main`,
    commitSha: result.commit?.sha?.slice(0, 7) || 'updated',
    totalCount: cleanedCatalog.length
  };
}

export async function fetchRemoteCatalog(token) {
  const repo = siteConfig.githubRepo || 'AravindS2006/vega-finds';
  const endpoint = `https://api.github.com/repos/${repo}/contents/src/data/products.json`;
  const headers = {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token.trim()}` } : {})
  };
  const resp = await fetch(endpoint, { headers });
  if (!resp.ok) throw new Error(`Failed to fetch remote catalog (${resp.status})`);
  const data = await resp.json();
  return JSON.parse(base64ToUtf8(data.content));
}
