import { LOW_RES_THRESHOLD_PX, MIN_SCAN_DIMENSION_PX } from './config';

export interface ScannedImage {
  url: string;
  width: number;
  height: number;
  format: string;
  alt: string;
  isLowRes: boolean;
  isWebp: boolean;
}

export function isRestrictedTabUrl(url?: string): boolean {
  if (!url) return true;
  return (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('moz-extension://') ||
    url.startsWith('https://chromewebstore.google.com') ||
    url.startsWith('https://addons.mozilla.org')
  );
}

export async function scanTabImages(tabId: number): Promise<ScannedImage[]> {
  const results = await browser.scripting.executeScript({
    target: { tabId },
    args: [MIN_SCAN_DIMENSION_PX, LOW_RES_THRESHOLD_PX],
    func: (minDim: number, lowResThreshold: number) => {
      const seen = new Set<string>();
      const items: ScannedImage[] = [];

      const detectFormat = (src: string): string => {
        if (src.startsWith('data:image/')) {
          const match = /^data:image\/([a-zA-Z0-9+.-]+)/.exec(src);
          return (match?.[1] ?? 'IMG').toUpperCase().replace('JPEG', 'JPG');
        }
        const clean = src.split('?')[0]?.split('#')[0] ?? '';
        const ext = clean.split('.').pop()?.toLowerCase() ?? '';
        if (ext === 'jpeg' || ext === 'jpg') return 'JPG';
        if (ext === 'png') return 'PNG';
        if (ext === 'webp') return 'WEBP';
        if (ext === 'avif') return 'AVIF';
        if (ext === 'gif') return 'GIF';
        if (ext === 'svg') return 'SVG';
        return 'IMG';
      };

      for (const img of Array.from(document.querySelectorAll('img'))) {
        const src = img.currentSrc || img.src;
        if (!src || seen.has(src)) continue;
        if (src.startsWith('data:image/svg+xml')) continue;

        const width = img.naturalWidth || Math.round(img.width);
        const height = img.naturalHeight || Math.round(img.height);
        if (width < minDim || height < minDim) continue;

        const format = detectFormat(src);
        if (format === 'SVG') continue;

        seen.add(src);
        items.push({
          url: src,
          width,
          height,
          format,
          alt: (img.alt || '').trim().slice(0, 120),
          isLowRes: Math.max(width, height) < lowResThreshold,
          isWebp: format === 'WEBP',
        });
      }

      // Sort low-res images or largest visible photos nicely: low-res first, then by area desc
      items.sort((a, b) => b.width * b.height - a.width * a.height);
      return items.slice(0, 120);
    },
  });

  return (results[0]?.result as ScannedImage[] | undefined) ?? [];
}
