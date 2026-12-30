const env = (import.meta as { env?: Record<string, string | undefined> }).env;

export const API_BASE_URL = (
  env?.VITE_API_BASE_URL || 'https://imgenhance.com'
).replace(/\/$/, '');

export const EXTENSION_CAMPAIGN = 'v1';

export const LOW_RES_THRESHOLD_PX = 800;

export const MIN_SCAN_DIMENSION_PX = 64;

export function getStoreReviewUrl(): string {
  const target = env?.BROWSER;
  if (target === 'firefox') {
    return 'https://addons.mozilla.org/en-US/firefox/addon/imgenhance-ai-image-upscaler/reviews/';
  }
  if (target === 'edge') {
    return 'https://microsoftedge.microsoft.com/addons/';
  }
  return 'https://chromewebstore.google.com/detail/flmeinacacbmlkmlbdfmfjlmfogjgdah/reviews';
}
