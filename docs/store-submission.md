# Store Submission Kit (Chrome Web Store / Edge Add-ons / Firefox AMO)

Copy-paste ready metadata and compliance answers for `ImgEnhance – AI Image Upscaler & Enhancer` v1.0.0.

## 1. Basic Listing Info

- **Name**: `ImgEnhance – AI Image Upscaler & Enhancer`
- **Summary / Short Description** (117 chars):
  `Right-click any web image to upscale to 4K, sharpen blurry text, restore photos, or save WebP as PNG/JPG locally.`
- **Category**: `Photos` (or `Productivity` / `Workflow & Planning`)
- **Language**: `English`
- **Homepage URL**: `https://imgenhance.com/chrome-extension`
- **Support URL**: `https://imgenhance.com/contact`
- **Support Email**: `support@imgenhance.com`
- **Privacy Policy URL**: `https://imgenhance.com/privacy`

## 2. Detailed Description

```text
ImgEnhance helps you fix blurry web images and convert WebP images to PNG or JPG in one click—without leaving your browser workflow.

KEY FEATURES
• Right-click any web image to enhance with AI:
  - Auto Enhance (AI)
  - Upscale Image (2K / 4K)
  - Sharpen Blurry Text (ideal for unreadable screenshots and documents)
  - Restore Old Photo
  - Remove Glare
  - Remove Shadow
• Side Panel Image Inspector:
  - Scan visible images on the current page to see true pixel dimensions and file formats (WEBP / JPG / PNG)
  - Filter Low Res (< 800px) or WebP images at a glance
  - Drag-and-drop or paste (Ctrl/Cmd + V) screenshots directly into the side panel
• 100% Local PNG & JPG Conversion (Free Forever):
  - Right-click any image → Save as PNG or Save as JPG
  - Runs completely inside your browser using OffscreenCanvas with zero server uploads

PRIVACY & MINIMAL PERMISSIONS
• No broad <all_urls> site access permission
• No browsing history tracking or data selling
• Local inspection and PNG/JPG conversion never leave your device
• Only the single image you explicitly choose to enhance is sent to imgenhance.com via a temporary expiring handoff link (15-minute expiry, automatic 24-hour cleanup)

Free guest trial available on imgenhance.com, plus free starter credits on sign-up.
```

## 3. Chrome Web Store Privacy & Permission Justifications

- **Single Purpose Description**:
  `Inspect web images in the side panel, convert/save them locally as PNG/JPG, and send selected images to ImgEnhance for AI upscaling and clarity enhancement.`

- **Permission Justifications**:
  - `activeTab`: Grants temporary access to the currently active tab only when the user clicks the extension icon or uses the context menu, so the extension can scan visible images or fetch the selected image without requesting broad `<all_urls>` access.
  - `scripting`: Injects an on-demand script into the active tab only after user interaction to list visible `<img>` dimensions, read the selected image bytes (bypassing hotlink restrictions), or trigger a local file download.
  - `contextMenus`: Adds the "ImgEnhance" submenu when right-clicking images on web pages.
  - `sidePanel`: Displays the ImgEnhance image inspector and quick upload/paste panel beside the active tab.
  - `storage`: Stores local user preferences (default format) and a local counter for the dismissible rating banner.
  - Host permission (`https://imgenhance.com/*`): Uploads only the user-selected image to `https://imgenhance.com/api/extension/handoff` when the user explicitly triggers an AI enhancement action.

- **Remote Code**: `No, I am not using remote code.`
- **Data Usage Disclosures**:
  - Check **Website content** (only if required for the user-selected image transferred on explicit click) OR note in privacy policy: only the single user-selected image is transferred on explicit user action.
  - Certify all 3 limited-use checkboxes (not selling data, not using outside single purpose, not using for creditworthiness/lending).

## 4. Firefox AMO Reviewer Build Notes (for `sources.zip`)

```text
Environment: Node.js 22+, pnpm 10+
Build commands:
  pnpm install --frozen-lockfile
  VITE_API_BASE_URL=https://imgenhance.com pnpm zip:firefox

Output bundle: .output/firefox-mv2/ (and .output/imgenhance-extension-1.0.0-firefox.zip)
```
