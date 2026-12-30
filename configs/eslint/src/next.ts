import prettier from 'eslint-config-prettier/flat';
import { defineConfig } from 'eslint/config';

import javascript from './base/javascript.ts';
import react from './base/react.ts';
import tailwind from './base/tailwind.ts';
import turbo from './base/turbo.ts';
import typescript from './base/typescript.ts';

// The Next.js-specific surface (plugin rules and the entry-file
// no-default-export exemptions) lives in oxlint (#1115, #1116).
export default defineConfig(
  javascript,
  typescript,
  react,
  tailwind,
  turbo,
  prettier,
);
