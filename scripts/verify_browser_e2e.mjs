/**
 * Real Headless Chromium End-to-End & Security/Console Verification Script
 * via Chrome DevTools Protocol (CDP) using Node 22 native WebSocket + Chromium headless shell.
 *
 * Precondition: Server running on BASE_URL (default http://localhost:3000).
 * Run with: node scripts/verify_browser_e2e.mjs
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
const CHROME_BIN =
  process.env.CHROME_BIN ||
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

let passed = 0;
let failed = 0;

function assert(label, cond, detail = '') {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ E2E FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // keep polling until Chrome CDP port binds
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for CDP endpoint: ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.openPromise = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const cbs = this.listeners.get(msg.method) || [];
        for (const cb of cbs) cb(msg.params || {});
      }
    });
  }

  async connect() {
    await this.openPromise;
  }

  on(method, cb) {
    if (!this.listeners.has(method)) this.listeners.set(msgMethodNormalize(method), []);
    this.listeners.get(msgMethodNormalize(method)).push(cb);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout calling ${method}`));
        }
      }, 15000);
      this.pending.set(id, {
        resolve: (res) => {
          clearTimeout(timer);
          resolve(res);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalExpr(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        `Page eval exception: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ''}`
      );
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

function msgMethodNormalize(m) {
  return m;
}

async function waitForSelector(cdp, selector, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const found = await cdp.evalExpr(`Boolean(document.querySelector(${JSON.stringify(selector)}))`);
      if (found) return true;
    } catch {
      // Transient navigation/reload context reset; keep polling
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}

async function waitForText(cdp, text, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const found = await cdp.evalExpr(`Boolean(document.body && document.body.innerText.includes(${JSON.stringify(text)}))`);
      if (found) return true;
    } catch {
      // Transient navigation/reload context reset; keep polling
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}

async function main() {
  console.log('=== 1. Server Probes, Security Headers & Legacy Assignments Redirect Check ===');
  const healthRes = await fetch(`${BASE_URL}/healthz`);
  assert('GET /healthz returns 200', healthRes.status === 200);
  const healthJson = await healthRes.json();
  assert('GET /healthz ok:true', healthJson.ok === true);
  assert('X-Content-Type-Options: nosniff present', healthRes.headers.get('x-content-type-options') === 'nosniff');
  assert('X-Frame-Options omitted for iframe preview', !healthRes.headers.get('x-frame-options'));

  const readyRes = await fetch(`${BASE_URL}/readyz`);
  assert('GET /readyz returns 200', readyRes.status === 200);
  const readyJson = await readyRes.json();
  assert('GET /readyz reports 16 chapters', readyJson.ready === true && readyJson.chapters === 16);

  for (const page of ['index.html', 'calendar.html', 'checkpoints.html', 'exercises.html', 'finalexam.html']) {
    const r = await fetch(`${BASE_URL}/assignments/${page}`);
    const body = await r.text();
    assert(`/assignments/${page} returns 200 without missing Bootstrap refs`, r.status === 200 && !body.includes('../css/bootstrap'));
  }

  if (!fs.existsSync(CHROME_BIN)) {
    throw new Error(`Chromium binary not found at ${CHROME_BIN}`);
  }

  console.log('=== 2. Launching Headless Chromium via CDP ===');
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mecmovies-e2e-'));
  const cdpPort = 9220 + Math.floor(Math.random() * 400);
  const chromeProc = spawn(
    CHROME_BIN,
    [
      '--headless',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let cdp = null;
  const consoleErrors = [];
  const consoleWarnings = [];
  const runtimeExceptions = [];

  try {
    const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`, 15000);
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('No page target debugger URL found');
    }

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 820,
      deviceScaleFactor: 1,
      mobile: false,
    });

    cdp.on('Runtime.consoleAPICalled', (params) => {
      const args = (params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
      if (params.type === 'error') {
        consoleErrors.push(args);
      } else if (params.type === 'warning') {
        consoleWarnings.push(args);
      }
    });

    cdp.on('Runtime.exceptionThrown', (params) => {
      const desc = params.exceptionDetails?.exception?.description || params.exceptionDetails?.text || 'Unknown exception';
      runtimeExceptions.push(desc);
    });

    cdp.on('Log.entryAdded', (params) => {
      const entry = params.entry;
      if (!entry) return;
      if (entry.level === 'error' && !entry.text?.includes('WebSocket')) {
        consoleErrors.push(`${entry.source}: ${entry.text}`);
      }
    });

    console.log('=== 3. Navigating Home, Checking RTL/LTR, Fonts, Theme & Global Search ===');
    await cdp.send('Page.navigate', { url: BASE_URL });
    const homeReady =
      (await waitForText(cdp, 'دانشگاه جامع و تعاملی مهندسی عمران', 12000)) ||
      (await waitForText(cdp, 'Civil Engineering Digital University', 2000));
    assert('Home view renders Civil Engineering University heading', homeReady);

    const fontRtl = await cdp.evalExpr(`getComputedStyle(document.body).fontFamily`);
    assert('RTL mode loads Vazirmatn typography', typeof fontRtl === 'string' && fontRtl.includes('Vazirmatn'), fontRtl);

    const typeAudit = await cdp.evalExpr(`(() => {
      const probe = document.createElement('section');
      probe.hidden = true;
      probe.innerHTML = '<p class="text-xs" dir="rtl">درس</p><p dir="ltr">English</p>' +
        '<div class="uni-prose" dir="rtl">مسئله</div><button><p>منو</p></button><h2 dir="rtl">عنوان</h2><h3 dir="ltr">English</h3>';
      document.getElementById('main-content').appendChild(probe);
      try {
        const [fa, en, question, , title, englishTitle] = [...probe.children].map(el => getComputedStyle(el));
        const bodyAlign = matchMedia('(width >= 30rem)').matches ? 'justify' : 'start';
        return fa.textAlign === bodyAlign && fa.textAlignLast === 'start'
          && parseFloat(fa.fontSize) >= 17 && parseFloat(fa.lineHeight) >= 2 * parseFloat(fa.fontSize) - 0.1
          && fa.fontSize === question.fontSize && question.textAlign === bodyAlign
          && en.textAlign !== 'justify' && parseFloat(en.fontSize) >= 16
          && getComputedStyle(probe.querySelector('button p')).textAlign !== 'justify'
          && title.textAlign === 'start' && ['normal', '0px'].includes(title.wordSpacing) && title.letterSpacing === 'normal'
          && (!CSS.supports('text-wrap', 'balance') || title.textWrapStyle === 'balance')
          && englishTitle.textAlign !== 'justify'
          && parseFloat(title.fontSize) > parseFloat(fa.fontSize);
      } finally { probe.remove(); }
    })()`);
    assert('Reading size and justification are shared across lessons and questions, separate from controls', typeAudit);

    // Language switch EN -> FA -> BI
    await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'EN' && b.getClientRects().length)?.click()`);
    await new Promise((r) => setTimeout(r, 200));
    const dirEn = await cdp.evalExpr(`document.documentElement.dir`);
    const fontLtr = await cdp.evalExpr(`getComputedStyle(document.body).fontFamily`);
    assert('Switching to English sets dir="ltr"', dirEn === 'ltr');
    assert('LTR and RTL use the same local Vazirmatn family', fontLtr === fontRtl && fontLtr?.includes('Vazirmatn'), fontLtr);

    await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'فارسی')?.click()`);
    await new Promise((r) => setTimeout(r, 200));
    const dirFa = await cdp.evalExpr(`document.documentElement.dir`);
    assert('Switching to Persian sets dir="rtl"', dirFa === 'rtl');

    await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'دوزبانه')?.click()`);

    // Theme toggle Dark -> Light
    await cdp.evalExpr(`document.querySelector('header button[aria-label^="حالت شب"], header button[aria-label="Dark mode"]')?.click()`);
    await new Promise((r) => setTimeout(r, 150));
    const isDark = await cdp.evalExpr(`document.documentElement.classList.contains('dark')`);
    assert('Theme toggle enables dark mode class', isDark === true);
    await cdp.evalExpr(`document.querySelector('header button[aria-label="حالت روز"], header button[aria-label="Light mode"]')?.click()`);
    await new Promise((r) => setTimeout(r, 150));

    // Global Search modal -> Escape closes -> reopen -> open module -> shareable hash
    const openSearchScript = `Array.from(document.querySelectorAll('header button')).find(b => b.getAttribute('aria-label') === 'جستجو' || b.textContent.trim() === 'Search')?.click()`;
    await cdp.evalExpr(openSearchScript);
    const searchOpened = await waitForSelector(cdp, 'input[placeholder*="M1.1"], input[placeholder*="M6.5"]', 4000);
    assert('Global search modal opens from header search button', searchOpened);
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    let searchClosed = false;
    for (let t = 0; t < 20; t++) {
      await new Promise((r) => setTimeout(r, 100));
      const stillOpen = await cdp.evalExpr(`Boolean(document.querySelector('input[placeholder*="M1.1"], input[placeholder*="M6.5"]'))`);
      if (!stillOpen) {
        searchClosed = true;
        break;
      }
    }
    assert('Global search modal closes cleanly on Escape key', searchClosed);

    await cdp.evalExpr(openSearchScript);
    await waitForSelector(cdp, 'input[placeholder*="M1.1"], input[placeholder*="M6.5"]', 4000);
    await cdp.evalExpr(`(() => {
      const inp = document.querySelector('input[placeholder*="M1.1"], input[placeholder*="M6.5"]');
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(inp, 'M12.10');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`);
    const hitM1210 = await waitForText(cdp, 'M12.10', 4000);
    assert('Global search returns M12.10 result', hitM1210);
    const filterPoint = await cdp.evalExpr(`(() => {
      const field = document.querySelector('dialog[open] [role=combobox]');
      const filter = document.querySelector('dialog[open] [role=group] button');
      if (!field || !filter || document.activeElement !== field) return null;
      field.addEventListener('blur', () => { field.dataset.lostCaret = 'true'; }, { once: true });
      const {x, y, width, height} = filter.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    })()`);
    if (filterPoint) {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await cdp.send('Input.dispatchMouseEvent', { type, ...filterPoint, button: 'left', clickCount: 1 });
      }
    }
    assert('Search filters retain focus without a blur/refocus cycle', filterPoint && await cdp.evalExpr(
      `document.activeElement?.matches('dialog[open] [role=combobox]:not([data-lost-caret])')`
    ));
    await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('M12.10'))?.click()`);
    const inPlayer = await waitForText(cdp, 'M12.10', 8000);
    const hasPlayerNextBtn = await waitForText(cdp, 'ماژول بعدی', 4000) || (await waitForText(cdp, 'Next Module', 1000));
    const playerUrl = await cdp.evalExpr(`window.location.pathname + window.location.search`);
    assert('Opening module updates URL to shareable /player/... with Next Module footer', inPlayer && hasPlayerNextBtn && playerUrl.startsWith('/player/ch12/'));

    console.log('=== 3B. Testing Unified Faculty Curriculum, Sidebar & Lesson Prev/Next Progression ===');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#faculty/fac01?lesson=f1_vectors` });
    const lessonLoaded = await waitForText(cdp, 'درس بعدی', 8000);
    assert('Faculty 1 lesson renders sidebar & bottom Next Lesson progression button', lessonLoaded);
    await cdp.evalExpr(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('درس بعدی') || b.textContent.includes('Next Lesson'))?.click()`);
    await new Promise((r) => setTimeout(r, 350));
    const nextLessonUrl = await cdp.evalExpr(`window.location.pathname + window.location.search`);
    assert('Clicking Next Lesson advances seamlessly to the next curriculum lesson', nextLessonUrl.includes('lesson=') && !nextLessonUrl.includes('lesson=f1_vectors'), nextLessonUrl);

    console.log('=== 3C. Testing Faculty 3 (fac03) Stage 1 GeotechCoreHub Tabs, Quiz & Glossary ===');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#faculty/fac03` });
    const fac03Ready = await waitForText(cdp, 'هسته آموزشی دانشکده مکانیک خاک و مهندسی پی', 8000);
    assert('Faculty 3 renders Stage 1 GeotechCoreHub heading', fac03Ready);
    // Test readiness quiz check button
    await cdp.evalExpr(`Array.from(document.querySelectorAll('#fac03-core-hub button')).find(b => b.textContent.includes('بررسی پاسخ‌ها') || b.textContent.includes('Check Answers'))?.click()`);
    const quizScoreVisible = await waitForText(cdp, 'امتیاز:', 3000) || (await waitForText(cdp, 'Score:', 1000));
    assert('GeotechCoreHub readiness quiz displays score badge on check', quizScoreVisible);
    // Switch to 15-chapter roadmap tab and test Stage 2 filter
    await cdp.evalExpr(`Array.from(document.querySelectorAll('#fac03-core-hub button')).find(b => b.textContent.includes('نقشه راه ۱۵ فصل') || b.textContent.includes('15-Chapter'))?.click()`);
    const roadmap15Visible = await waitForText(cdp, 'GT-315', 3000);
    assert('GeotechCoreHub roadmap displays all 15 chapters up to GT-315', roadmap15Visible);
    await cdp.evalExpr(`Array.from(document.querySelectorAll('#fac03-core-hub button')).find(b => b.textContent.includes('ارتقایافته ۷بخشی') || b.textContent.includes('Upgraded 7-Block'))?.click()`);
    await new Promise((r) => setTimeout(r, 150));
    const stage2BadgeVisible = await waitForText(cdp, 'استاندارد کامل ۷بخشی', 3000) || (await waitForText(cdp, 'Full 7-Block', 1000));
    assert('GeotechCoreHub upgraded filter shows Stage 2 GT-301/GT-302 chapters', stage2BadgeVisible);
    // Switch to 36-term glossary tab
    await cdp.evalExpr(`Array.from(document.querySelectorAll('#fac03-core-hub button')).find(b => b.textContent.includes('واژه‌نامه پایه') || b.textContent.includes('Core Glossary'))?.click()`);
    const glossaryVisible = await waitForText(cdp, 'روانگرایی لرزه‌ای خاک', 3000);
    assert('GeotechCoreHub glossary displays bilingual terms', glossaryVisible);
    // Switch to verified library & rubric tab
    await cdp.evalExpr(`Array.from(document.querySelectorAll('#fac03-core-hub button')).find(b => b.textContent.includes('کتابخانه') || b.textContent.includes('Library'))?.click()`);
    const libraryVisible = await waitForText(cdp, '978-0357420478', 3000);
    assert('GeotechCoreHub verified library renders checked textbook ISBNs and Mabhath 7', libraryVisible);
    // Check zero katex-error elements inside fac03 hub
    const fac03KatexErrors = await cdp.evalExpr(`document.querySelectorAll('#fac03-core-hub .katex-error').length`);
    assert('GeotechCoreHub has zero KaTeX parse errors', fac03KatexErrors === 0, `katexErrors=${fac03KatexErrors}`);

    const auditFigures = () => cdp.evalExpr(`(async () => {
      // Lazy figures can be remounted as the route settles. Inspect the live image,
      // not a detached element from the first paint.
      const currentImages = () => Array.from(document.querySelectorAll('main img'));
      let imgs = currentImages();
      for (let i = 0; i < 50; i++) {
        const pending = imgs.find(img => !img.complete);
        if (imgs.length && !pending) break;
        pending?.scrollIntoView({block:'center', behavior:'instant'});
        await new Promise(resolve => setTimeout(resolve, 100));
        imgs = currentImages();
      }
      const loaded = imgs.filter(img => img.complete && img.naturalWidth > 0).length;
      const tables = document.querySelectorAll('main table').length;
      const katexErr = document.querySelectorAll('.katex-error').length;
      return { count: imgs.length, loaded, tables, katexErr };
    })()`);

    // Worked examples and references load on scroll. Check each while it is visible,
    // as content-visibility:auto can remove offscreen text from innerText.
    const visitLessonBlock = async (container, text, alternate = '') => {
      const selector = container + ' > [data-viewport-section]';
      if (!(await waitForSelector(cdp, selector))) return false;
      await cdp.evalExpr(`(async () => {
        for (const section of document.querySelectorAll(${JSON.stringify(selector)})) {
          section.scrollIntoView({block:'start', behavior:'instant'});
          for (let i = 0; i < 20 && section.dataset.viewportSection !== 'mounted'; i++) {
            await new Promise(resolve => setTimeout(resolve, 50));
          }
          const match = Array.from(section.querySelectorAll('h2, li, span, code')).find(
            el => el.textContent.includes(${JSON.stringify(text)}));
          if (match) {
            match.scrollIntoView({block:'center', behavior:'instant'});
            break;
          }
        }
      })()`);
      return await waitForText(cdp, text, 4000) || (alternate && await waitForText(cdp, alternate, 1000));
    };

    // Stages 2–12: Verify upgraded lessons GT-301..GT-315 render 7-block sections, bibliography, visual figures & zero KaTeX errors
    for (const [lid, code, isbnCheck] of [
      ['f3_phase', 'GT-301', '978-0357420478'],
      ['f3_classification', 'GT-302', '978-0132368681'],
      ['f3_compaction', 'GT-303', '978-0130317216'],
      ['f3_permeability', 'GT-304', '978-1138070066'],
      ['f3_effective_stress', 'GT-305', '978-0471086581'],
      ['f3_consolidation', 'GT-306', '978-0357420478'],
      ['f3_shear_strength', 'GT-307', '978-0357420478'],
      ['f3_site_investigation', 'GT-308', '978-0132368681'],
      ['f3_lateral_pressure', 'GT-309', '978-0071188449'],
      ['f3_excavation', 'GT-310', 'FHWA-NHI-16-072'],
      ['f3_bearing', 'GT-311', '978-0357420478'],
      ['f3_deep_fdn', 'GT-312', 'FHWA-NHI-16-072'],
      ['f3_slope_stability', 'GT-313', '978-0357420478'],
      ['f3_seismic_liquefaction', 'GT-314', '978-0133749434'],
      ['f3_software_capstone', 'GT-315', '978-0071188449'],
    ]) {
      await cdp.send('Page.navigate', { url: `${BASE_URL}/#faculty/fac03?lesson=${lid}` });
      const lessonTextOk = await waitForText(cdp, code, 8000);
      const examplesOk = await visitLessonBlock('div:has(> #lesson-example)', 'مثال‌های حل‌شده سه‌سطحی', '3-Level Solved Examples');
      const bibOk = await visitLessonBlock('#lesson-review', isbnCheck);
      const imgAudit = await auditFigures();
      assert(
        `Upgraded ${code} renders 7-block academic sections, visual figures, bibliography & zero KaTeX errors`,
        lessonTextOk && examplesOk && bibOk && imgAudit.katexErr === 0 && imgAudit.count >= 1 && imgAudit.loaded === imgAudit.count,
        `lesson=${lessonTextOk}, examples=${examplesOk}, bibliography=${bibOk}, katexErr=${imgAudit.katexErr}, imgs=${imgAudit?.loaded}/${imgAudit?.count}`
      );
    }

    console.log('=== 3D. Testing Strength of Materials (ch01..ch16 + intro) Visual Photos, Diagrams & Tables ===');
    for (const chId of ['ch01', 'ch03', 'ch06', 'ch08', 'ch12', 'ch14', 'ch16']) {
      await cdp.send('Page.navigate', { url: `${BASE_URL}/#${chId}` });
      await waitForSelector(cdp, '[data-ce-tab="guide"]');
      await cdp.evalExpr(`document.querySelector('[data-ce-tab="guide"]').click()`);
      await waitForSelector(cdp, 'main img[src*="/images/mechanics/"]');
      const guideReady = await waitForText(cdp, 'تصویر آزمایشگاه و نمودار مفهومی', 8000) || (await waitForText(cdp, 'Lab photo and concept diagram', 1000));
      const visualAudit = await auditFigures();
      assert(
        `Mechanics ${chId} renders visual lab photo, SVG diagram, reference table & zero KaTeX errors`,
        guideReady && visualAudit.count >= 1 && visualAudit.loaded === visualAudit.count && visualAudit.tables >= 1 && visualAudit.katexErr === 0,
        `imgs=${visualAudit?.loaded}/${visualAudit?.count}, tables=${visualAudit?.tables}, katexErr=${visualAudit?.katexErr}`
      );
    }

    console.log('=== 4. Testing Shareable Player Deep Link Reload & History Back/Forward ===');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#ch01` });
    const onCh01 = await waitForText(cdp, 'M1.1', 8000);
    const ch01Debug = onCh01
      ? ''
      : await cdp.evalExpr(`JSON.stringify({ hash: location.hash, main: (document.querySelector('main')?.innerText || '').slice(0, 260) })`);
    assert('Navigating to #ch01 opens Chapter 1', onCh01, ch01Debug);

    await cdp.send('Page.navigate', { url: `${BASE_URL}/#player/ch01/m01_01_s000.html?idx=0` });
    const deepPlayerLoaded = await waitForText(cdp, 'M1.1', 8000);
    await cdp.send('Page.reload', { ignoreCache: false });
    await new Promise((r) => setTimeout(r, 300));
    const afterReloadLoaded = await waitForText(cdp, 'M1.1', 12000);
    const reloadedUrl = await cdp.evalExpr(`window.location.pathname + window.location.search`);
    const reloadDiag =
      deepPlayerLoaded && afterReloadLoaded && reloadedUrl.includes('m01_01_s000.html')
        ? ''
        : await cdp.evalExpr(`JSON.stringify({ ready: document.readyState, path: location.pathname, search: location.search, hash: location.hash, body: (document.body?.innerText || '').slice(0, 180) })`);
    assert(
      'Shareable player deep link survives full browser reload with canonical clean URL',
      deepPlayerLoaded && afterReloadLoaded && reloadedUrl.includes('m01_01_s000.html'),
      `deep=${deepPlayerLoaded}, after=${afterReloadLoaded}, ${reloadDiag}`
    );

    await cdp.evalExpr(`window.history.back()`);
    await new Promise((r) => setTimeout(r, 500));
    const backPath = await cdp.evalExpr(`window.location.pathname`);
    assert('Browser Back navigates cleanly away from player', backPath === '/ch01', backPath);

    console.log('=== 5. Testing Corrupt localStorage Recovery ===');
    await cdp.evalExpr(`(() => {
      localStorage.setItem('mecmovies_completed_v1', '{corrupt_json');
      localStorage.setItem('mecmovies_saved_v1', '12345');
      localStorage.setItem('mecmovies_lang_mode_v1', 'invalid_mode');
      localStorage.setItem('mecmovies_exam_history_v1', '{bad');
    })()`);
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#saved` });
    await waitForText(cdp, 'JSON', 8000);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.send('Page.reload', { ignoreCache: true });
    await new Promise((r) => setTimeout(r, 300));
    const savedRecovered = await waitForText(cdp, 'JSON', 12000);
    const savedDebug = savedRecovered
      ? ''
      : await cdp.evalExpr(`JSON.stringify({ hash: location.hash, readyState: document.readyState, text: (document.body?.innerText || '').slice(0, 160) })`);
    assert('App recovers gracefully from corrupt localStorage JSON & shows Export/Import JSON', savedRecovered, savedDebug);

    console.log('=== 6. Testing Calculators Invalid Input Handling & Frame2D Phase-Next Controls ===');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#calculators` });
    const calcLoaded = await waitForText(cdp, 'تحلیل آموزشی', 10000);
    assert('Calculators suite renders educational disclaimer badge', calcLoaded);

    // Test clearing input triggers explicit validation error instead of NaN leak or silent 0
    await cdp.evalExpr(`(() => {
      const inp = document.querySelector('main input[type="number"]');
      if (!inp) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(inp, '');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await new Promise((r) => setTimeout(r, 300));
    const nanLeakMatch = await cdp.evalExpr(`(document.body?.innerText || '').match(/.{0,25}\\bNaN\\b.{0,25}/)?.[0] || ''`);
    assert('Cleared numeric input produces zero NaN leaks in DOM', nanLeakMatch === '', nanLeakMatch);

    // Use the calculator picker even when the sidebar is collapsed.
    await cdp.evalExpr(`(() => {
      const picker = document.querySelector('main select:has(option[value="frame_2d"])');
      if (!picker) return;
      picker.value = 'frame_2d';
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    const frameLoaded = await waitForSelector(cdp, '[data-frame-canvas] > svg');
    assert('2D Frame Analyzer loads cleanly', frameLoaded);
    const frameClick = async (selector) => {
      if (!(await waitForSelector(cdp, selector, 2500))) return false;
      return cdp.evalExpr(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el?.getClientRects().length || el.disabled) return false;
        el.click();
        return true;
      })()`);
    };
    await frameClick('.frame-status');
    await frameClick('.frame-inspector > button.frame-action');
    assert('Frame2D results accept a first-order reference', await waitForSelector(cdp, '.frame-comparison'));
    const hasUnsafeOkOver = await cdp.evalExpr(`(() => {
      const cells = Array.from(document.querySelectorAll('table td, svg text')).map(el => el.textContent.trim());
      return cells.some(t => t === 'OK' || t === 'OVER');
    })()`);
    assert('2D Frame Analyzer has zero misleading "OK" / "OVER" compliance badges', hasUnsafeOkOver === false);

    // Compare the second-order solution to the pinned model through the actual workspace panels.
    await frameClick('.frame-nav button:first-child');
    await frameClick('[data-frame-workspace][data-page="design"] .frame-display button');
    const pDeltaClicked = await frameClick('.frame-layers [role="group"] button:last-child');
    await frameClick('.frame-status');
    await frameClick('.frame-checks summary');
    const pDeltaShown = await cdp.evalExpr(`document.querySelector('.frame-checks[open]')?.innerText || ''`);
    assert('Frame2D P-Δ result shows convergence and moment residual',
      pDeltaClicked && /P-Δ.*(همگرا شد|converged in)/.test(pDeltaShown) && pDeltaShown.includes('ΣMz'));
    const compared = await cdp.evalExpr(`document.querySelectorAll('.frame-comparison tbody tr').length`);
    assert('Frame2D compares all four peaks across analysis modes', compared === 4);
    await frameClick('.frame-nav button:nth-child(4)');
    await waitForSelector(cdp, '.frame-files');
    const hasReportBtn = await cdp.evalExpr(`Array.from(document.querySelectorAll('.frame-files button')).some(
      b => b.getClientRects().length && !b.disabled && /گزارش|Report/.test(b.textContent))`);
    assert('Frame2D Calc Report export button is rendered and accessible', hasReportBtn);

    // Verify all visible header/nav buttons have accessible name (text, aria-label, or title)
    const unlabeledHeaderBtns = await cdp.evalExpr(`(() => {
      const btns = Array.from(document.querySelectorAll('header button')).filter(b => b.offsetParent !== null);
      return btns.filter(b => !(b.textContent?.trim() || b.getAttribute('aria-label') || b.getAttribute('title'))).length;
    })()`);
    assert('All visible header buttons expose an accessible name/label', unlabeledHeaderBtns === 0, `unlabeled=${unlabeledHeaderBtns}`);

    console.log('=== 7. Testing 3D Animations Studio & Multi-Viewport Zero Horizontal Overflow ===');
    await cdp.send('Page.navigate', { url: `${BASE_URL}/#animations` });
    const animLoaded = await waitForSelector(cdp, '#studio-panel-fem .fem-time input', 25000);
    assert('3D Animations Studio renders cleanly', animLoaded);
    assert('Production CSS is active without a CSP-blocked inline handler', await cdp.evalExpr(`(() => {
      const css = document.getElementById('app-main-css');
      return !css || (css.rel === 'stylesheet' && !!css.sheet && !css.hasAttribute('onload'));
    })()`));
    for (const scene of ['tension_comp', 'cantilever', 'cross_section', 'material_lab', 'load_path']) {
      const selector = '[data-experiment="' + scene + '"]';
      const found = await waitForSelector(cdp, selector, 10000);
      if (found) {
        await cdp.evalExpr(`document.querySelector('${selector}').click()`);
        await waitForSelector(cdp, selector + '[aria-pressed=true]');
        await cdp.evalExpr(`(() => {
          const rng = document.querySelector('.fem-time input');
          const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          set.call(rng, '0.78');
          rng.dispatchEvent(new Event('input', { bubbles: true }));
        })()`);
      }
      const ready = found && await waitForSelector(cdp, '.fem-time input[aria-valuetext="78%"]');
      const valid = ready && await cdp.evalExpr(`(() => {
        const panel = document.querySelector('.fem-mount');
        return !!panel.querySelector('canvas, svg') && panel.clientWidth > 0 &&
          document.querySelectorAll('.fem-readings b').length === 2 &&
          !/NaN|Infinity/.test(document.querySelector('.fem-readings').innerText);
      })()`);
      assert('Studio scrub, stage and readouts for ' + scene, valid);
    }

    await cdp.evalExpr(`document.querySelector('#studio-tab-workshops').click()`);
    const listed = await waitForSelector(cdp, '[data-workshop="dynamics"]');
    assert('Workshop gallery lists the seven labs without running a hidden 3D scene', listed && await cdp.evalExpr(`
      !document.querySelector('.studio-page canvas') &&
      ['asphalt','plant','road','soil','mechanics','stability','dynamics'].every(id =>
        document.querySelector('[data-workshop="' + id + '"][aria-haspopup="dialog"] img'))`));
    for (const [lab, selector] of [
      ['plant', 'select option[value="dryer"]'],
      ['road', '[data-testid="road-machine"] option[value="paver"]'],
      ['soil', '[data-testid="bench-oedometer"]'],
      ['asphalt', '[data-testid="bench-marshall"]'],
      ['mechanics', '.workshop-room select option[value="truss"]'],
      ['stability', '.workshop-room select option[value="ltb"]'],
      ['dynamics', '.workshop-room select option[value="f7_ch08"]'],
    ]) {
      await cdp.evalExpr(`document.querySelector('[data-workshop="${lab}"]').click()`);
      assert('Studio opens ' + lab, await waitForSelector(cdp, 'dialog[open] ' + selector, 15000));
      await cdp.evalExpr('history.back()');
      assert('Back closes ' + lab + ' and preserves the studio tab', await waitForSelector(cdp,
        'body:not(:has(dialog[open])) #studio-tab-workshops[aria-selected="true"]'));
    }
    await cdp.evalExpr(`document.querySelector('#studio-tab-fem').click()`);
    assert('FEM can reopen after workshops', await waitForSelector(cdp, '.fem-time input'));

    // Multi-viewport responsive horizontal overflow audit across 360..1280px
    const viewports = [
      { width: 360, height: 780, dpr: 2, mobile: true },
      { width: 390, height: 844, dpr: 2, mobile: true },
      { width: 768, height: 1024, dpr: 1, mobile: false },
      { width: 1024, height: 768, dpr: 1, mobile: false },
      { width: 1280, height: 820, dpr: 1, mobile: false },
    ];
    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.dpr,
        mobile: vp.mobile,
      });
      await cdp.send('Page.navigate', { url: `${BASE_URL}/#home` });
      const homeOk = await waitForSelector(cdp, 'main h1', 8000);
      await new Promise((r) => setTimeout(r, 150));
      const homeOverflow = await cdp.evalExpr(`document.documentElement.scrollWidth - window.innerWidth`);
      assert(`Home ${vp.width}x${vp.height} zero horizontal overflow`, homeOk && homeOverflow <= 1, `overflow=${homeOverflow}px`);

      await cdp.send('Page.navigate', { url: `${BASE_URL}/#calculators` });
      const calcOk = await waitForSelector(cdp, 'main .lab-workspace', 8000);
      await new Promise((r) => setTimeout(r, 150));
      const calcOverflow = await cdp.evalExpr(`document.documentElement.scrollWidth - window.innerWidth`);
      assert(`Calculators ${vp.width}x${vp.height} zero horizontal overflow`, calcOk && calcOverflow <= 1, `overflow=${calcOverflow}px`);
    }

    // A native Back should reopen the same filtered course list, not a new search session.
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/faculty/fac14` });
    // A home-card aspect ratio once clipped everything below the illustration on mobile.
    const hasStudyAction = await waitForSelector(cdp, '.faculty-intro .fac-entry-start', 12000);
    const entranceFits = hasStudyAction && await cdp.evalExpr(`(() => {
      const cover = document.querySelector('.fac-entry-cover').getBoundingClientRect();
      const start = document.querySelector('.fac-entry-start').getBoundingClientRect();
      const title = document.querySelector('.fac-entry-copy h1').getBoundingClientRect();
      return title.height > 0 && title.top >= cover.top && title.bottom <= start.top
        && start.height >= 44 && start.bottom <= cover.bottom
        && start.left >= 0 && start.right <= innerWidth;
    })()`);
    assert('Mobile faculty cover displays the title and complete lesson action', entranceFits);
    const podcastReady = await waitForSelector(cdp, '.podcast-body .podcast-more', 10000);
    const compactPodcast = podcastReady && await cdp.evalExpr(`(() => {
      const body = document.querySelector('.podcast-body');
      const controls = body.querySelectorAll('.podcast-play, .podcast-skip, .podcast-speed, .podcast-more, [data-audio-download]');
      const rect = body.getBoundingClientRect();
      return controls.length === 6 && [...controls].every(button => {
        const box = button.getBoundingClientRect();
        return box.width >= 44 && box.height >= 44 && box.left >= rect.left && box.right <= rect.right;
      }) && !body.querySelector('.podcast-sound').getClientRects().length;
    })()`);
    assert('Mobile faculty podcast keeps six primary actions visible and folds volume controls', compactPodcast);
    const syllabusSearch = '#faculty-syllabus-section input[type=search]';
    const listReady = await waitForSelector(cdp, syllabusSearch, 12000);
    if (listReady) {
      await cdp.evalExpr(`(() => {
        const field = document.querySelector('${syllabusSearch}');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, 'نیوتن');
        field.dispatchEvent(new Event('input', { bubbles: true }));
      })()`);
      await cdp.evalExpr(`Array.from(document.querySelectorAll('#faculty-syllabus-section button'))
        .find(b => b.getClientRects().length && /نیوتن|Newton/i.test(b.textContent))?.click()`);
    }
    const lessonReady = listReady && await waitForSelector(cdp, '.lesson-prose', 12000);
    if (lessonReady) await cdp.evalExpr('history.back()');
    const listRestored = lessonReady && await waitForSelector(cdp, syllabusSearch);
    assert('Back restores the faculty filter without opening the keyboard', listRestored && await cdp.evalExpr(
      `document.querySelector('${syllabusSearch}').value === 'نیوتن' && !document.activeElement.matches('input')`
    ));

    // The long modulus unit used to squeeze the Persian name to one letter per line.
    console.log('=== 7B. Formula Explorer on narrow phones ===');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 320, height: 568, deviceScaleFactor: 2, mobile: true,
    });
    await cdp.send('Page.navigate', { url: `${BASE_URL}/ch03` });
    await waitForSelector(cdp, '[data-ce-tab="formulas"]');
    await cdp.evalExpr(`document.querySelector('[data-ce-tab="formulas"]').click()`);
    const moduli = '.ce-equations [data-ifi-tex*="G"][data-ifi-tex*="E"]';
    const found = await waitForSelector(cdp, moduli);
    assert('Mechanics chapter 3 shear modulus equation renders', found);
    if (found) {
      await cdp.evalExpr(`document.querySelector('${moduli}').click()`);
      const ready = await waitForSelector(cdp, '.ifi-modal[open] #ifi-tab-all');
      assert('Tapping the equation opens the formula sheet', ready);
      if (ready) {
        for (const tab of ['all', 'dimensions']) {
          await cdp.evalExpr(`document.querySelector('#ifi-tab-${tab}').click()`);
          await waitForSelector(cdp, `#ifi-panel[aria-labelledby="ifi-tab-${tab}"] .ifi-quantity`);
          const fits = await cdp.evalExpr(`(() => {
            const panel = document.querySelector('#ifi-panel');
            const row = [...panel.querySelectorAll('.ifi-quantity')].find(
              el => el.querySelector('.ifi-glyph')?.textContent.trim() === 'E'
            );
            if (!row || panel.scrollWidth > panel.clientWidth + 1) return false;
            const title = row.querySelector('.ifi-quantity-heading').getBoundingClientRect();
            const unit = row.querySelector('.ifi-unit-summary')?.getBoundingClientRect();
            if (!unit) return false;
            const description = row.querySelector('.ifi-quantity-description');
            return unit.top >= title.bottom &&
              ('${tab}' !== 'all' || description?.clientWidth >= panel.clientWidth * 0.9);
          })()`);
          assert(`Formula ${tab} keeps units separate from the symbol name at 320px`, fits);
        }
      }
    }

    console.log('=== 7C. Mobile engineering experiments ===');
    await cdp.send('Page.navigate', { url: BASE_URL });
    await waitForSelector(cdp, '#start-here .campus-start-heading button');
    await cdp.evalExpr(`document.querySelector('#start-here .campus-start-heading button')?.click()`);
    const loaded = await waitForSelector(cdp, '#live-observatory .bench-diagram');
    assert('Home loads the interactive frame on demand', loaded);
    if (loaded) {
      const fits = await cdp.evalExpr(`(() => {
        const tabs = document.querySelector('.bench-tabs');
        return tabs.children.length === 6 && tabs.scrollWidth <= tabs.clientWidth + 1 &&
          [...tabs.children].every(b => b.clientHeight >= 44 && b.scrollWidth <= b.clientWidth + 1);
      })()`);
      assert('All six experiments fit at 320px with touch targets', fits);
      await cdp.evalExpr(`document.querySelector('.bench-focus').click()`);
      const focused = await waitForSelector(cdp, '.bench-dialog[open] [data-experiment=soil]');
      assert('Focused mobile bench opens above site navigation', focused);
      if (focused) {
        await cdp.evalExpr(`document.querySelector('[data-experiment=soil]').click()`);
        await waitForSelector(cdp, '.bench-visual[data-model=soil]');
        await cdp.evalExpr(`document.querySelector('.bench-compare').click()`);
        await waitForSelector(cdp, '.bench-reference');
        await cdp.evalExpr(`(() => {
          const field = document.getElementById('bench-value-0');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, '۴');
          field.dispatchEvent(new Event('input', { bubbles: true }));
        })()`);
        const changed = await waitForText(cdp, '112.38', 3000);
        const delta = await cdp.evalExpr(`document.querySelector('.bench-delta')?.textContent`);
        assert('Persian input updates effective stress and the pinned difference', changed && delta?.includes('+15.62'), delta);
        await cdp.evalExpr(`document.querySelector('.bench-focus').click()`);
        const kept = await waitForSelector(cdp, '#live-observatory > .bench .bench-reference');
        assert('Leaving fullscreen keeps the soil comparison', kept);
      }
    }

    console.log('=== 7D. Mobile learning journey ===');
    await cdp.evalExpr("document.querySelector('.campus-journey')?.click()");
    const todayReady = await waitForSelector(cdp, '[data-testid=journey-today]');
    assert('Home opens today on a narrow phone', todayReady);
    if (todayReady) {
      assert('Five destinations fit without horizontal overflow', await cdp.evalExpr(
        "document.querySelectorAll('.jy-dock button').length === 5 && document.documentElement.scrollWidth <= innerWidth + 1"
      ));
      const journeyClick = async id => {
        const selector = '[data-testid="' + id + '"]';
        if (!await waitForSelector(cdp, selector)) throw new Error('Missing Journey action ' + id);
        await cdp.evalExpr(`document.querySelector(${JSON.stringify(selector)}).click()`);
      };
      // A reload can acknowledge before the old document goes away. Wait for the
      // new document before checking controls that were already present.
      let onReload;
      cdp.on('Page.domContentEventFired', () => onReload?.());
      const reloadJourney = async () => {
        let timer;
        const loaded = new Promise((resolve, reject) => {
          onReload = resolve;
          timer = setTimeout(() => reject(new Error('Journey reload timed out')), 20000);
        });
        try {
          await Promise.all([loaded, cdp.send('Page.reload')]);
        } finally {
          clearTimeout(timer);
          onReload = undefined;
        }
      };
      const todayTrail = '[data-testid=today-trail]';
      assert('Today shows the current lesson and previews the next unlock', await cdp.evalExpr(
        `(() => {
          const trail = document.querySelector('${todayTrail}');
          if (!trail?.querySelector('[aria-current=step]')) return false;
          trail.querySelector('[data-status=locked] button')?.click();
          return true;
        })()`
      ) && await waitForSelector(cdp, todayTrail + ' .jt-detail') &&
        await cdp.evalExpr(`!document.querySelector('${todayTrail} .jt-detail button')`));
      await journeyClick('today-open-map');
      assert('Today opens the chapter map directly, including on the exam track',
        await waitForSelector(cdp, '[data-testid=journey-bridge-map]'));
      await cdp.evalExpr('history.back()');
      await waitForSelector(cdp, '[data-testid=journey-today]');
      await journeyClick('journey-tab-roadmap');
      await waitForSelector(cdp, '.er-switch');
      await cdp.evalExpr("document.querySelector('.er-switch button:last-child').click()");

      assert('Bridge progress marker is visible even before the first mission', await waitForSelector(cdp, '.jy-span-deck img') &&
        await cdp.evalExpr("document.querySelector('.jy-span-deck img').offsetWidth >= 32"));
      await cdp.evalExpr("window.scrollTo({ top: 300, behavior: 'instant' })");
      await journeyClick('journey-tab-focus');
      await journeyClick('focus-duration-5');
      assert('Changing destination reveals the clock', await cdp.evalExpr("scrollY === 0"));
      assert('A running trail is ready with the correct duration', await cdp.evalExpr(
        "!!document.querySelector('[data-testid=focus-trail] .or-actor') && document.querySelector('.fc-meter').getAttribute('aria-valuemax') === '300'"
      ));
      await journeyClick('focus-start');
      await journeyClick('focus-motion');
      assert('Freezing the scene keeps the countdown running', await waitForSelector(cdp, '.fc-room[data-state=running][data-still=true]') &&
        await cdp.evalExpr("!document.querySelector('.ft-scene').getAnimations({subtree:true}).some(a => a.playState === 'running')"));
      await journeyClick('focus-scene');
      assert('Drafting mode keeps the same active session', await waitForSelector(cdp, '.fc-room[data-state=running][data-view=desk] .fc-head') &&
        await cdp.evalExpr("document.querySelector('.fc-meter').getAttribute('aria-valuemax') === '300'"));
      await journeyClick('focus-scene');
      await journeyClick('focus-motion');
      assert('Resuming motion respects system preferences', await cdp.evalExpr(`
        (() => {
          const motion = getComputedStyle(document.querySelector('.ft-lane'));
          return matchMedia('(prefers-reduced-motion: reduce)').matches
            ? motion.animationName === 'none'
            : motion.animationName === 'ft-pan' && motion.animationPlayState === 'running';
        })()`));
      await journeyClick('focus-toggle');
      assert('Focus pauses without page overflow', await waitForSelector(cdp, '.fc-room[data-state=paused]') &&
        await cdp.evalExpr("document.documentElement.scrollWidth <= innerWidth + 1"));
      assert('Pausing study also stops scenery', await cdp.evalExpr(`
        (() => {
          const motion = getComputedStyle(document.querySelector('.ft-lane'));
          return motion.animationName === 'none' || motion.animationPlayState === 'paused';
        })()`));
      await reloadJourney();
      assert('Interrupted focus survives reload', await waitForSelector(cdp, '.fc-room[data-state=paused]'));
      await journeyClick('journey-tab-today');
      assert('Paused timer travels with the student', await waitForSelector(cdp, '[data-testid=focus-mini]'));
      assert('Mini watch reflects the paused interval', await cdp.evalExpr(`
        (() => {
          const arc = document.querySelector('.fc-mini[data-state=paused] .fc-watch circle + circle');
          return arc && +arc.getAttribute('stroke-dashoffset') > 0 && +arc.getAttribute('stroke-dashoffset') <= 1;
        })()`));
      await journeyClick('focus-mini-toggle');
      assert('Study resumes inside the mini watch', await waitForSelector(cdp, '.fc-mini[data-state=running]'));
      await journeyClick('focus-mini-toggle');
      await journeyClick('journey-tab-focus');
      await journeyClick('focus-stop');
      await journeyClick('focus-confirm-end');
      await journeyClick('focus-reset');
      await journeyClick('journey-tab-today');
      await waitForSelector(cdp, '[data-testid=journey-primary-continue]');
      await cdp.evalExpr("document.querySelector('[data-testid=journey-primary-continue]').click()");
      await waitForSelector(cdp, '.trip-example');
      await cdp.evalExpr("document.querySelector('.trip-session .trip-primary').click()");
      for (const value of ['۶', '۸']) {
        await waitForSelector(cdp, '.trip-answer input:not([readonly])');
        await cdp.evalExpr(`(() => {
          const field = document.querySelector('.trip-answer input');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(field, '${value}');
          field.dispatchEvent(new Event('input', { bubbles: true }));
        })()`);
        const submit = '.trip-answer .trip-primary:enabled';
        await waitForSelector(cdp, submit);
        if (value === '۶') {
          await reloadJourney();
          assert('Refresh recovers the pending Persian input', await waitForSelector(cdp, submit) &&
            await cdp.evalExpr("document.querySelector('.trip-answer input').value === '۶'"));
        }
        await cdp.evalExpr("document.querySelector('.trip-answer .trip-primary').click()");
        assert('Persian input accepted for the concrete exercise ' + value, await waitForSelector(cdp, '.trip-feedback.correct'));
        await cdp.evalExpr("document.querySelector('.trip-feedback .trip-primary').click()");
      }
      await waitForSelector(cdp, '.trip-score');
      assert('Perfect lesson celebrates with Omran-C', await waitForSelector(cdp, '.trip-result .qp-achievement .or-actor'));
      await reloadJourney();
      await waitForSelector(cdp, '[data-testid=journey-tab-roadmap]');
      await cdp.evalExpr("document.querySelector('[data-testid=journey-tab-roadmap]').click()");
      await waitForSelector(cdp, '.er-switch');
      await cdp.evalExpr("document.querySelector('.er-switch button:last-child').click()");
      const resumed = await waitForSelector(cdp, '[data-node-id="volume"].done');
      assert('Reload restores earned progress and unlocks the lever mission', resumed &&
        await waitForSelector(cdp, '[data-node-id="moment"].current'));
      await journeyClick('journey-all-tools');
      await journeyClick('journey-tab-reverse_engineering');
      await journeyClick('reverse-subject-geotech');
      await journeyClick('reverse-practice-first');
      assert('Subject drill opens the first original geotech question', await waitForSelector(cdp, '.trip-answer') &&
        await cdp.evalExpr("document.querySelector('.trip-answer').innerText.includes('۵۶')"));
      await cdp.evalExpr('history.back()');
      await journeyClick('reverse-primary');
      await journeyClick('reverse-quiz-opt-1');
      await waitForSelector(cdp, '.kr-answer');
      await journeyClick('reverse-leave');
      await journeyClick('reverse-primary');
      await reloadJourney();
      const restored = await waitForSelector(cdp, '.kr-restore');
      assert('Reverse quiz retains its answer across exit and reload with an unrelated lesson draft', restored &&
        await cdp.evalExpr("document.querySelector('[data-testid=reverse-quiz-opt-1]')?.getAttribute('aria-pressed') === 'true'"));
      assert('Reverse quiz fits the narrow viewport', restored && await cdp.evalExpr(
        "document.documentElement.scrollWidth <= innerWidth + 1"
      ));
      await journeyClick('reverse-leave');
      await cdp.evalExpr("document.querySelector('[data-testid=journey-tab-today]').click()");
      await waitForSelector(cdp, '[data-testid=journey-strip-goal]');
      await cdp.evalExpr("document.querySelector('[data-testid=journey-strip-goal]').click()");
      await waitForSelector(cdp, '[data-testid="journey-save-continue"]');
      await new Promise(resolve => setTimeout(resolve, 300));
      assert('Three goals fit without horizontal overflow', await cdp.evalExpr(
        "document.querySelectorAll('.trip-goals button').length === 3 && document.documentElement.scrollWidth <= innerWidth + 1"
      ));
      assert('Goal settings stay open after earning progress', await cdp.evalExpr(
        "Boolean(document.querySelector('[data-testid=journey-save-continue]'))"
      ));
    }

    console.log('=== 8. Runtime Console & Uncaught Exception Summary ===');
    assert(`Zero uncaught runtime exceptions (count=${runtimeExceptions.length})`, runtimeExceptions.length === 0, runtimeExceptions.join(' | '));
    assert(`Zero browser console errors (count=${consoleErrors.length})`, consoleErrors.length === 0, consoleErrors.join(' | '));
    assert(`Zero browser console warnings (count=${consoleWarnings.length})`, consoleWarnings.length === 0, consoleWarnings.join(' | '));

    console.log(`\nE2E BROWSER SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} checks)`);
    if (failed > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (cdp) cdp.close();
    try {
      chromeProc.kill('SIGKILL');
    } catch {
      // ignore
    }
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
}

main().catch((err) => {
  console.error('Fatal E2E runner error:', err);
  process.exit(1);
});
