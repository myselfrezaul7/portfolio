#!/usr/bin/env node
/**
 * Fast invariant and syntax verifier for portfolio-rezaul.
 * Zero extra dependencies: uses Node built-ins + installed postcss.
 * Run via: npm run verify:rules
 */

import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.css',
  '.md',
  '.mdx',
  '.json',
  '.xml',
  '.txt',
]);

function toRel(filePath) {
  return path.relative(ROOT, filePath).replace(/\\/g, '/');
}

function walkFiles(dirPath, filterFn = () => true) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;

  const stack = [dirPath];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') {
          continue;
        }
        stack.push(fullPath);
      } else if (entry.isFile() && filterFn(fullPath)) {
        results.push(fullPath);
      }
    }
  }
  results.sort();
  return results;
}

function isTextFile(filePath) {
  return TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

function findLineMatches(content, regex) {
  const hits = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    regex.lastIndex = 0;
    const match = regex.exec(lines[i]);
    if (match) {
      hits.push({ line: i + 1, match: match[0], text: lines[i].trim().slice(0, 120) });
    }
  }
  return hits;
}

function runCheck(id, name, fn) {
  const t0 = performance.now();
  const result = fn();
  const ms = Math.round(performance.now() - t0);
  return { id, name, ms, ...result };
}

const totalStart = performance.now();
const srcDir = path.join(ROOT, 'src');
const docsAiDir = path.join(ROOT, 'docs', 'ai');
const srcFiles = walkFiles(srcDir, isTextFile);
const cssFiles = walkFiles(srcDir, (f) => f.endsWith('.css'));

// Check 1: Parse every .css file under src/ with postcss.parse
const check1 = runCheck(1, 'CSS PostCSS Syntax', () => {
  const failures = [];
  for (const file of cssFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    try {
      postcss.parse(raw, { from: file });
    } catch (err) {
      const line = err?.line ?? '?';
      const col = err?.column ?? '?';
      failures.push(`${toRel(file)}:${line}:${col} -> ${err?.reason || err?.message}`);
    }
  }
  return {
    passed: failures.length === 0,
    detail:
      failures.length === 0
        ? `${cssFiles.length} CSS files parsed`
        : `${failures.length} syntax error(s) in ${cssFiles.length} CSS files`,
    failures,
  };
});

// Verbatim third-party MIT vendor directory (never edited by hand; exempt from prose rules 2 & 3 only)
const VENDOR_LIQUID_GLASS_PREFIX = 'src/components/liquid-glass/';
function isVendorLiquidGlass(relPath) {
  return relPath.startsWith(VENDOR_LIQUID_GLASS_PREFIX);
}

// Check 2: Scan src/, next.config.ts, AGENTS.md, docs/ai/ for em/en dashes
const check2 = runCheck(2, 'Zero Em/En Dashes', () => {
  const targets = [...srcFiles];
  for (const single of ['next.config.ts', 'AGENTS.md']) {
    const p = path.join(ROOT, single);
    if (fs.existsSync(p)) targets.push(p);
  }
  if (fs.existsSync(docsAiDir)) {
    targets.push(...walkFiles(docsAiDir, isTextFile));
  }

  const dashRegex = /[\u2013\u2014]/;
  const failures = [];
  const selfRel = toRel(__filename);
  let scanned = 0;

  for (const file of targets) {
    const rel = toRel(file);
    if (rel === selfRel || isVendorLiquidGlass(rel)) continue;
    scanned += 1;
    const raw = fs.readFileSync(file, 'utf8');
    const hits = findLineMatches(raw, dashRegex);
    for (const hit of hits) {
      const code = hit.match === '\u2014' ? 'U+2014' : 'U+2013';
      failures.push(`${rel}:${hit.line} [${code}] ${hit.text}`);
    }
  }

  return {
    passed: failures.length === 0,
    detail: `${scanned} files scanned (${failures.length} hits)`,
    failures,
  };
});

// Check 3: Scan src/ for named AI tool brands
const check3 = runCheck(3, 'Zero Named AI Brands', () => {
  const aiBrandRegex = /\b(ChatGPT|Claude|Gemini|Copilot|OpenAI|Anthropic)\b/i;
  const failures = [];
  let scanned = 0;

  for (const file of srcFiles) {
    const rel = toRel(file);
    if (isVendorLiquidGlass(rel)) continue;
    scanned += 1;
    const raw = fs.readFileSync(file, 'utf8');
    const hits = findLineMatches(raw, aiBrandRegex);
    for (const hit of hits) {
      failures.push(`${rel}:${hit.line} [${hit.match}] ${hit.text}`);
    }
  }

  return {
    passed: failures.length === 0,
    detail: `${scanned} src files scanned (${failures.length} hits)`,
    failures,
  };
});

// Check 4: Verify CV files do not exist and 0 forbidden references in src/ or next.config.ts
const check4 = runCheck(4, 'Zero Public CV Assets/Refs', () => {
  const forbiddenFiles = [
    'public/resume.pdf',
    'public/resume-karim-en.pdf',
    'src/components/CvPreviewModal.tsx',
    'src/components/CvPreviewModal.module.css',
  ];
  const failures = [];

  for (const rel of forbiddenFiles) {
    if (fs.existsSync(path.join(ROOT, rel))) {
      failures.push(`Forbidden CV file still exists: ${rel}`);
    }
  }

  const refTargets = [...srcFiles];
  const nextConfigPath = path.join(ROOT, 'next.config.ts');
  if (fs.existsSync(nextConfigPath)) refTargets.push(nextConfigPath);

  const forbiddenRefRegex = /resume\.pdf|resume-karim-en\.pdf|CvPreviewModal|open-cv/i;
  for (const file of refTargets) {
    const raw = fs.readFileSync(file, 'utf8');
    const hits = findLineMatches(raw, forbiddenRefRegex);
    for (const hit of hits) {
      failures.push(`${toRel(file)}:${hit.line} [${hit.match}] ${hit.text}`);
    }
  }

  return {
    passed: failures.length === 0,
    detail:
      failures.length === 0
        ? `4 files absent, ${refTargets.length} files clean`
        : `${failures.length} CV asset/reference violation(s)`,
    failures,
  };
});

