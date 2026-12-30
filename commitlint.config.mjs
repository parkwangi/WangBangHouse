import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const WORKSPACE_DIRS = ['apps', 'configs', 'packages'];

// Non-package scopes allowed in addition to auto-collected workspace package
// names. Keep in sync with docs/commit-convention.md § Global Changes.
//   deps   – dependency bumps
//   config – repo-wide config (tsconfig, build config)
//   ci     – CI/CD workflows
//   claude – agent tooling under .claude/
//   *      – cross-cutting change across 4+ packages
const GLOBAL_SCOPES = ['deps', 'config', 'ci', 'claude', '*'];

function collectPackageScopes() {
  const scopes = new Set();
  for (const dir of WORKSPACE_DIRS) {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const pkgPath = join(dir, entry.name, 'package.json');
      if (!existsSync(pkgPath)) continue;
      try {
        const { name } = JSON.parse(readFileSync(pkgPath, 'utf8'));
        if (typeof name !== 'string' || name.length === 0) continue;
        scopes.add(name.replace(/^@[^/]+\//, ''));
      } catch (error) {
        console.error(
          `[commitlint] failed to parse ${pkgPath}: ${error.message}`,
        );
      }
    }
  }
  return [...scopes];
}

const scopes = [...collectPackageScopes(), ...GLOBAL_SCOPES];

export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-empty': [2, 'never'],
    'scope-enum': [2, 'always', scopes],
  },
};
