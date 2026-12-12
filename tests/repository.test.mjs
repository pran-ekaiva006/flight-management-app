import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { devNull } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

test('tracked files respect project ignore rules', () => {
  // Personal global excludes should not cause a failure for another contributor.
  assert.equal(
    git(
      'ls-files',
      '--cached',
      '--ignored',
      '--exclude-per-directory=.gitignore',
    ),
    '',
  );
});

test('private and generated files stay local, shared files remain visible', () => {
  const local = [
    '.env.local',
    '.env.production',
    '.next/build-manifest.json',
    'public/sw.js',
    'supabase/.temp/cli-latest',
    'playwright/.auth/user.json',
    '.playwright-mcp/page.yml',
    'artifacts/screenshots/search.png',
    'artifacts/traces/trace.zip',
    'artifacts/reports/index.html',
    'artifacts/temporary/debug.txt',
    'test-results/result.json',
    'docs/audit-screenshots/home-390.png',
    'docs/screenshots/phase-0/seat-390.png',
  ];
  const shared = [
    '.env.example',
    '.env.test.example',
    'AGENTS.md',
    '.codex/config.toml',
    '.agents/skills/example/SKILL.md',
    '.github/workflows/phase-0.yml',
    'scripts/local-demo.mjs',
    'tests/booking.spec.mjs',
    'package-lock.json',
    'supabase/config.toml',
    'supabase/migrations/00001_create_core_schema.sql',
    'supabase/seed.sql',
    'src/app/layout.tsx',
    'docs/product-audit.md',
    'docs/screenshots/landing.png',
    'docs/images/diagram.png',
    'public/icons/icon-192x192.png',
  ];
  const ignored = git(
    '-c',
    'core.excludesFile=' + devNull,
    'check-ignore',
    '--no-index',
    ...local,
    ...shared,
  );
  assert.deepEqual(ignored.split('\n'), local);
});

test('local documentation links and npm script names resolve', (t) => {
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
  const docs = [
    'AGENTS.md',
    'README.md',
    ...readdirSync('docs')
      .filter((f) => f.endsWith('.md'))
      .map((f) => join('docs', f)),
  ];
  const hasAuditImages = existsSync('docs/audit-screenshots');
  let localEvidence = 0;
  for (const doc of docs) {
    const text = readFileSync(doc, 'utf8');
    for (const [, name] of text.matchAll(
      /\bnpm run (?:--silent )?([\w:-]+)/g,
    )) {
      assert.ok(
        Object.hasOwn(scripts, name),
        doc + ' references missing script ' + name,
      );
    }
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      if (
        !hasAuditImages &&
        doc === join('docs', 'product-audit.md') &&
        target.startsWith('audit-screenshots/')
      ) {
        localEvidence++;
        continue;
      }
      const file = join(dirname(doc), decodeURIComponent(target.split('#')[0]));
      assert.ok(existsSync(file), doc + ' links to missing ' + file);
    }
  }
  if (localEvidence)
    t.diagnostic(
      'Local audit evidence absent. Skipped ' +
        localEvidence +
        ' local-only references.',
    );
});
