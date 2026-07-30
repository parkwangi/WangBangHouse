import esImport from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

// The React-family rule surface lives in oxlint (#1115, ADR 0015); the last
// residual react / jsx-a11y rules were dropped or migrated there with the
// ESLint 10 upgrade (ADR 0022). ESLint keeps only the react-hooks preset —
// effectively the React Compiler-powered rules, which oxlint does not
// implement.
//
// Leaked-render linting is an accepted coverage gap — see the note in
// configs/oxlint/base.ts before re-enabling react/jsx-no-leaked-render here.
export default defineConfig({
  files: ['**/*.{js,jsx,ts,tsx}'],
  extends: [
    reactHooks.configs.flat['recommended-latest'],
    esImport.flatConfigs.react,
  ],
  rules: {
    // Moved to oxlint (#1115); the rest of recommended-latest stays.
    'react-hooks/exhaustive-deps': 'off',
    'react-hooks/rules-of-hooks': 'off',
  },
  languageOptions: {
    globals: {
      ...globals.browser,
    },
  },
});
