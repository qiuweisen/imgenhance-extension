import { IconStar, IconX } from '@tabler/icons-react';
import { getStoreReviewUrl } from '@/lib/config';

interface ReviewBannerProps {
  onDismiss: () => void;
}

export function ReviewBanner({ onDismiss }: ReviewBannerProps) {
  return (
    <aside className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs">
      <div className="flex items-center gap-2">
        <IconStar className="size-4 shrink-0 text-primary" />
        <span className="text-foreground">
          Finding ImgEnhance helpful?{' '}
          <a
            href={getStoreReviewUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-2"
          >
            Leave a quick rating
          </a>
        </span>
      </div>
      <button
        type="button"
        aria-label="Dismiss rating prompt"
        onClick={onDismiss}
        className="rounded p-1 text-muted-foreground hover:bg-background/60 hover:text-foreground"
      >
        <IconX className="size-3.5" />
      </button>
    </aside>
  );
}
