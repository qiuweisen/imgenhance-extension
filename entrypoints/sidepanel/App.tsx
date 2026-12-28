import {
  IconAlertCircle,
  IconExternalLink,
  IconPhoto,
  IconRefresh,
} from '@tabler/icons-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ImageCard } from '@/components/ImageCard';
import { LocalDropzone } from '@/components/LocalDropzone';
import { ReviewBanner } from '@/components/ReviewBanner';
import { API_BASE_URL } from '@/lib/config';
import { sendBlobToImgEnhance } from '@/lib/handoff';
import { fetchWebImageBlob } from '@/lib/image-fetcher';
import {
  convertBlobLocally,
  triggerLocalDownloadInDocument,
} from '@/lib/local-converter';
import type { EnhanceMode } from '@/lib/modes';
import {
  isRestrictedTabUrl,
  type ScannedImage,
  scanTabImages,
} from '@/lib/page-scanner';
import {
  dismissReviewBanner,
  type ExtensionStorageState,
  getStorageState,
  incrementSuccessCount,
  type LocalSaveFormat,
} from '@/lib/storage';

type FilterTab = 'all' | 'lowres' | 'webp';

export default function App() {
  const [images, setImages] = useState<ScannedImage[]>([]);
  const [activeTabId, setActiveTabId] = useState<number | undefined>();
  const [scanning, setScanning] = useState(true);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedMode, setSelectedMode] = useState<EnhanceMode>('auto');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [storageState, setStorageState] = useState<ExtensionStorageState>({
    successCount: 0,
    reviewDismissed: false,
    preferredFormat: 'png',
  });

  const refreshImages = useCallback(async () => {
    setScanning(true);
    setErrorMessage(null);
    try {
      const tabs = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const tab = tabs[0];
      setActiveTabId(tab?.id);

      if (!tab?.id || isRestrictedTabUrl(tab.url)) {
        setImages([]);
        setStatusMessage(
          'Open any webpage to inspect its images, or drop/paste an image above.'
        );
        return;
      }

      setStatusMessage(null);
      const found = await scanTabImages(tab.id);
      setImages(found);
    } catch {
      setImages([]);
      setStatusMessage(
        'Click the refresh button after navigating to a webpage, or paste an image above.'
      );
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    void refreshImages();
    void getStorageState().then(setStorageState);
  }, [refreshImages]);

  const counts = useMemo(
    () => ({
      all: images.length,
      lowres: images.filter((img) => img.isLowRes).length,
      webp: images.filter((img) => img.isWebp).length,
    }),
    [images]
  );

  const filteredImages = useMemo(() => {
    if (filter === 'lowres') return images.filter((img) => img.isLowRes);
    if (filter === 'webp') return images.filter((img) => img.isWebp);
    return images;
  }, [filter, images]);

  const handleSendLocalFile = async (file: File) => {
    setErrorMessage(null);
    try {
      await sendBlobToImgEnhance({
        blob: file,
        sourceName: file.name || 'pasted-image.png',
        mode: selectedMode,
        medium: 'local_drop',
      });
      setStorageState(await getStorageState());
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to send image.'
      );
    }
  };

  const handleEnhanceWebImage = async (
    image: ScannedImage,
    mode: EnhanceMode
  ) => {
    setErrorMessage(null);
    try {
      const blob = await fetchWebImageBlob(image.url, activeTabId);
      await sendBlobToImgEnhance({
        blob,
        sourceName: image.url,
        mode,
        medium: 'sidepanel',
      });
      setStorageState(await getStorageState());
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not read this image. Copy and paste it into the box above.'
      );
    }
  };

  const handleSaveLocal = async (
    image: ScannedImage,
    format: LocalSaveFormat
  ) => {
    setErrorMessage(null);
    try {
      const blob = await fetchWebImageBlob(image.url, activeTabId);
      const converted = await convertBlobLocally(blob, format, image.url);
      triggerLocalDownloadInDocument(converted.blob, converted.filename);
      setStorageState(await incrementSuccessCount());
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not convert this image locally.'
      );
    }
  };

  const showReviewBanner =
    storageState.successCount >= 3 && !storageState.reviewDismissed;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/95 px-3 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2">
          <img
            src="/icon/32.png"
            alt="ImgEnhance"
            className="size-6 rounded-md"
          />
          <span className="text-sm font-semibold tracking-tight">
            ImgEnhance
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void refreshImages()}
            disabled={scanning}
            title="Rescan active page images"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
          >
            <IconRefresh
              className={`size-3.5 ${scanning ? 'animate-spin' : ''}`}
            />
            Scan
          </button>
          <a
            href={API_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Open imgenhance.com"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <IconExternalLink className="size-3.5" />
          </a>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-3 p-3">
        <LocalDropzone
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          onSendFile={handleSendLocalFile}
        />

        {errorMessage && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
            <IconAlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <section className="flex flex-1 flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5 text-xs">
              {(
                [
                  ['all', `All (${counts.all})`],
                  ['lowres', `Low Res (${counts.lowres})`],
                  ['webp', `WebP (${counts.webp})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    filter === key
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {scanning ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-xs text-muted-foreground">
              <IconRefresh className="size-5 animate-spin text-primary" />
              Scanning images on this page...
            </div>
          ) : filteredImages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-10 px-4 text-center text-xs text-muted-foreground">
              <IconPhoto className="size-6 opacity-60" />
              <p>{statusMessage || 'No matching images found on this page.'}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredImages.map((image) => (
                <ImageCard
                  key={image.url}
                  image={image}
                  mode={selectedMode}
                  onEnhance={handleEnhanceWebImage}
                  onSaveLocal={handleSaveLocal}
                />
              ))}
            </div>
          )}
        </section>

        {showReviewBanner && (
          <ReviewBanner
            onDismiss={() => {
              void dismissReviewBanner().then(setStorageState);
            }}
          />
        )}
      </main>

      <footer className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">
        PNG/JPG conversion runs 100% locally. Cloud AI runs only when you click
        AI Enhance.
      </footer>
    </div>
  );
}
