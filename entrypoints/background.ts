import { API_BASE_URL, EXTENSION_CAMPAIGN } from '@/lib/config';
import { sendBlobToImgEnhance } from '@/lib/handoff';
import { fetchWebImageBlob } from '@/lib/image-fetcher';
import {
  convertBlobLocally,
  triggerLocalDownloadInTab,
} from '@/lib/local-converter';
import { CONTEXT_MENU_MODES, type EnhanceMode } from '@/lib/modes';
import { incrementSuccessCount } from '@/lib/storage';
import { getUtmSource } from '@/lib/utm';

const MENU_ROOT_ID = 'imgenhance-root';
const MENU_MODE_PREFIX = 'imgenhance-mode:';
const MENU_SEP_ID = 'imgenhance-sep-local';
const MENU_SAVE_PNG_ID = 'imgenhance-save-png';
const MENU_SAVE_JPG_ID = 'imgenhance-save-jpg';

function registerContextMenus() {
  browser.contextMenus.removeAll(() => {
    browser.contextMenus.create({
      id: MENU_ROOT_ID,
      title: 'ImgEnhance',
      contexts: ['image'],
    });

    for (const mode of CONTEXT_MENU_MODES) {
      browser.contextMenus.create({
        id: `${MENU_MODE_PREFIX}${mode.id}`,
        parentId: MENU_ROOT_ID,
        title: mode.contextMenuTitle,
        contexts: ['image'],
      });
    }

    browser.contextMenus.create({
      id: MENU_SEP_ID,
      parentId: MENU_ROOT_ID,
      type: 'separator',
      contexts: ['image'],
    });

    browser.contextMenus.create({
      id: MENU_SAVE_PNG_ID,
      parentId: MENU_ROOT_ID,
      title: 'Save as PNG (Local, Free)',
      contexts: ['image'],
    });

    browser.contextMenus.create({
      id: MENU_SAVE_JPG_ID,
      parentId: MENU_ROOT_ID,
      title: 'Save as JPG (Local, Free)',
      contexts: ['image'],
    });
  });
}

async function flashBadge(text: string, color: string) {
  try {
    await browser.action.setBadgeBackgroundColor({ color });
    await browser.action.setBadgeText({ text });
    setTimeout(() => {
      void browser.action.setBadgeText({ text: '' });
    }, 3000);
  } catch {
    // Ignore badge errors on unsupported browsers.
  }
}

export default defineBackground(() => {
  // Open Side Panel when clicking the toolbar icon on Chrome/Edge.
  const chromeGlobal = globalThis as unknown as {
    chrome?: {
      sidePanel?: {
        setPanelBehavior?: (opts: {
          openPanelOnActionClick: boolean;
        }) => Promise<void>;
      };
    };
  };
  chromeGlobal.chrome?.sidePanel
    ?.setPanelBehavior?.({ openPanelOnActionClick: true })
    .catch(() => {});

  // Set uninstall survey URL.
  const uninstallUrl = `${API_BASE_URL}/chrome-extension?uninstalled=1&utm_source=${getUtmSource()}`;
  browser.runtime.setUninstallURL(uninstallUrl).catch(() => {});

  browser.runtime.onInstalled.addListener((details) => {
    registerContextMenus();
    if (details.reason === 'install') {
      const welcomeUrl = `${API_BASE_URL}/chrome-extension?installed=1&utm_source=${getUtmSource()}&utm_medium=install&utm_campaign=${EXTENSION_CAMPAIGN}`;
      void browser.tabs.create({ url: welcomeUrl });
    }
  });

  browser.runtime.onStartup.addListener(() => {
    registerContextMenus();
  });

  browser.contextMenus.onClicked.addListener((info, tab) => {
    const srcUrl = info.srcUrl;
    if (!srcUrl) return;
    const menuId = String(info.menuItemId);

    if (menuId === MENU_SAVE_PNG_ID || menuId === MENU_SAVE_JPG_ID) {
      const format = menuId === MENU_SAVE_PNG_ID ? 'png' : 'jpg';
      void (async () => {
        try {
          const blob = await fetchWebImageBlob(srcUrl, tab?.id);
          const converted = await convertBlobLocally(blob, format, srcUrl);
          if (typeof tab?.id === 'number') {
            await triggerLocalDownloadInTab(
              tab.id,
              converted.blob,
              converted.filename
            );
            await incrementSuccessCount();
            await flashBadge('OK', '#4f7a5a');
          }
        } catch (err) {
          console.error('[ImgEnhance] Local save failed:', err);
          await flashBadge('!', '#dc2626');
        }
      })();
      return;
    }

    if (menuId.startsWith(MENU_MODE_PREFIX)) {
      const mode = menuId.slice(MENU_MODE_PREFIX.length) as EnhanceMode;
      void (async () => {
        try {
          await flashBadge('...', '#4f7a5a');
          const blob = await fetchWebImageBlob(srcUrl, tab?.id);
          await sendBlobToImgEnhance({
            blob,
            sourceName: srcUrl,
            mode,
            medium: 'context_menu',
          });
          await flashBadge('OK', '#4f7a5a');
        } catch (err) {
          console.error('[ImgEnhance] Handoff failed:', err);
          await flashBadge('!', '#dc2626');
        }
      })();
    }
  });
});
