# ImgEnhance – AI Image Upscaler & Enhancer

[![License: MIT](https://img.shields.io/badge/License-MIT-4f7a5a.svg)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4f7a5a.svg)](wxt.config.ts)
[![Website](https://img.shields.io/badge/Website-imgenhance.com-4f7a5a.svg)](https://imgenhance.com/chrome-extension)

Official open-source browser extension for **[ImgEnhance](https://imgenhance.com)** — built with WXT, React 19, and Tailwind CSS v4 for **Chrome**, **Microsoft Edge**, and **Firefox**.

- **Install on Chrome**: [Chrome Web Store](https://chromewebstore.google.com/detail/imgenhance-%E2%80%93-ai-image-ups/flmeinacacbmlkmlbdfmfjlmfogjgdah)
- **Install on Firefox**: [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/imgenhance-ai-image-upscaler/)

Right-click any web image to upscale to 4K, sharpen blurry text, restore old photos, remove glare or shadows, or convert WebP images to PNG/JPG **100% locally in your browser**.

## Features

| Feature | Where it runs | Description |
| :--- | :--- | :--- |
| **Right-Click AI Enhancement** | Cloud ([imgenhance.com](https://imgenhance.com)) | Send any web image directly to [Auto Enhance](https://imgenhance.com/enhance), [Upscale 2K/4K](https://imgenhance.com/enhance/upscale), [Sharpen Blurry Text](https://imgenhance.com/tool/enhance-text-in-image), [Old Photo Restore](https://imgenhance.com/tool/old-photo-restore), [Remove Glare](https://imgenhance.com/tool/remove-glare), or [Remove Shadow](https://imgenhance.com/tool/remove-shadow). |
| **Side Panel Image Inspector** | 100% Local | Scan visible images on the active tab, inspect real pixel dimensions and formats (`WEBP` / `JPG` / `PNG`), and highlight `Low Res (< 800px)` images. |
| **Save WebP as PNG / JPG** | 100% Local | Convert and download any web image as PNG or JPG via `OffscreenCanvas`—free forever, zero uploads. |
| **Clipboard Screenshot Paste** | On demand | Drop an image or press `Ctrl/Cmd + V` in the side panel to enhance blurry screenshots immediately. |

## Privacy & Minimal Permissions

This extension is designed with strict least-privilege permissions—**no `<all_urls>` host access** and **no browsing history tracking**:

- `activeTab` & `scripting`: Accesses the active tab only when you explicitly click the extension icon or right-click an image.
- `contextMenus`: Adds the **ImgEnhance** right-click menu on images.
- `sidePanel` (Chrome/Edge) / `sidebar_action` (Firefox): Renders the image inspector side panel.
- `storage`: Stores local usage count and UI preferences on your device.
- `https://imgenhance.com/*`: Transfers only the single image you explicitly choose to enhance via a temporary expiring handoff channel (15-minute link TTL, automatic 24-hour cleanup).

Read our full [Privacy Policy](https://imgenhance.com/privacy).

## Development & Building

```bash
pnpm install

# Local development (pointing to local ImgEnhance dev server)
VITE_API_BASE_URL=http://localhost:3000 pnpm dev

# Type check & Biome lint
pnpm compile
pnpm check

# Production packages (.output/)
VITE_API_BASE_URL=https://imgenhance.com pnpm zip:chrome
VITE_API_BASE_URL=https://imgenhance.com pnpm zip:edge
VITE_API_BASE_URL=https://imgenhance.com pnpm zip:firefox
```

## Links

- Extension Landing Page: https://imgenhance.com/chrome-extension
- Online AI Image Enhancer: https://imgenhance.com
- Support: support@imgenhance.com
- License: [MIT](LICENSE)
