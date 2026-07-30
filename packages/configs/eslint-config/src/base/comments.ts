import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import { defineConfig } from 'eslint/config';

// Stays in ESLint: oxlint does not implement the eslint-comments plugin.
// These rules govern eslint-disable directives only; oxlint-disable
// directives have no equivalent linting (accepted gap).
export default defineConfig(comments.recommended, {
  rules: {
    /**
     * Require comments on ESlint disable directives.
     *
     * 🚫 Not fixable - https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html
     */
    '@eslint-community/eslint-comments/require-description': 'error',
  },
});
