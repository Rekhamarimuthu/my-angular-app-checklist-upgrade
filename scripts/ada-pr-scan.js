#!/usr/bin/env node
/**
 * PR ADA Validation — Static analysis on git-changed files only
 * Scans HTML, CSS/SCSS, TypeScript for ADA violations.
 * No running server needed.
 *
 * Usage:
 *   node scripts/ada-pr-scan.js                          # changed files only (git diff)
 *   node scripts/ada-pr-scan.js --all                    # all src files
 *   node scripts/ada-pr-scan.js --config ada.config.json
 */

const path      = require('path');
const fs        = require('fs');
const { execSync } = require('child_process');
const {
  loadConfig, scanFile, getAllFiles,
  getExtensionsFromConfig, printFindings, saveReport, summarize,
} = require('./scanner');

const SCAN_ALL  = process.argv.includes('--all');
const configArg = process.argv.indexOf('--config');
const configPath = configArg !== -1
  ? path.resolve(process.argv[configArg + 1])
  : path.resolve(process.cwd(), 'ada.config.json');

const config  = loadConfig(configPath);
const SRC_DIR = path.resolve(process.cwd(), 'src');

function getChangedFiles(extensions) {
  try {
    const unstaged = execSync('git diff --name-only HEAD', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    const staged   = execSync('git diff --cached --name-only', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
    const prFiles  = process.env.CHANGED_FILES || ''; // injected by CI

    return [...new Set([...unstaged.split('\n'), ...staged.split('\n'), ...prFiles.split('\n')])]
      .map(f => f.trim())
      .filter(f => f && extensions.includes(path.extname(f).toLowerCase()))
      .map(f => path.resolve(process.cwd(), f))
      .filter(f => fs.existsSync(f));
  } catch {
    return [];
  }
}

async function run() {
  console.log('═'.repeat(60));
  console.log(` ADA PR Validation — ${SCAN_ALL ? 'All Files' : 'Changed Files Only'}`);
  console.log(`  Standard : ${config.standard}`);
  console.log('═'.repeat(60));

  const exts  = getExtensionsFromConfig(config);
  const files = SCAN_ALL
    ? getAllFiles(SRC_DIR, exts)
    : getChangedFiles(exts);

  if (files.length === 0) {
    console.log('\n✅ No changed files to scan.\n');
    process.exit(0);
  }

  console.log(`\n📂 Scanning ${files.length} file(s)...\n`);

  const allFindings = [];

  for (const file of files) {
    const rel      = path.relative(process.cwd(), file);
    const findings = scanFile(file, config);
    printFindings(rel, findings, config);
    if (findings.length) allFindings.push(...findings);
  }

  const reportPath = saveReport(
    { files: files.map(f => path.relative(process.cwd(), f)), findings: allFindings },
    config.reportDir,
    'ada-pr-report.json'
  );

  const summary = summarize([allFindings], config);

  console.log('\n' + '═'.repeat(60));
  console.log(' Summary');
  console.log('─'.repeat(60));
  console.log(` Files scanned : ${files.length}`);
  console.log(` Total issues  : ${summary.total}`);
  console.log(` Blocking      : ${summary.blocking} (${config.thresholds.blockOnImpact.join(', ')})`);
  console.log(` Warnings      : ${summary.warnings}`);
  console.log(` 🔴 Critical: ${summary.byImpact.critical} | 🟠 Serious: ${summary.byImpact.serious} | 🟡 Moderate: ${summary.byImpact.moderate}`);
  console.log(` Report → ${reportPath}`);
  console.log('═'.repeat(60) + '\n');

  process.exit(summary.blocking > 0 ? 1 : 0);
}

run().catch(err => { console.error(err); process.exit(1); });
