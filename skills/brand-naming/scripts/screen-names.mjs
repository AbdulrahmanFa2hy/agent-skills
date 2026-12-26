#!/usr/bin/env node
/**
 * Passive Brand Name Screener (Anti-Front-Running, Cross-Platform, Zero Dependencies)
 *
 * Uses ONLY read-only passive lookups (DNS, IANA RDAP, Apple iTunes Search API,
 * GitHub, npm, PyPI). Never touches registrar availability search boxes.
 *
 * Usage:
 *   node scripts/screen-names.mjs [--tlds com,ai,io,app,dev] [--require-com] [--dev] [--json] <name1> [name2 ...]
 */

import dns from "node:dns/promises";

const DEFAULT_TLDS = ["com", "ai", "io", "app", "dev"];
const FETCH_TIMEOUT_MS = 8000;

function parseArgs(argv) {
  let tlds = [...DEFAULT_TLDS];
  let requireCom = false;
  let devMode = false;
  let jsonOut = false;
  const names = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--tlds" && argv[i + 1]) {
      tlds = argv[++i]
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/^\./, ""))
        .filter(Boolean);
    } else if (arg === "--require-com") {
      requireCom = true;
    } else if (arg === "--dev") {
      devMode = true;
    } else if (arg === "--json") {
      jsonOut = true;
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node screen-names.mjs [--tlds com,ai,io,app,dev] [--require-com] [--dev] [--json] <name1> [name2 ...]"
      );
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      names.push(arg);
    }
  }
  return { tlds, requireCom, devMode, jsonOut, names };
}

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/^-+|-+$/g, "");
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": "brand-naming-passive-screener/1.0",
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function hasDnsRecords(domain) {
  const checks = [
    dns.resolveNs(domain),
    dns.resolve4(domain),
    dns.resolve6(domain),
    dns.resolveSoa(domain),
  ];
  const results = await Promise.allSettled(checks);
  return results.some(
    (r) =>
      r.status === "fulfilled" &&
      (Array.isArray(r.value) ? r.value.length > 0 : Boolean(r.value))
  );
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function checkDomain(domain) {
  try {
    if (await hasDnsRecords(domain)) {
      return { domain, status: "TAKEN", detail: "active DNS records" };
    }
  } catch {
    // Fall through to RDAP
  }

  // No DNS found — passively confirm with IANA RDAP (with gentle 429 retry)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(
        `https://rdap.org/domain/${encodeURIComponent(domain)}`,
        { redirect: "follow" }
      );
      if (res.status === 404) {
        return { domain, status: "AVAILABLE", detail: "no DNS + RDAP 404" };
      }
      if (res.status === 200) {
        return { domain, status: "REGISTERED", detail: "no DNS, RDAP record exists" };
      }
      if (res.status === 429 && attempt === 0) {
        await sleep(1200);
        continue;
      }
      return {
        domain,
        status: "UNKNOWN",
        detail: `no DNS, RDAP HTTP ${res.status} (confirm via WHOIS/domain-radar)`,
      };
    } catch (err) {
      return {
        domain,
        status: "UNKNOWN",
        detail: `no DNS, RDAP error (${err?.name === "AbortError" ? "timeout" : "network"})`,
      };
    }
  }
  return { domain, status: "UNKNOWN", detail: "RDAP retry exhausted" };
}

async function checkAppleAppStore(slug) {
  const clean = slug.replace(/-/g, "");
  try {
    const res = await fetchWithTimeout(
      `https://itunes.apple.com/search?term=${encodeURIComponent(slug)}&entity=software&limit=10`
    );
    if (!res.ok) return { status: "UNKNOWN", matches: [] };
    const data = await res.json();
    const matches = (data.results || [])
      .map((r) => String(r.trackName || ""))
      .filter((trackName) => {
        const norm = trackName.toLowerCase().replace(/[^a-z0-9]+/g, "");
        return norm === clean || norm.startsWith(clean);
      })
      .slice(0, 5);
    return {
      status: matches.length > 0 ? "MATCH" : "CLEAR",
      matches,
    };
  } catch {
    return { status: "UNKNOWN", matches: [] };
  }
}

