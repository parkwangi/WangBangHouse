import { defineConfig } from 'oxlint';

export default defineConfig({
  // The Next.js plugin rules (recommended + core-web-vitals) and
  // react-refresh's Next.js entry-point allowances (was the shared ESLint
  // next config; only apps/web extends it). Extend after react.ts — the
  // only-export-components entry here overrides react.ts's.
  plugins: ['nextjs'],
  rules: {
    'nextjs/google-font-display': 'warn',
    'nextjs/google-font-preconnect': 'warn',
    'nextjs/inline-script-id': 'error',
    'nextjs/next-script-for-ga': 'warn',
    'nextjs/no-assign-module-variable': 'error',
    'nextjs/no-async-client-component': 'warn',
    'nextjs/no-before-interactive-script-outside-document': 'warn',
    'nextjs/no-css-tags': 'warn',
    'nextjs/no-document-import-in-page': 'error',
    'nextjs/no-duplicate-head': 'error',
    'nextjs/no-head-element': 'warn',
    'nextjs/no-head-import-in-document': 'error',
    'nextjs/no-html-link-for-pages': 'error',
    'nextjs/no-img-element': 'warn',
    'nextjs/no-page-custom-font': 'warn',
    'nextjs/no-script-component-in-head': 'error',
    'nextjs/no-styled-jsx-in-document': 'warn',
    'nextjs/no-sync-scripts': 'error',
    'nextjs/no-title-in-document-head': 'warn',
    'nextjs/no-typos': 'warn',
    'nextjs/no-unwanted-polyfillio': 'warn',
    'react/only-export-components': [
      'error',
      {
        allowExportNames: [
          'experimental_ppr',
          'dynamic',
          'dynamicParams',
          'revalidate',
          'fetchCache',
          'runtime',
          'preferredRegion',
          'maxDuration',
          'metadata',
          'generateMetadata',
          'viewport',
          'generateViewport',
          'generateImageMetadata',
          'generateSitemaps',
          'generateStaticParams',
        ],
      },
    ],
  },
  overrides: [
    {
      // Next.js entry files require a default export.
      files: [
        '**/page.{jsx,tsx}',
        '**/default.{jsx,tsx}',
        '**/layout.{jsx,tsx}',
        '**/error.{jsx,tsx}',
        '**/global-error.{jsx,tsx}',
        '**/not-found.{jsx,tsx}',
        '**/loading.{jsx,tsx}',
      ],
      rules: {
        'import/no-default-export': 'off',
      },
    },
  ],
});
