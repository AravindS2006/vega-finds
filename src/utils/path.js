export const BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/');

export function resolveAsset(relativePath) {
  if (!relativePath) return '';
  if (/^(https?:|data:|blob:)/i.test(relativePath)) return relativePath;
  const cleaned = relativePath.replace(/^\.?\//, '');
  return `${BASE_URL}${cleaned}`;
}

export function stripBasePath(pathname) {
  const baseNoTrail = BASE_URL === '/' ? '' : BASE_URL.replace(/\/$/, '');
  if (baseNoTrail && pathname.startsWith(baseNoTrail)) {
    const stripped = pathname.slice(baseNoTrail.length);
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return pathname || '/';
}

export function withBasePath(routePath) {
  const clean = routePath.startsWith('/') ? routePath.slice(1) : routePath;
  return `${BASE_URL}${clean}`;
}
