#!/usr/bin/env node
/**
 * publish.js
 *
 * Bumps version, builds from components/collapsible-header-tabs/, and publishes lib/ as an npm package.
 * Run: node publish.js [patch|minor|major] [--dry-run]
 *
 * Default bump: patch (1.0.0 → 1.0.1)
 *
 * Source of truth:
 *   Source  → components/collapsible-header-tabs/
 *   Pkg     → pkg/package.json  (NPM metadata — version, name, peers, etc.)
 *   Build   → lib/  (via tsconfig.build.json)
 *   Publish → lib/  (npm publish)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC_PKG_PATH = path.join(ROOT, 'pkg', 'package.json');
const LIB = path.join(ROOT, 'lib');
const DRY = process.argv.includes('--dry-run');
const BUMP = ['patch', 'minor', 'major'].find((b) => process.argv.includes(b)) ?? 'patch';

function run(cmd, opts = {}) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: ROOT, ...opts });
}

// ── 1. Bump version in components/collapsible-header-tabs/package.json ──────────────────────
const pkg = JSON.parse(fs.readFileSync(SRC_PKG_PATH, 'utf8'));
const [major, minor, patch] = pkg.version.split('.').map(Number);
let nextVersion;
if (BUMP === 'major') nextVersion = `${major + 1}.0.0`;
else if (BUMP === 'minor') nextVersion = `${major}.${minor + 1}.0`;
else nextVersion = `${major}.${minor}.${patch + 1}`;

pkg.version = nextVersion;
fs.writeFileSync(SRC_PKG_PATH, JSON.stringify(pkg, null, 2) + '\n');
console.log(`\n✦ Bumped ${pkg.name}: ${pkg.version.replace(nextVersion, `_ → ${nextVersion}`)} → ${nextVersion}`);

// ── 2. Build ──────────────────────────────────────────────────────────────────
run('npx tsc --project tsconfig.build.json');

// ── 3. Copy package.json + README + LICENSE into lib/ ────────────────────────
fs.writeFileSync(path.join(LIB, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
fs.copyFileSync(path.join(ROOT, 'README.md'), path.join(LIB, 'README.md'));
const licenseFile = path.join(ROOT, 'LICENSE');
if (fs.existsSync(licenseFile)) {
  fs.copyFileSync(licenseFile, path.join(LIB, 'LICENSE'));
}

// ── 4. Publish from lib/ ──────────────────────────────────────────────────────
const dryFlag = DRY ? '--dry-run' : '';
run(`npm publish ${dryFlag} --access public`, { cwd: LIB });

console.log(`\n✅ Published ${pkg.name}@${nextVersion}${DRY ? ' (dry run)' : ''}`);
