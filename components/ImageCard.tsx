import { IconDownload, IconLoader2, IconSparkles } from '@tabler/icons-react';
import { useState } from 'react';
import type { EnhanceMode } from '@/lib/modes';
import type { ScannedImage } from '@/lib/page-scanner';
import type { LocalSaveFormat } from '@/lib/storage';

interface ImageCardProps {
  image: ScannedImage;
  mode: EnhanceMode;
  onEnhance: (image: ScannedImage, mode: EnhanceMode) => Promise<void>;
  onSaveLocal: (image: ScannedImage, format: LocalSaveFormat) => Promise<void>;
}

export function ImageCard({
  image,
  mode,
  onEnhance,
  onSaveLocal,
}: ImageCardProps) {
  const [busyAction, setBusyAction] = useState<
    'enhance' | 'png' | 'jpg' | null
  >(null);

  const run = async (
    action: 'enhance' | 'png' | 'jpg',
    fn: () => Promise<void>
  ) => {
    if (busyAction) return;
    setBusyAction(action);
    try {
      await fn();
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-sm">
      <div className="flex gap-2.5 p-2.5">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted">
          <img
            src={image.url}
            alt={image.alt || 'Web image'}
            loading="lazy"
            className="size-full object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-medium text-foreground">
              {image.width} × {image.height}
            </span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {image.format}
            </span>
            {image.isLowRes && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                Low Res
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void run('enhance', () => onEnhance(image, mode))}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {busyAction === 'enhance' ? (
                <IconLoader2 className="size-3.5 animate-spin" />
              ) : (
                <IconSparkles className="size-3.5" />
              )}
              AI Enhance
            </button>

            <button
              type="button"
              title="Save locally as PNG (no upload)"
              disabled={busyAction !== null}
              onClick={() => void run('png', () => onSaveLocal(image, 'png'))}
              className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
            >
              {busyAction === 'png' ? (
                <IconLoader2 className="size-3 animate-spin" />
              ) : (
                <IconDownload className="size-3" />
              )}
              PNG
            </button>

            <button
              type="button"
              title="Save locally as JPG (no upload)"
              disabled={busyAction !== null}
              onClick={() => void run('jpg', () => onSaveLocal(image, 'jpg'))}
              className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
            >
              {busyAction === 'jpg' ? (
                <IconLoader2 className="size-3 animate-spin" />
              ) : (
                <IconDownload className="size-3" />
              )}
              JPG
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
