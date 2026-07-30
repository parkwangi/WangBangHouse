import tailwind from 'eslint-plugin-better-tailwindcss';
import { defineConfig } from 'eslint/config';

// Stays in ESLint: oxlint does not implement Tailwind class linting.
export default defineConfig({
  files: ['**/*.{js,jsx,ts,tsx,html}'],
  extends: [tailwind.configs.recommended],
  rules: {
    'better-tailwindcss/enforce-consistent-class-order': 'off',
    'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
    'better-tailwindcss/no-unknown-classes': [
      'error',
      { ignore: ['scrollable', 'toaster'] },
    ],
  },
});
