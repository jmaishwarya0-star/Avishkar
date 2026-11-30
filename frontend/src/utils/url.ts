/**
 * Sanitizes and normalizes the backend URL.
 * - Trims whitespace
 * - Strips trailing slashes
 * - Prepends http:// if protocol is missing
 * - Returns null/empty if invalid
 */
export function sanitizeBackendUrl(url: string): string {
  if (!url || typeof url !== 'string') return 'http://localhost:8000';
  let cleaned = url.trim();
  if (!cleaned) return 'http://localhost:8000';

  // Strip trailing slashes
  cleaned = cleaned.replace(/\/+$/, '');

  // Prepend http:// if neither http:// nor https:// is present
  if (!/^https?:\/\//i.test(cleaned)) {
    cleaned = `http://${cleaned}`;
  }

  return cleaned;
}

/**
 * Validates if a URL candidate looks reasonably complete before attempting network requests.
 */
export function isLikelyValidUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length < 4) return false;
  
  try {
    const candidate = sanitizeBackendUrl(trimmed);
    const parsed = new URL(candidate);
    return Boolean(parsed.hostname && parsed.hostname.length > 0);
  } catch {
    return false;
  }
}
