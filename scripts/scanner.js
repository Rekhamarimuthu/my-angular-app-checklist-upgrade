#!/usr/bin/env node
/**
 * Full ADA Validation
 * 1. Static scan — all HTML, CSS/SCSS, TypeScript files
 * 2. Runtime scan — all routes via axe-core + Puppeteer (WCAG2AA)
 *
 * Usage: node scripts/ada-full-scan.js [--config path/to/ada.config.json]
 */

const path      = require('path');
const fs        = require('fs');
const puppeteer = require('puppeteer');
const {
  loadConfig, scanFile, getAllFiles,
  getExtensionsFromConfig, printFindings, saveReport, summarize,
} = require('./scanner');

const configArg = process.argv.indexOf('--config');
const configPath = configArg !== -1
  ? path.resolve(process.argv[configArg + 1])
  : path.resolve(process.cwd(), 'ada.config.json');

const config  = loadConfig(configPath);
const SRC_DIR = path.resolve(process.cwd(), 'src');

// ── 1. Static scan ────────────────────────────────────────────────────────

async function runStaticScan() {
  console.log('\n📂 Static Scan (HTML + CSS + TypeScript)\n');
  const exts  = getExtensionsFromConfig(config);
  const files = getAllFiles(SRC_DIR, exts);
  const allFindings = [];

  for (const file of files) {
    const rel      = path.relative(process.cwd(), file);
    const findings = scanFile(file, config);
    printFindings(rel, findings, config);
    if (findings.length) allFindings.push(...findings);
  }

  return allFindings;
}

// ── 2. Runtime axe-core scan ──────────────────────────────────────────────

async function runRuntimeScan() {
  console.log(`\n🌐 Runtime Scan (axe-core) → ${config.baseUrl}`);
  console.log(`   Routes: ${config.routes.join(', ')}\n`);

  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const allViolations = [];

  for (const route of config.routes) {
    const url = `${config.baseUrl}${route}`;
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      await page.addScriptTag({ path: require.resolve('axe-core') });

      const results = await page.evaluate(async (standard) => {
        const tags = standard === 'WCAG2AA'
          ? ['wcag2a', 'wcag2aa', 'best-practice']
          : ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];
        return axe.run(document, { runOnly: { type: 'tag', values: tags } });
      }, config.standard);

      await page.close();

      if (results.violations.length === 0) {
        console.log(`  ✅ ${url}`);
      } else {
        console.log(`\n  ❌ ${url} — ${results.violations.length} violation(s)`);
        results.violations.forEach(v => {
          const icon = v.impact === 'critical' ? '🔴' : v.impact === 'serious' ? '🟠' : '🟡';
          console.log(`     ${icon} [${v.impact?.toUpperCase()}] ${v.id}: ${v.description}`);
          console.log(`        Help: ${v.helpUrl}`);
          v.nodes.forEach(n => console.log(`        Selector: ${n.target.join(', ')}`));
        });
        allViolations.push({ url, violations: results.violations });
      }
    } catch (err) {
      console.error(`  ⚠ Failed to scan ${url}: ${err.message}`);
    }
  }

  await browser.close();
  return allViolations;
}

// ── Main ──────────────────────────────────────────────────────────────────

async function run() {
  console.log('═'.repeat(60));
  console.log(' ADA Full Validation');
  console.log(`  Standard : ${config.standard}`);
  console.log(`  Config   : ${configPath}`);
  console.log('═'.repeat(60));

  const staticFindings  = await runStaticScan();
  const runtimeFindings = await runRuntimeScan();

  const runtimeFlat = runtimeFindings.flatMap(r =>
    r.violations.map(v => ({ rule: v.id, description: v.description, impact: v.impact, url: r.url }))
  );

  const report = { static: staticFindings, runtime: runtimeFlat };
  const reportPath = saveReport(report, config.reportDir, 'ada-full-report.json');

  const staticSummary  = summarize([staticFindings], config);
  const runtimeBlocking = runtimeFlat.filter(v => config.thresholds.blockOnImpact.includes(v.impact)).length;

  console.log('\n' + '═'.repeat(60));
  console.log(' Summary');
  console.log('─'.repeat(60));
  console.log(` Static  — Total: ${staticSummary.total} | Blocking: ${staticSummary.blocking} | Warnings: ${staticSummary.warnings}`);
  console.log(`           🔴 Critical: ${staticSummary.byImpact.critical} | 🟠 Serious: ${staticSummary.byImpact.serious} | 🟡 Moderate: ${staticSummary.byImpact.moderate}`);
  console.log(` Runtime — Blocking violations: ${runtimeBlocking}`);
  console.log(` Report  → ${reportPath}`);
  console.log('═'.repeat(60) + '\n');

  const shouldFail = staticSummary.blocking > 0 || runtimeBlocking > 0;
  process.exit(shouldFail ? 1 : 0);
}

run().catch(err => { console.error(err); process.exit(1); });
