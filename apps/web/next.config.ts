import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Keep the repository's contributor instructions under version control.
  agentRules: false,
  experimental: { agentUpgrade: false },
  transpilePackages: [
    '@repo/api',
    '@repo/env',
    '@repo/repositories',
    '@repo/ui',
    '@repo/validator',
  ],
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
