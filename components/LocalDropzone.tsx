import {
  IconClipboard,
  IconLoader2,
  IconSparkles,
  IconUpload,
} from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { ENHANCE_MODES, type EnhanceMode } from '@/lib/modes';

interface LocalDropzoneProps {
  selectedMode: EnhanceMode;
  onSelectMode: (mode: EnhanceMode) => void;
  onSendFile: (file: File) => Promise<void>;
}

export function LocalDropzone({
  selectedMode,
  onSelectMode,
  onSendFile,
}: LocalDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file || busy) return;
    if (!file.type.startsWith('image/')) return;
    setBusy(true);
    try {
      await onSendFile(file);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void handleFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  return (
    <section className="rounded-xl border border-border bg-card p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <IconSparkles className="size-3.5 text-primary" />
          Quick AI Enhance
        </span>
        <select
          aria-label="Default AI enhancement mode"
          value={selectedMode}
          onChange={(e) => onSelectMode(e.target.value as EnhanceMode)}
          className="rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
        >
          {ENHANCE_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          void handleFile(file);
        }}
        className={`flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-3 py-3.5 text-center transition-colors ${
          dragging
            ? 'border-primary bg-primary/10'
            : 'border-border bg-muted/40 hover:border-primary/60 hover:bg-muted/70'
        }`}
      >
        {busy ? (
          <IconLoader2 className="size-4 animate-spin text-primary" />
        ) : (
          <IconUpload className="size-4 text-primary" />
        )}
        <span className="text-xs font-medium text-foreground">
          {busy
            ? 'Sending to ImgEnhance...'
            : 'Drop image, click to upload, or paste (Ctrl/Cmd+V)'}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <IconClipboard className="size-3" />
          Great for blurry screenshots &amp; small text
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          void handleFile(file);
          e.target.value = '';
        }}
      />
    </section>
  );
}
