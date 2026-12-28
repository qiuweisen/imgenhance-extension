import { API_BASE_URL } from './config';
import { normalizeBlobForHandoff } from './image-fetcher';
import type { EnhanceMode } from './modes';
import { incrementSuccessCount } from './storage';
import { buildUtmParams, type UtmMedium } from './utm';

export interface HandoffResponse {
  handoffId: string;
  redirectUrl: string;
  expiresInSeconds: number;
}

export async function sendBlobToImgEnhance(options: {
  blob: Blob;
  sourceName: string;
  mode: EnhanceMode;
  medium: UtmMedium;
}): Promise<HandoffResponse> {
  const { blob, filename } = await normalizeBlobForHandoff(
    options.blob,
    options.sourceName
  );
  const utm = buildUtmParams(options.medium);

  const form = new FormData();
  form.append('file', blob, filename);
  form.append('mode', options.mode);
  form.append('source', utm.source);
  form.append('medium', utm.medium);
  form.append('campaign', utm.campaign);

  const response = await fetch(`${API_BASE_URL}/api/extension/handoff`, {
    method: 'POST',
    headers: {
      'X-ImgEnhance-Extension': '1',
    },
    body: form,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(
      body?.error || `Failed to send image to ImgEnhance (${response.status}).`
    );
  }

  const data = (await response.json()) as HandoffResponse;
  await browser.tabs.create({ url: data.redirectUrl });
  await incrementSuccessCount();
  return data;
}
