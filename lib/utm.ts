import { EXTENSION_CAMPAIGN } from './config';

export type UtmSource = 'chrome_ext' | 'edge_ext' | 'firefox_ext';
export type UtmMedium = 'context_menu' | 'sidepanel' | 'local_drop' | 'install';

export function getUtmSource(): UtmSource {
  const target = import.meta.env.BROWSER;
  if (target === 'firefox') return 'firefox_ext';
  if (target === 'edge') return 'edge_ext';
  return 'chrome_ext';
}

export function buildUtmParams(medium: UtmMedium): {
  source: UtmSource;
  medium: UtmMedium;
  campaign: string;
} {
  return {
    source: getUtmSource(),
    medium,
    campaign: EXTENSION_CAMPAIGN,
  };
}
