import { convertBlobLocally, deriveBaseFilename } from './local-converter';

const SUPPORTED_HANDOFF_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
}

async function fetchViaPageContext(
  tabId: number,
  imgUrl: string
): Promise<Blob | null> {
  try {
    const results = await browser.scripting.executeScript({
      target: { tabId },
      args: [imgUrl],
      func: async (url: string) => {
        const toBase64 = (buf: ArrayBuffer): string => {
          const bytes = new Uint8Array(buf);
          let binary = '';
          const chunk = 0x8000;
          for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
          }
          return btoa(binary);
        };

        try {
          const res = await fetch(url, { credentials: 'include' });
          if (res.ok) {
            const blob = await res.blob();
            if (blob.size > 0) {
              return {
                base64: toBase64(await blob.arrayBuffer()),
                type: blob.type || 'image/png',
              };
            }
          }
        } catch {
          // Fall through to canvas extraction of already-loaded <img>.
        }

        const imgs = Array.from(document.querySelectorAll('img'));
        const match = imgs.find(
          (el) => (el.currentSrc || el.src) === url && el.complete
        );
        if (match && match.naturalWidth > 0 && match.naturalHeight > 0) {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = match.naturalWidth;
            canvas.height = match.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(match, 0, 0);
              const dataUrl = canvas.toDataURL('image/png');
              const base64 = dataUrl.split(',')[1];
              if (base64) {
                return { base64, type: 'image/png' };
              }
            }
          } catch {
            // Tainted canvas; caller will try direct fetch fallback.
          }
        }

        return null;
      },
    });

    const payload = results[0]?.result as
      | { base64: string; type: string }
      | null
      | undefined;
    if (!payload?.base64) return null;
    return base64ToBlob(payload.base64, payload.type);
  } catch {
    return null;
  }
}

export async function fetchWebImageBlob(
  imgUrl: string,
  tabId?: number
): Promise<Blob> {
  if (imgUrl.startsWith('data:image/')) {
    const res = await fetch(imgUrl);
    return res.blob();
  }

  // Strategy 1: fetch inside the page context (inherits site cookies & Referer).
  if (typeof tabId === 'number') {
    const pageBlob = await fetchViaPageContext(tabId, imgUrl);
    if (pageBlob && pageBlob.size > 0) {
      return pageBlob;
    }
  }

  // Strategy 2: direct fetch fallback (CORS-enabled images).
  const res = await fetch(imgUrl);
  if (!res.ok) {
    throw new Error(
      'Unable to read this image directly due to site restrictions. Right-click "Copy Image" and paste it into the ImgEnhance side panel instead.'
    );
  }
  const blob = await res.blob();
  if (!blob.size) {
    throw new Error('Fetched image was empty.');
  }
  return blob;
}

/**
 * Ensure the blob is one of JPG/PNG/WebP accepted by /api/extension/handoff.
 * Formats like AVIF/BMP/GIF are cleanly rasterized to PNG locally first.
 */
export async function normalizeBlobForHandoff(
  blob: Blob,
  sourceName: string
): Promise<{ blob: Blob; filename: string }> {
  const baseName = deriveBaseFilename(sourceName);
  if (SUPPORTED_HANDOFF_TYPES.has(blob.type)) {
    const ext =
      blob.type === 'image/png'
        ? 'png'
        : blob.type === 'image/webp'
          ? 'webp'
          : 'jpg';
    return { blob, filename: `${baseName}.${ext}` };
  }

  const converted = await convertBlobLocally(blob, 'png', baseName);
  return { blob: converted.blob, filename: converted.filename };
}
