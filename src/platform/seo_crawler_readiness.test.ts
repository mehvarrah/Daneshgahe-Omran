import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('SEO & AI Crawler Guard: index.html ships rich semantic content with zero loading-blocker text', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  assert.equal(
    html.includes('در حال بارگذاری'),
    false,
    'index.html must not contain a "در حال بارگذاری" loading screen that hides content from search engines and AI crawlers'
  );
  assert.equal(html.includes('id="boot-fallback"'), false, 'Legacy empty boot-fallback must be removed');

  assert.match(html, /<main\b/);
  assert.match(html, /<h1\b[^>]*>[\s\S]*دانشگاه عمران[\s\S]*<\/h1>/);
  assert.match(html, /<meta\s+name="robots"\s+content="[^"]*index,\s*follow/i);
  assert.match(html, /<link\s+rel="canonical"\s+href="[^"]+"/);
  assert.match(html, /<link\s+rel="sitemap"[^>]*href="\/sitemap\.xml"/);
  assert.equal(
    html.includes('fonts.googleapis.com'),
    false,
    'index.html must not depend on external Google Fonts on initial load (self-hosted Vazirmatn + local stacks)'
  );
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card"/);

  for (const code of [
    'CE-000',
    'CE-100',
    'CE-200',
    'CE-300',
    'CE-400',
    'CE-500',
    'CE-600',
    'CE-700',
    'CE-800',
    'CE-900',
    'CE-950',
    'CE-990',
    'ENG-000',
  ]) {
    assert.ok(html.includes(code), `Expected static crawlable index.html to include faculty code ${code}`);
  }
});

test('SEO & AI Crawler Guard: index.html embeds valid Schema.org JSON-LD structured data', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const match = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'index.html must contain a Schema.org JSON-LD block');

  const parsed = JSON.parse(match[1]) as {
    '@context': string;
    '@graph': Array<{ '@type': string; numberOfItems?: number; itemListElement?: unknown[] }>;
  };
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 2);
  const webApp = parsed['@graph'].find((item) => item['@type'] === 'WebApplication');
  const itemList = parsed['@graph'].find((item) => item['@type'] === 'ItemList');
  assert.ok(webApp, 'JSON-LD graph must include a WebApplication node');
  assert.ok(itemList && itemList.numberOfItems === 13, 'JSON-LD ItemList must enumerate all 13 faculties');
});

test('SEO & AI Crawler Guard: public/robots.txt, public/sitemap.xml, and public/llms.txt exist and allow indexing', () => {
  const robotsPath = path.join(ROOT, 'public/robots.txt');
  const sitemapPath = path.join(ROOT, 'public/sitemap.xml');
  const llmsPath = path.join(ROOT, 'public/llms.txt');
  assert.equal(fs.existsSync(robotsPath), true, 'public/robots.txt must exist');
  assert.equal(fs.existsSync(sitemapPath), true, 'public/sitemap.xml must exist');
  assert.equal(fs.existsSync(llmsPath), true, 'public/llms.txt must exist');

  const robots = fs.readFileSync(robotsPath, 'utf8');
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const llms = fs.readFileSync(llmsPath, 'utf8');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\//);
  assert.match(robots, /Sitemap:\s*https:\/\/daneshgaheomran\.ai\.studio\/sitemap\.xml/);
  for (const rawLine of robots.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    assert.match(
      line,
      /^(User-agent|Allow|Disallow|Sitemap):/i,
      `public/robots.txt must contain only standard RFC 9309 directives for Lighthouse compatibility, found: "${line}"`
    );
  }
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(
    html,
    /<link\s+rel="ard"\s+href="\/\.well-known\/ard\.json"/,
    'ARD manifest must remain linked from index.html'
  );
  assert.match(sitemap, /<urlset\s+xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, /<loc>https:\/\/daneshgaheomran\.ai\.studio\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/daneshgaheomran\.ai\.studio\/llms\.txt<\/loc>/);
  assert.match(llms, /^#\s+.+/m, 'public/llms.txt must start with an H1 heading');
  assert.match(llms, /^>\s+.+/m, 'public/llms.txt must contain a blockquote summary');
  assert.match(llms, /\[[^\]]+\]\([^)]+\)/, 'public/llms.txt must include valid Markdown links');
  assert.match(llms, /Daneshgahe Omran/);
  assert.match(llms, /CE-801/);
});

test('Agentic Browsing Guard: public/.well-known/ard.json and public/openapi.json are valid manifests', () => {
  const ardPath = path.join(ROOT, 'public/.well-known/ard.json');
  const openApiPath = path.join(ROOT, 'public/openapi.json');
  assert.equal(fs.existsSync(ardPath), true, 'public/.well-known/ard.json must exist');
  assert.equal(fs.existsSync(openApiPath), true, 'public/openapi.json must exist');

  const ard = JSON.parse(fs.readFileSync(ardPath, 'utf8')) as {
    specVersion?: string;
    host?: { displayName?: string; identifier?: string };
    entries?: Array<{
      identifier?: string;
      displayName?: string;
      type?: string;
      url?: string;
      data?: unknown;
      representativeQueries?: string[];
    }>;
  };
  assert.ok(typeof ard.specVersion === 'string' && ard.specVersion.length > 0);
  assert.ok(Array.isArray(ard.entries) && ard.entries.length >= 1);
  for (const entry of ard.entries) {
    assert.match(entry.identifier || '', /^urn:air:[a-z0-9.-]+:[a-z0-9._-]+:[a-z0-9._-]+$/);
    assert.ok(typeof entry.displayName === 'string' && entry.displayName.length > 0);
    assert.match(entry.type || '', /^[a-z]+\/[a-z0-9.+-]+$/i);
    assert.ok(Boolean(entry.url) !== Boolean(entry.data), 'ARD entry must define exclusively url or data');
    assert.ok(
      Array.isArray(entry.representativeQueries) &&
        entry.representativeQueries.length >= 2 &&
        entry.representativeQueries.length <= 5,
      'ARD entry should include 2-5 representativeQueries'
    );
  }

  const openapi = JSON.parse(fs.readFileSync(openApiPath, 'utf8')) as {
    openapi?: string;
    paths?: Record<string, unknown>;
  };
  assert.match(openapi.openapi || '', /^3\.1\./);
  assert.ok(openapi.paths && '/api/chapters' in openapi.paths && '/healthz' in openapi.paths && '/readyz' in openapi.paths);
});

test('Zero-Google-Lockin Guard: no runtime file under src/ loads fonts.googleapis.com', () => {
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css|html)$/.test(entry.name) && !entry.name.endsWith('.test.ts') && !entry.name.endsWith('.test.tsx')) {
        const text = fs.readFileSync(full, 'utf8');
        if (text.includes('fonts.googleapis.com')) {
          offenders.push(path.relative(ROOT, full));
        }
      }
    }
  };
  walk(path.join(ROOT, 'src'));
  assert.deepEqual(
    offenders,
    [],
    `Runtime files must not depend on fonts.googleapis.com; found: ${offenders.join(', ')}`
  );
});
