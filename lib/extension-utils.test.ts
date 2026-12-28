import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { deriveBaseFilename } from './local-converter.ts';
import { CONTEXT_MENU_MODES, ENHANCE_MODES } from './modes.ts';
import { isRestrictedTabUrl } from './page-scanner.ts';

describe('imgenhance-extension core utilities', () => {
  it('derives safe base filenames from URLs and query strings', () => {
    assert.equal(
      deriveBaseFilename('https://example.com/photos/my image 01.webp?w=800'),
      'my-image-01'
    );
    assert.equal(
      deriveBaseFilename('https://example.com/a/b/portrait.jpeg#hash'),
      'portrait'
    );
    assert.equal(deriveBaseFilename(''), 'imgenhance-image');
  });

  it('flags browser-internal and webstore URLs as restricted', () => {
    assert.equal(isRestrictedTabUrl('chrome://extensions'), true);
    assert.equal(isRestrictedTabUrl('edge://settings'), true);
    assert.equal(isRestrictedTabUrl('about:blank'), true);
    assert.equal(
      isRestrictedTabUrl('https://chromewebstore.google.com/detail/abc'),
      true
    );
    assert.equal(isRestrictedTabUrl('https://example.com/article'), false);
    assert.equal(isRestrictedTabUrl(undefined), true);
  });

  it('exposes the 6 context menu modes including blurry text sharpening', () => {
    assert.equal(ENHANCE_MODES.length, 8);
    assert.equal(CONTEXT_MENU_MODES.length, 6);
    assert.ok(CONTEXT_MENU_MODES.some((m) => m.id === 'text'));
    assert.ok(CONTEXT_MENU_MODES.some((m) => m.id === 'upscale'));
    assert.ok(CONTEXT_MENU_MODES.some((m) => m.id === 'restore'));
  });
});