// Check 5: Verify "Non-Commercial Project" disclosures
const check5 = runCheck(5, 'Non-Commercial Disclosures', () => {
  const requiredFiles = [
    'src/data/projects.ts',
    'src/data/blogPosts.ts',
    'src/components/About.tsx',
  ];
  const failures = [];

  for (const rel of requiredFiles) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      failures.push(`Missing required file: ${rel}`);
      continue;
    }
    const raw = fs.readFileSync(full, 'utf8');
    if (!raw.includes('Non-Commercial Project')) {
      failures.push(`${rel}: missing "Non-Commercial Project" disclosure`);
    }
  }

  return {
    passed: failures.length === 0,
    detail: `${requiredFiles.length - failures.length}/${requiredFiles.length} files verified`,
    failures,
  };
});

// Check 6: Verify text-align: justify across all content CSS modules
const check6 = runCheck(6, 'Justified Content Paragraphs', () => {
  const requiredCss = [
    'src/components/Hero.module.css',
    'src/components/ActiveRoles.module.css',
    'src/components/CapabilitiesStudio.module.css',
    'src/components/Services.module.css',
    'src/components/Projects.module.css',
    'src/components/ProjectCaseStudyDrawer.module.css',
    'src/components/HowIWork.module.css',
    'src/components/SkillsRadar.module.css',
    'src/components/About.module.css',
    'src/components/Blog.module.css',
    'src/app/blog/blog.module.css',
    'src/app/blog/[slug]/article.module.css',
    'src/components/Contact.module.css',
  ];
  const failures = [];
  const justifyRegex = /text-align\s*:\s*justify\b/;

  for (const rel of requiredCss) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) {
      failures.push(`Missing CSS module: ${rel}`);
      continue;
    }
    const raw = fs.readFileSync(full, 'utf8');
    if (!justifyRegex.test(raw)) {
      failures.push(`${rel}: missing "text-align: justify"`);
    }
  }

  return {
    passed: failures.length === 0,
    detail: `${requiredCss.length - failures.length}/${requiredCss.length} modules verified`,
    failures,
  };
});

// Check 7: Verify Cal.eu CSP frame-src & non-blank embed path
const check7 = runCheck(7, 'Cal.eu CSP & Embed Path', () => {
  const failures = [];
  const nextConfigRel = 'next.config.ts';
  const nextConfigPath = path.join(ROOT, nextConfigRel);
  const calModalRel = 'src/components/CalBookingModal.tsx';
  const calModalPath = path.join(ROOT, calModalRel);

  if (!fs.existsSync(nextConfigPath)) {
    failures.push(`Missing ${nextConfigRel}`);
  } else {
    const raw = fs.readFileSync(nextConfigPath, 'utf8');
    const frameSrcLine = raw
      .split(/\r?\n/)
      .find((line) => line.includes('frame-src'));
    if (!frameSrcLine) {
      failures.push(`${nextConfigRel}: missing CSP frame-src directive`);
    } else {
      if (!frameSrcLine.includes('https://*.cal.eu')) {
        failures.push(`${nextConfigRel}: frame-src missing https://*.cal.eu`);
      }
      if (!frameSrcLine.includes('https://*.cal.com')) {
        failures.push(`${nextConfigRel}: frame-src missing https://*.cal.com`);
      }
    }
  }

  if (!fs.existsSync(calModalPath)) {
    failures.push(`Missing ${calModalRel}`);
  } else {
    const raw = fs.readFileSync(calModalPath, 'utf8');
    const badPathHits = findLineMatches(raw, /\/30min\/embed\b/);
    for (const hit of badPathHits) {
      failures.push(`${calModalRel}:${hit.line} uses blank-body "/30min/embed" path`);
    }
  }

  return {
    passed: failures.length === 0,
    detail:
      failures.length === 0
        ? 'CSP *.cal.eu + *.cal.com & direct embed verified'
        : `${failures.length} Cal.eu CSP/embed violation(s)`,
    failures,
  };
});

const checks = [check1, check2, check3, check4, check5, check6, check7];
const totalMs = Math.round(performance.now() - totalStart);
const failedChecks = checks.filter((c) => !c.passed);

console.log('');
console.log('Portfolio Rule & Syntax Verification');
console.log('------------------------------------------------------------------------');
console.log(' # | Status | Check                        | Details');
console.log('------------------------------------------------------------------------');
for (const c of checks) {
  const status = c.passed ? 'PASS  ' : 'FAIL  ';
  const name = c.name.padEnd(28, ' ');
  console.log(` ${c.id} | ${status} | ${name} | ${c.detail} (${c.ms}ms)`);
}
console.log('------------------------------------------------------------------------');

if (failedChecks.length > 0) {
  console.error('');
  console.error('Diagnostics:');
  for (const c of failedChecks) {
    console.error(`  [Check ${c.id}: ${c.name}]`);
    for (const f of c.failures) {
      console.error(`    - ${f}`);
    }
  }
  console.error(`\nResult: FAILED (${failedChecks.length}/${checks.length} checks failed) in ${totalMs}ms`);
  process.exit(1);
}

console.log(`Result: ALL ${checks.length}/${checks.length} CHECKS PASSED in ${totalMs}ms`);
console.log('');
