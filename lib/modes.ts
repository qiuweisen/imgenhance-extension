export type EnhanceMode =
  | 'auto'
  | 'upscale'
  | 'text'
  | 'restore'
  | 'remove-glare'
  | 'remove-shadow'
  | 'sharpen'
  | 'colorize';

export interface EnhanceModeOption {
  id: EnhanceMode;
  label: string;
  shortLabel: string;
  contextMenuTitle: string;
  inContextMenu: boolean;
}

export const ENHANCE_MODES: readonly EnhanceModeOption[] = [
  {
    id: 'auto',
    label: 'Auto Enhance (AI)',
    shortLabel: 'Auto',
    contextMenuTitle: 'Auto Enhance (AI)',
    inContextMenu: true,
  },
  {
    id: 'upscale',
    label: 'Upscale Image (2K / 4K)',
    shortLabel: 'Upscale 4K',
    contextMenuTitle: 'Upscale Image (2K / 4K)',
    inContextMenu: true,
  },
  {
    id: 'text',
    label: 'Sharpen Blurry Text',
    shortLabel: 'Sharpen Text',
    contextMenuTitle: 'Sharpen Blurry Text',
    inContextMenu: true,
  },
  {
    id: 'restore',
    label: 'Restore Old Photo',
    shortLabel: 'Restore Photo',
    contextMenuTitle: 'Restore Old Photo',
    inContextMenu: true,
  },
  {
    id: 'remove-glare',
    label: 'Remove Glare',
    shortLabel: 'Remove Glare',
    contextMenuTitle: 'Remove Glare',
    inContextMenu: true,
  },
  {
    id: 'remove-shadow',
    label: 'Remove Shadow',
    shortLabel: 'Remove Shadow',
    contextMenuTitle: 'Remove Shadow',
    inContextMenu: true,
  },
  {
    id: 'sharpen',
    label: 'Sharpen Image',
    shortLabel: 'Sharpen',
    contextMenuTitle: 'Sharpen Image',
    inContextMenu: false,
  },
  {
    id: 'colorize',
    label: 'Colorize Photo',
    shortLabel: 'Colorize',
    contextMenuTitle: 'Colorize Photo',
    inContextMenu: false,
  },
] as const;

export const CONTEXT_MENU_MODES = ENHANCE_MODES.filter((m) => m.inContextMenu);
