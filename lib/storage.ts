export type LocalSaveFormat = 'png' | 'jpg';

export interface ExtensionStorageState {
  successCount: number;
  reviewDismissed: boolean;
  preferredFormat: LocalSaveFormat;
}

const STORAGE_KEY = 'imgenhance_state_v1';

const DEFAULT_STATE: ExtensionStorageState = {
  successCount: 0,
  reviewDismissed: false,
  preferredFormat: 'png',
};

export async function getStorageState(): Promise<ExtensionStorageState> {
  try {
    const result = await browser.storage.local.get(STORAGE_KEY);
    const saved = result[STORAGE_KEY] as
      | Partial<ExtensionStorageState>
      | undefined;
    return {
      ...DEFAULT_STATE,
      ...saved,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function incrementSuccessCount(): Promise<ExtensionStorageState> {
  const current = await getStorageState();
  const next: ExtensionStorageState = {
    ...current,
    successCount: current.successCount + 1,
  };
  await browser.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}

export async function dismissReviewBanner(): Promise<ExtensionStorageState> {
  const current = await getStorageState();
  const next: ExtensionStorageState = {
    ...current,
    reviewDismissed: true,
  };
  await browser.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}

export async function setPreferredFormat(
  preferredFormat: LocalSaveFormat
): Promise<ExtensionStorageState> {
  const current = await getStorageState();
  const next: ExtensionStorageState = {
    ...current,
    preferredFormat,
  };
  await browser.storage.local.set({ [STORAGE_KEY]: next });
  return next;
}
