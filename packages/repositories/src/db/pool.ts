import 'server-only';

import { Pool } from 'pg';

import { env } from '@repo/env';

const globalForPostgres = globalThis as typeof globalThis & {
  postgresPool?: Pool;
};

function getPool() {
  if (globalForPostgres.postgresPool) {
    return globalForPostgres.postgresPool;
  }

  const pool = new Pool({
    connectionString: env.databaseUrl,
  });

  if (env.nodeEnv !== 'production') {
    globalForPostgres.postgresPool = pool;
  }

  return pool;
}

export const pool = new Proxy({} as Pool, {
  get(_target, property: keyof Pool) {
    const value = getPool()[property];

    if (typeof value === 'function') {
      return value.bind(getPool());
    }

    return value;
  },
});