async function checkHttpExists(url) {
  try {
    const res = await fetchWithTimeout(url, { method: "HEAD", redirect: "follow" });
    if (res.status === 200) return "TAKEN";
    if (res.status === 404) return "FREE";
    return `HTTP_${res.status}`;
  } catch {
    return "UNKNOWN";
  }
}

async function screenOne(rawName, { tlds, requireCom, devMode }) {
  const slug = toSlug(rawName);
  if (!slug) {
    return {
      name: rawName,
      slug: "",
      verdict: "FAIL",
      reasons: ["empty or non-Latin slug — supply Latin transliteration"],
    };
  }

  const [domains, appStore, github, npmPkg, pypiPkg] = await Promise.all([
    Promise.all(tlds.map((tld) => checkDomain(`${slug}.${tld}`))),
    checkAppleAppStore(slug),
    checkHttpExists(`https://github.com/${encodeURIComponent(slug)}`),
    checkHttpExists(`https://registry.npmjs.org/${encodeURIComponent(slug)}`),
    checkHttpExists(`https://pypi.org/pypi/${encodeURIComponent(slug)}/json`),
  ]);

  const reasons = [];
  const availableDomains = domains.filter((d) => d.status === "AVAILABLE");
  const comResult = domains.find((d) => d.domain === `${slug}.com`);

  if (requireCom && (!comResult || comResult.status !== "AVAILABLE")) {
    reasons.push(`.com not confirmed available (${comResult?.status || "unchecked"})`);
  }
  if (availableDomains.length === 0) {
    reasons.push("no requested TLD confirmed available");
  }
  if (appStore.status === "MATCH") {
    reasons.push(`Apple App Store collision: ${appStore.matches.join("; ")}`);
  }
  if (devMode) {
    if (github === "TAKEN") reasons.push(`github.com/${slug} taken`);
    if (npmPkg === "TAKEN") reasons.push(`npm/${slug} taken`);
    if (pypiPkg === "TAKEN") reasons.push(`pypi/${slug} taken`);
  }

  return {
    name: rawName,
    slug,
    domains,
    appStore,
    channels: { github, npm: npmPkg, pypi: pypiPkg },
    verdict: reasons.length === 0 ? "PASS" : "FAIL",
    reasons,
  };
}

function formatText(results) {
  const lines = [];
  for (const r of results) {
    lines.push(`=== ${r.name} (slug: ${r.slug || "INVALID"}) ===`);
    if (r.domains) {
      for (const d of r.domains) {
        lines.push(`  domain ${d.domain.padEnd(24)} : ${d.status} (${d.detail})`);
      }
      const appText =
        r.appStore.status === "MATCH"
          ? `MATCH (${r.appStore.matches.join("; ")})`
          : r.appStore.status;
      lines.push(`  apple app store                 : ${appText}`);
      lines.push(`  github.com/${r.slug.padEnd(20)} : ${r.channels.github}`);
      lines.push(`  npm package                     : ${r.channels.npm}`);
      lines.push(`  pypi package                    : ${r.channels.pypi}`);
    }
    lines.push(
      `  VERDICT                         : ${r.verdict}${
        r.reasons.length ? " — " + r.reasons.join(" | ") : ""
      }`
    );
    lines.push("");
  }
  const passed = results.filter((r) => r.verdict === "PASS").length;
  lines.push(`Summary: ${passed}/${results.length} PASSED passive screen.`);
  return lines.join("\n");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.names.length === 0) {
    console.error(
      "Usage: node screen-names.mjs [--tlds com,ai,io,app,dev] [--require-com] [--dev] [--json] <name1> [name2 ...]"
    );
    process.exit(1);
  }

  const results = [];
  for (const name of opts.names) {
    results.push(await screenOne(name, opts));
  }

  if (opts.jsonOut) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    console.log(formatText(results));
  }
}

main().catch((err) => {
  console.error("Screener failed:", err);
  process.exit(1);
});
