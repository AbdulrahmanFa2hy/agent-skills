#!/usr/bin/env node
/**
 * Zero-dependency GEO & Technical SEO HTML auditor for built SSR/static HTML or live URLs.
 * Enforces LearnGEO Pass 1 (Reachability/SSR) + Pass 2 (Extraction) + @graph No Loose Ends:
 *   1. Real text substance present in initial HTML (before JS runs)
 *   2. <title>, meta description, canonical, H1, and strict ISO hreflang checks
 *   3. Robots meta check (optional --expect-indexable or --expect-noindex)
 *   4. JSON-LD @graph check: valid JSON, @context schema.org, zero loose @id ends, no duplicate primary nodes
 *
 * Usage:
 *   node scripts/audit-geo-html.mjs --file dist/index.html
 *   node scripts/audit-geo-html.mjs --dir .next/server/app
 *   node scripts/audit-geo-html.mjs --url http://127.0.0.1:3000/
 *   node scripts/audit-geo-html.mjs --dir dist --expect-indexable --require-jsonld
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const PRIMARY_SINGLETON_TYPES = new Set([
  'Organization',
  'WebSite',
  'WebPage',
  'SoftwareApplication',
]);

const VALID_HREFLANG_RE = /^(?:x-default|[a-z]{2}(?:-[A-Z]{2})?)$/;

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collectIdRefs(node, refs, isRootNode = false) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) collectIdRefs(item, refs, false);
    return;
  }
  const keys = Object.keys(node);
  if (!isRootNode && keys.length === 1 && keys[0] === '@id' && typeof node['@id'] === 'string') {
    refs.add(node['@id']);
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    if (k === '@id' && isRootNode) continue;
    collectIdRefs(v, refs, false);
  }
}

function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith('_') || entry.name === 'node_modules') continue;
      collectHtmlFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      if (entry.name === '_not-found.html' || entry.name === '404.html' || entry.name === '500.html') {
        continue;
      }
      out.push(full);
    }
  }
  return out;
}

export function validateJsonLdPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object') {
    return ['JSON-LD payload is not an object'];
  }
  if (payload['@context'] !== 'https://schema.org') {
    errors.push(`Expected @context "https://schema.org", got ${String(payload['@context'])}`);
  }
  const graph = Array.isArray(payload['@graph']) ? payload['@graph'] : [payload];
  if (graph.length === 0) {
    errors.push('@graph is empty');
    return errors;
  }

  const definedIds = new Set();
  const referencedIds = new Set();
  const typeCounts = new Map();

  for (const node of graph) {
    if (!node || typeof node !== 'object') {
      errors.push('Non-object node inside @graph');
      continue;
    }
    const rawType = node['@type'];
    const types = Array.isArray(rawType) ? rawType : rawType ? [rawType] : [];
    if (types.length === 0) errors.push('Node missing @type');
    for (const t of types) {
      if (PRIMARY_SINGLETON_TYPES.has(t)) {
        typeCounts.set(t, (typeCounts.get(t) ?? 0) + 1);
      }
    }
    if (typeof node['@id'] === 'string' && node['@id'].trim().length > 0) {
      if (definedIds.has(node['@id'])) {
        errors.push(`Duplicate @id defined on page: ${node['@id']}`);
      }
      definedIds.add(node['@id']);
    } else if (Array.isArray(payload['@graph'])) {
      errors.push(`Graph node of type ${types.join(',')} missing @id`);
    }
    collectIdRefs(node, referencedIds, true);
  }

  for (const [t, count] of typeCounts.entries()) {
    if (count > 1) {
      errors.push(`Duplicate primary node type on page: ${t} (${count} times)`);
    }
  }

  for (const ref of referencedIds) {
    if (!definedIds.has(ref)) {
      errors.push(`Loose @id end (referenced but not defined on this page): ${ref}`);
    }
  }

  return errors;
}

export function auditHtmlDocument(html, label, options = {}) {
  const errors = [];
  const warnings = [];

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) errors.push('Missing <title>');

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  if (!descMatch || !descMatch[1].trim()) warnings.push('Missing meta description');

  const canonicalMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ??
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  if (!canonicalMatch || !canonicalMatch[1].trim()) {
    if (options.requireCanonical) errors.push('Missing <link rel="canonical">');
    else warnings.push('Missing <link rel="canonical">');
  }

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1Match || !stripHtml(h1Match[1])) errors.push('Missing visible <h1> in SSR HTML');

  const textLen = stripHtml(html).length;
  if (textLen < (options.minTextChars ?? 200)) {
    errors.push(`Insufficient SSR text substance (${textLen} chars)`);
  }

  const robotsMatch =
    html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']robots["']/i);
  const robotsContent = robotsMatch ? robotsMatch[1].toLowerCase() : '';
  if (options.expectIndexable && robotsContent.includes('noindex')) {
    errors.push(`Expected indexable page, found robots="${robotsContent}"`);
  }
  if (options.expectNoindex && !robotsContent.includes('noindex')) {
    errors.push(`Expected noindex page, found robots="${robotsContent || '(none)'}"`);
  }

  const htmlTagMatch = html.match(/<html\b[^>]*>/i);
  const htmlTag = htmlTagMatch ? htmlTagMatch[0] : '';
  if (options.expectLang) {
    const langMatch = htmlTag.match(/\blang=["']([^"']+)["']/i);
    if (!langMatch || langMatch[1].toLowerCase() !== options.expectLang.toLowerCase()) {
      errors.push(`Expected <html lang="${options.expectLang}">, found ${langMatch?.[1] ?? '(none)'}`);
    }
  }
  if (options.expectDir) {
    const dirMatch = htmlTag.match(/\bdir=["']([^"']+)["']/i);
    if (!dirMatch || dirMatch[1].toLowerCase() !== options.expectDir.toLowerCase()) {
      errors.push(`Expected <html dir="${options.expectDir}">, found ${dirMatch?.[1] ?? '(none)'}`);
    }
  }

  for (const m of html.matchAll(/<link[^>]+hreflang=["']([^"']+)["'][^>]*>/gi)) {
    if (!VALID_HREFLANG_RE.test(m[1])) {
      errors.push(`Invalid invented hreflang code: "${m[1]}"`);
    }
  }

  const jsonLdBlocks = [
    ...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];
  if (options.requireJsonLd && jsonLdBlocks.length === 0) {
    errors.push('Missing SSR <script type="application/ld+json">');
  }
  if (jsonLdBlocks.length > 1) {
    warnings.push(`Multiple JSON-LD scripts (${jsonLdBlocks.length}); prefer one @graph per page`);
  }
  for (const block of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(block[1]);
      errors.push(...validateJsonLdPayload(parsed));
    } catch (err) {
      errors.push(`Invalid JSON-LD syntax: ${err.message}`);
    }
  }

  return { label, title, textLen, jsonLdCount: jsonLdBlocks.length, robotsContent, errors, warnings };
}

async function main() {
  const args = process.argv.slice(2);
  const files = [];
  const urls = [];
  let expectIndexable = false;
  let expectNoindex = false;
  let requireJsonLd = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--file' && args[i + 1]) files.push(args[++i]);
    else if (a === '--url' && args[i + 1]) urls.push(args[++i]);
    else if (a === '--dir' && args[i + 1]) {
      const dir = path.resolve(args[++i]);
      if (fs.existsSync(dir)) {
        for (const found of collectHtmlFiles(dir)) {
          files.push(found);
        }
      }
    } else if (a === '--expect-indexable') expectIndexable = true;
    else if (a === '--expect-noindex') expectNoindex = true;
    else if (a === '--require-jsonld') requireJsonLd = true;
  }

  if (files.length === 0 && urls.length === 0) {
    console.error('Usage: audit-geo-html.mjs [--file <path>] [--dir <html-build-dir>] [--url <http-url>]');
    process.exit(2);
  }

  let failed = 0;
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const res = auditHtmlDocument(html, file, { expectIndexable, expectNoindex, requireJsonLd });
    console.log(
      `[${res.errors.length === 0 ? 'PASS' : 'FAIL'}] ${res.label} | chars=${res.textLen} jsonld=${res.jsonLdCount} robots="${res.robotsContent || 'default'}"`,
    );
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    for (const e of res.errors) console.error(`  ERR:  ${e}`);
    if (res.errors.length > 0) failed++;
  }

  for (const url of urls) {
    const resp = await fetch(url, { headers: { 'User-Agent': 'GeoHtmlAuditor/1.0' } });
    const html = await resp.text();
    const res = auditHtmlDocument(html, `${url} (HTTP ${resp.status})`, {
      expectIndexable,
      expectNoindex,
      requireJsonLd,
    });
    if (resp.status !== 200) res.errors.unshift(`HTTP status ${resp.status}`);
    console.log(
      `[${res.errors.length === 0 ? 'PASS' : 'FAIL'}] ${res.label} | chars=${res.textLen} jsonld=${res.jsonLdCount} robots="${res.robotsContent || 'default'}"`,
    );
    for (const w of res.warnings) console.log(`  WARN: ${w}`);
    for (const e of res.errors) console.error(`  ERR:  ${e}`);
    if (res.errors.length > 0) failed++;
  }

  if (failed > 0) process.exit(1);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isCli) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
