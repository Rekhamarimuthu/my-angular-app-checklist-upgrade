/**
 * Core ADA Scanner Engine
 * Loads config, scans files with correct rule set, returns structured findings.
 */

const fs        = require('fs');
const path      = require('path');
const htmlRules = require('../rules/html-rules');
const cssRules  = require('../rules/css-rules');
const tsRules   = require('../rules/ts-rules');

function loadConfig(configPath) {
  const defaultConfig = {
    baseUrl: 'http://localhost:4200',
    standard: 'WCAG2AA',
    routes: ['/'],
    scan: { html: true, css: true, typescript: true },
    thresholds: { blockOnImpact: ['critical', 'serious'], warnOnImpact: ['moderate', 'minor'] },
    ignore: { rules: [], selectors: [] },
    reportDir: 'accessibility-reports',
  };

  if (!configPath || !fs.existsSync(configPath)) return defaultConfig;

  try {
    const userConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    return { ...defaultConfig, ...userConfig, scan: { ...defaultConfig.scan, ...userConfig.scan } };
  } catch {
    console.warn(`⚠ Could not parse config at ${configPath}, using defaults.`);
    return defaultConfig;
  }
}

function getRulesForFile(filePath, config) {
  const ext = path.extname(filePath).toLowerCase();
  const rules = [];

  if (ext === '.html' && config.scan.html)       rules.push(...htmlRules);
  if ((ext === '.css' || ext === '.scss') && config.scan.css) rules.push(...cssRules);
  if (ext === '.ts' && config.scan.typescript)   rules.push(...tsRules);

  // Filter out ignored rules
  return rules.filter(r => !config.ignore.rules.includes(r.id));
}

function scanFile(filePath, config) {
  const content = fs.readFileSync(filePath, 'utf8');
  const rules   = getRulesForFile(filePath, config);
  const findings = [];

  for (const rule of rules) {
    try {
      if (rule.test(content)) {
        findings.push({
          rule:        rule.id,
          description: rule.description,
          wcag:        rule.wcag,
          impact:      rule.impact,
          file:        filePath,
        });
      }
    } catch {
      // rule test threw — skip silently
    }
  }

  return findings;
}

function getAllFiles(dir, extensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getAllFiles(full, extensions));
    } else if (extensions.includes(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

function getExtensionsFromConfig(config) {
  const exts = [];
  if (config.scan.html)       exts.push('.html');
  if (config.scan.css)        exts.push('.css', '.scss');
  if (config.scan.typescript) exts.push('.ts');
  return exts;
}

function printFindings(relPath, findings, config) {
  if (findings.length === 0) {
    console.log(`  ✅ ${relPath}`);
    return;
  }

  console.log(`\n  ❌ ${relPath} — ${findings.length} issue(s)`);
  findings.forEach(f => {
    const icon = f.impact === 'critical' ? '🔴'
               : f.impact === 'serious'  ? '🟠'
               : f.impact === 'moderate' ? '🟡'
               : '🔵';
    const block = config.thresholds.blockOnImpact.includes(f.impact) ? '[BLOCKS]' : '[WARN]';
    console.log(`     ${icon} ${block} [WCAG ${f.wcag}] ${f.rule}`);
    console.log(`        ${f.description}`);
  });
}

function saveReport(findings, reportDir, filename) {
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
  const reportPath = path.join(reportDir, filename);
  fs.writeFileSync(reportPath, JSON.stringify(findings, null, 2));
  return reportPath;
}

function summarize(allFindings, config) {
  const flat = allFindings.flat();
  const blocking = flat.filter(f => config.thresholds.blockOnImpact.includes(f.impact));
  const warnings = flat.filter(f => config.thresholds.warnOnImpact.includes(f.impact));

  const byImpact = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  flat.forEach(f => { if (byImpact[f.impact] !== undefined) byImpact[f.impact]++; });

  return { total: flat.length, blocking: blocking.length, warnings: warnings.length, byImpact };
}

module.exports = { loadConfig, scanFile, getAllFiles, getExtensionsFromConfig, printFindings, saveReport, summarize };
