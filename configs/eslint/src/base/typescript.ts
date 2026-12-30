import esImport from 'eslint-plugin-import-x';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

import tsdoc from './tsdoc.ts';

export default defineConfig({
  files: ['**/*.js', '**/*.ts', '**/*.tsx'],
  // Only the parser/plugin wiring (tseslint.configs.base) remains: the
  // strict/stylistic preset rules moved to oxlint (#1114) after the
  // type-aware rules (#1113), per ADR 0015. ESLint must not build
  // TypeScript programs — keeping even one type-aware rule here reinstates
  // the ~3-minute lint cost.
  extends: [tseslint.configs.base, esImport.flatConfigs.typescript, tsdoc],
  rules: {
    /**
     * Require consistent naming conventions.
     *
     * Improves IntelliSense suggestions and avoids name collisions.
     *
     * Stays in ESLint: oxlint does not implement it, and our options use no
     * type-aware selectors, so it runs without type information (ADR 0015).
     *
     * 🚫 Not fixable - https://typescript-eslint.io/rules/naming-convention/
     */
    '@typescript-eslint/naming-convention': [
      'error',
      // Anything type-like should be written in PascalCase.
      {
        format: ['PascalCase'],
        selector: ['typeLike', 'enumMember'],
      },
      // Interfaces cannot be prefixed with `I`, or have restricted names.
      {
        custom: {
          match: false,
          regex: '^I[A-Z]|^(Interface|Props|State)$',
        },
        format: ['PascalCase'],
        selector: 'interface',
      },
    ],
    // These are enabled by `import/recommended`, but are better handled by
    // TypeScript and @typescript-eslint.
    'import-x/default': 'off',
    'import-x/export': 'off',
    'import-x/namespace': 'off',
    'import-x/no-unresolved': 'off',
  },
});
