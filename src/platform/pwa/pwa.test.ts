import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  AUTO_UPDATE_CHECK_MIN_INTERVAL_MS,
  detectAndroidDevice,
  detectEmbeddedContext,
  detectIOSDevice,
  detectStandaloneMode,
  dismissPWAOfflineReady,
  dismissPWAUpdateBanner,
  getPWAUpdateState,
  notifyPWANeedRefresh,
  notifyPWAOfflineReady,
  registerPWAUpdateHandlers,
  resetPWAUpdateStateForTests,
  resolveInstallActionMode,
  resolveInstallPlatform,
  shouldAutoCheckForUpdate,
  subscribePWAUpdateState,
  triggerPWAApplyUpdate,
  triggerPWACheckForUpdate,
  type PWAUpdateState,
} from './pwa_state';
import { getStaticCacheControl } from '../storage/http_cache_policy';

const ROOT = process.cwd();

test('PWA platform detection accurately identifies iOS (including iPadOS), Android, and Desktop clients', () => {
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 5),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 0),
    false
  );
  assert.equal(
    detectAndroidDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
    true
  );
  assert.equal(
    resolveInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X)', 5),
    'ios'
  );
  assert.equal(
    resolveInstallPlatform('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36', 5),
    'android'
  );
  assert.equal(
    resolveInstallPlatform('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36', 0),
    'desktop'
  );
});

test('PWA standalone detection & action mode resolution suppress UI when already installed', () => {
  const standaloneMatch = {
    matchMedia: (query: string) => ({ matches: query === '(display-mode: standalone)' }) as MediaQueryList,
    navigator: {} as Navigator,
  };
  const iosStandalone = {
    matchMedia: () => ({ matches: false }) as MediaQueryList,
    navigator: { standalone: true } as unknown as Navigator,
  };
  const browserTab = {
    matchMedia: () => ({ matches: false }) as MediaQueryList,
    navigator: {} as Navigator,
  };

  assert.equal(detectStandaloneMode(standaloneMatch), true);
  assert.equal(detectStandaloneMode(iosStandalone), true);
  assert.equal(detectStandaloneMode(browserTab), false);
  assert.equal(detectStandaloneMode(undefined), false);

  const sameRef = {} as Window;
  assert.equal(detectEmbeddedContext({ self: sameRef, top: sameRef }), false);
  assert.equal(detectEmbeddedContext({ self: sameRef, top: {} as Window }), true);

  assert.equal(
    resolveInstallActionMode({ isInstalled: true, hasDeferredPrompt: true, isIOS: false }),
    'installed'
  );
  assert.equal(
    resolveInstallActionMode({ isInstalled: false, hasDeferredPrompt: true, isIOS: false }),
    'native_prompt'
  );
  assert.equal(
    resolveInstallActionMode({ isInstalled: false, hasDeferredPrompt: false, isIOS: true }),
    'ios_guide'
  );
  assert.equal(
    resolveInstallActionMode({ isInstalled: false, hasDeferredPrompt: false, isIOS: false }),
    'manual_guide'
  );
});

test('PWA update notification store coordinates offline-ready, needRefresh, banner dismissal, and apply/check actions', async () => {
  resetPWAUpdateStateForTests();
  const observed: PWAUpdateState[] = [];
  const unsubscribe = subscribePWAUpdateState((state) => observed.push(state));

  // Initial clean state
  assert.deepEqual(getPWAUpdateState(), {
    needRefresh: false,
    bannerDismissed: false,
    offlineReady: false,
    checkingUpdate: false,
    updating: false,
    lastCheckedAt: null,
  });

  // Offline-ready notification and dismissal
  notifyPWAOfflineReady();
  assert.equal(getPWAUpdateState().offlineReady, true);
  dismissPWAOfflineReady();
  assert.equal(getPWAUpdateState().offlineReady, false);

  // Need refresh supersedes offline-ready and shows floating banner
  notifyPWAOfflineReady();
  notifyPWANeedRefresh();
  assert.equal(getPWAUpdateState().needRefresh, true);
  assert.equal(getPWAUpdateState().bannerDismissed, false);
  assert.equal(getPWAUpdateState().offlineReady, false);

  // Offline-ready is ignored once an update is pending
  notifyPWAOfflineReady();
  assert.equal(getPWAUpdateState().offlineReady, false);

  // Clicking "Later" hides only the floating banner while preserving needRefresh for the header CTA
  dismissPWAUpdateBanner();
  assert.equal(getPWAUpdateState().needRefresh, true);
  assert.equal(getPWAUpdateState().bannerDismissed, true);

  // A subsequent update check finding a waiting worker re-surfaces the update cleanly
  let checkCalls = 0;
  let applyCalls = 0;
  registerPWAUpdateHandlers({
    checkForUpdate: async () => {
      checkCalls += 1;
      return true;
    },
    applyUpdate: async () => {
      applyCalls += 1;
    },
  });

  const found = await triggerPWACheckForUpdate(1_700_000_000_000);
  assert.equal(found, true);
  assert.equal(checkCalls, 1);
  assert.equal(getPWAUpdateState().checkingUpdate, false);
  assert.equal(getPWAUpdateState().lastCheckedAt, 1_700_000_000_000);
  assert.equal(getPWAUpdateState().bannerDismissed, false);

  // Applying update invokes handler once and enters updating state
  await triggerPWAApplyUpdate();
  assert.equal(applyCalls, 1);
  assert.equal(getPWAUpdateState().updating, true);

  // Duplicate trigger while already updating is ignored
  await triggerPWAApplyUpdate();
  assert.equal(applyCalls, 1);

  // Auto-check throttle boundary
  assert.equal(shouldAutoCheckForUpdate(null, 1000), true);
  assert.equal(
    shouldAutoCheckForUpdate(1000, 1000 + AUTO_UPDATE_CHECK_MIN_INTERVAL_MS - 1),
    false
  );
  assert.equal(
    shouldAutoCheckForUpdate(1000, 1000 + AUTO_UPDATE_CHECK_MIN_INTERVAL_MS),
    true
  );

  // Failure during applyUpdate resets updating so user can retry
  resetPWAUpdateStateForTests();
  registerPWAUpdateHandlers({
    applyUpdate: async () => {
      throw new Error('SW activation interrupted');
    },
  });
  notifyPWANeedRefresh();
  await triggerPWAApplyUpdate();
  assert.equal(getPWAUpdateState().updating, false);

  unsubscribe();
  assert.ok(observed.length >= 6);
  resetPWAUpdateStateForTests();
});

