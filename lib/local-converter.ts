import type { LocalSaveFormat } from './storage';

export interface ConvertedImageResult {
  blob: Blob;
  mimeType: 'image/png' | 'image/jpeg';
  filename: string;
}

export function deriveBaseFilename(urlOrName: string): string {
  try {
    const cleaned = urlOrName.split('?')[0]?.split('#')[0] ?? '';
    const segment = cleaned.split('/').pop() ?? '';
    const withoutExt = segment.replace(/\.[a-zA-Z0-9]{1,6}$/, '');
    const safe = withoutExt
      .replace(/[^\w.-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);
    return safe || 'imgenhance-image';
  } catch {
    return 'imgenhance-image';
  }
}

/**
 * Purely local image conversion using createImageBitmap + OffscreenCanvas.
 * Works in both MV3 Service Workers and Side Panel pages with zero uploads.
 */
export async function convertBlobLocally(
  inputBlob: Blob,
  format: LocalSaveFormat,
  baseFilename: string,
  jpgQuality = 0.92
): Promise<ConvertedImageResult> {
  const bitmap = await createImageBitmap(inputBlob);
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context.');
    }

    if (format === 'jpg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, bitmap.width, bitmap.height);
    }

    ctx.drawImage(bitmap, 0, 0);

    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const blob = await canvas.convertToBlob({
      type: mimeType,
      quality: format === 'jpg' ? jpgQuality : undefined,
    });

    const ext = format === 'jpg' ? 'jpg' : 'png';
    return {
      blob,
      mimeType,
      filename: `${deriveBaseFilename(baseFilename)}.${ext}`,
    };
  } finally {
    bitmap.close();
  }
}

/**
 * Trigger a browser download from a UI context (Side Panel).
 */
export function triggerLocalDownloadInDocument(
  blob: Blob,
  filename: string
): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
}

/**
 * Trigger a browser download from the background service worker without
 * needing the extra `downloads` permission by delegating to the active tab.
 */
export async function triggerLocalDownloadInTab(
  tabId: number,
  blob: Blob,
  filename: string
): Promise<void> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const base64 = btoa(binary);
  const mimeType = blob.type || 'image/png';

  await browser.scripting.executeScript({
    target: { tabId },
    args: [base64, mimeType, filename],
    func: (b64: string, mime: string, name: string) => {
      const raw = atob(b64);
      const arr = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) {
        arr[i] = raw.charCodeAt(i);
      }
      const fileBlob = new Blob([arr], { type: mime });
      const url = URL.createObjectURL(fileBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    },
  });
}
