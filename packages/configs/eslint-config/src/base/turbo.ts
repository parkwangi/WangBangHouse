import turbo from 'eslint-config-turbo/flat';
import { defineConfig } from 'eslint/config';

// Stays in ESLint: oxlint does not implement turbo/no-undeclared-env-vars.
export default defineConfig(turbo, {
  // Turborepo generators import @turbo/gen from the workspace root (their
  // no-default-export exemption moved to oxlint with the rule, #1116).
  files: ['turbo/**/*'],
  rules: {
    'import-x/no-extraneous-dependencies': 'off',
  },
});