test('PWA icons exist as valid PNGs with required 192x192, 512x512, and maskable 512x512 dimensions', () => {
  const expectedIcons: Array<{ file: string; width: number; height: number }> = [
    { file: 'public/pwa-192x192.png', width: 192, height: 192 },
    { file: 'public/pwa-512x512.png', width: 512, height: 512 },
    { file: 'public/pwa-maskable-512x512.png', width: 512, height: 512 },
    { file: 'public/apple-touch-icon.png', width: 180, height: 180 },
  ];

  for (const spec of expectedIcons) {
    const absPath = path.join(ROOT, spec.file);
    assert.equal(fs.existsSync(absPath), true, `Missing required PWA icon: ${spec.file}`);
    const buf = fs.readFileSync(absPath);
    assert.equal(buf.readUInt32BE(0), 0x89504e47, `${spec.file} must have a valid PNG signature`);
    assert.equal(buf.readUInt32BE(16), spec.width, `${spec.file} width mismatch`);
    assert.equal(buf.readUInt32BE(20), spec.height, `${spec.file} height mismatch`);
  }
});

test('PWA compliance guard: vite.config.ts, tsconfig.json, index.html, and cache policy meet installability & prompt-update standards', () => {
  const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const tsconfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'tsconfig.json'), 'utf8')) as {
    compilerOptions?: { types?: string[] };
  };

  // VitePWA configured with prompt update mode (no forced mid-session skipWaiting)
  assert.match(viteConfig, /VitePWA\(/);
  assert.match(viteConfig, /registerType:\s*['"]prompt['"]/);
  assert.doesNotMatch(viteConfig, /skipWaiting:\s*true/);
  assert.match(viteConfig, /id:\s*['"]\/['"]/);
  assert.match(viteConfig, /start_url:\s*['"]\/['"]/);
  assert.match(viteConfig, /scope:\s*['"]\/['"]/);
  assert.match(viteConfig, /display:\s*['"]standalone['"]/);
  const shortNameMatch = viteConfig.match(/short_name:\s*['"]([^'"]+)['"]/);
  assert.ok(shortNameMatch, 'Manifest must define short_name');
  assert.ok(
    shortNameMatch[1].length <= 12,
    `Manifest short_name "${shortNameMatch[1]}" exceeds 12 characters (${shortNameMatch[1].length})`
  );
  assert.match(viteConfig, /purpose:\s*['"]any['"]/);
  assert.match(viteConfig, /purpose:\s*['"]maskable['"]/);
  assert.doesNotMatch(viteConfig, /purpose:\s*['"]any maskable['"]/);
  assert.match(viteConfig, /devOptions:\s*\{[\s\S]*enabled:\s*true/);
  assert.equal(
    viteConfig.includes('fonts.googleapis.com'),
    false,
    'vite.config.ts must not cache or reference external Google Fonts'
  );
  // Cold offline boot requires precaching the core entry and vendor JS chunks
  for (const shellPattern of [
    'assets/index-*.js',
    'assets/rolldown-runtime-*.js',
    'assets/vendor-react-*.js',
    'assets/vendor-icons-*.js',
  ]) {
    assert.ok(
      viteConfig.includes(shellPattern),
      `vite.config.ts workbox.globPatterns must precache boot-shell chunk "${shellPattern}"`
    );
  }

  // TypeScript client types registered
  assert.ok(
    tsconfig.compilerOptions?.types?.includes('vite-plugin-pwa/client'),
    'tsconfig.json must include vite-plugin-pwa/client in compilerOptions.types'
  );

  // HTML mobile & iOS Safari tags present
  assert.match(html, /<meta\s+name="theme-color"\s+content="[^"]+"/);
  assert.match(html, /<meta\s+name="mobile-web-app-capable"\s+content="yes"/);
  assert.match(html, /<meta\s+name="apple-mobile-web-app-capable"\s+content="yes"/);
  assert.match(html, /<meta\s+name="apple-mobile-web-app-status-bar-style"\s+content="[^"]+"/);
  assert.match(html, /<meta\s+name="apple-mobile-web-app-title"\s+content="[^"]+"/);
  assert.match(html, /<link\s+rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/);

  // Service worker & manifest must always revalidate in HTTP cache policy
  assert.equal(getStaticCacheControl('/app/dist/sw.js'), 'public, max-age=0, must-revalidate');
  assert.equal(
    getStaticCacheControl('/app/dist/manifest.webmanifest'),
    'public, max-age=0, must-revalidate'
  );
});
